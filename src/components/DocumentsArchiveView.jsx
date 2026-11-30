import React, { useEffect, useState } from "react";
import {
  FolderOpen,
  Plus,
  Search,
  Archive,
  RotateCcw,
  Image as ImageIcon,
  FileText,
  Paperclip,
  ArrowUpLeft,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  getDocumentsLibrary,
  saveDocumentsLibrary,
  readAllModulesRecords,
  writeModuleRecords,
  readAttachmentFile,
  makeId,
  normalizeSearch,
  formatFaDate,
  toFaDigits,
} from "../utils/storage";

export default function DocumentsArchiveView({
  globalQuery,
  rolePerms,
  activeRole,
  onNotify,
  onNavigate,
}) {
  const [subTab, setSubTab] = useState("docs");
  const [docs, setDocs] = useState(getDocumentsLibrary);
  const [allModules, setAllModules] = useState(() =>
    readAllModulesRecords({ includeArchived: true }),
  );
  const [search, setSearch] = useState("");
  const [archiveMode, setArchiveMode] = useState("all");
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  useEffect(() => {
    const refresh = () => {
      setDocs(getDocumentsLibrary());
      setAllModules(readAllModulesRecords({ includeArchived: true }));
    };
    window.addEventListener("karen-hse:data-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("karen-hse:data-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const allFlatRecords = [];
  const allPhotosAndFiles = [];

  Object.entries(allModules).forEach(([moduleName, list]) => {
    list.forEach((rec) => {
      allFlatRecords.push({ ...rec, moduleName });
      if (Array.isArray(rec.attachments)) {
        rec.attachments.forEach((att) => {
          allPhotosAndFiles.push({
            ...att,
            moduleName,
            recordCode: rec.code,
            recordTitle: rec.title,
          });
        });
      }
    });
  });

  docs.forEach((d) => {
    if (d.fileAttachment) {
      allPhotosAndFiles.push({
        ...d.fileAttachment,
        moduleName: "مستندات سازمانی",
        recordCode: d.code,
        recordTitle: d.title,
      });
    }
  });

  async function handleDocFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readAttachmentFile(file);
      setUploadedFile(parsed);
      onNotify(`فایل «${parsed.name}» آماده ثبت است`);
    } catch (err) {
      onNotify(err.message || "بارگذاری فایل ناموفق بود");
    } finally {
      event.target.value = "";
    }
  }

  function handleSaveDoc(event) {
    event.preventDefault();
    if (!rolePerms.createEdit) {
      onNotify(`نقش «${activeRole.title}» مجوز ثبت مستند جدید ندارد.`);
      return;
    }
    const fd = new FormData(event.currentTarget);
    const title = String(fd.get("title") || "").trim();
    if (!title) return;
    const newDoc = {
      id: makeId(),
      code:
        String(fd.get("code") || "").trim() ||
        `HSE-DOC-${String(docs.length + 105)}`,
      version: String(fd.get("version") || "ویرایش ۰۱").trim(),
      category: String(fd.get("category") || "آیین‌نامه و روش اجرایی"),
      title,
      moduleRef: String(fd.get("moduleRef") || "عمومی HSE").trim(),
      owner: String(fd.get("owner") || activeRole.personName).trim(),
      date: formatFaDate(new Date()),
      sizeLabel: uploadedFile?.sizeLabel || "سند متنی ثبت‌شده",
      summary: String(fd.get("summary") || "").trim(),
      fileAttachment: uploadedFile || null,
    };
    const next = [newDoc, ...docs];
    saveDocumentsLibrary(next);
    setDocs(next);
    setUploadedFile(null);
    setShowAddDoc(false);
    onNotify("مستند جدید در مرکز اسناد HSE ذخیره شد");
  }

  function restoreFromArchive(rec) {
    if (!rolePerms.archiveDelete) {
      onNotify("بازیابی از آرشیو نیازمند مجوز مسئول HSE است.");
      return;
    }
    const list = allModules[rec.moduleName] || [];
    const updated = list.map((item) =>
      item.id === rec.id ? { ...item, archived: false } : item,
    );
    writeModuleRecords(rec.moduleName, updated);
    onNotify(`رکورد ${rec.code} به فهرست فعال «${rec.moduleName}» بازگردانده شد`);
  }

  const q = normalizeSearch(`${search} ${globalQuery || ""}`);

  const filteredDocs = docs.filter((d) =>
    normalizeSearch(
      `${d.code} ${d.title} ${d.category} ${d.summary} ${d.owner}`,
    ).includes(q),
  );

  const filteredRecords = allFlatRecords.filter((r) => {
    const matchMode =
      archiveMode === "archived"
        ? Boolean(r.archived)
        : archiveMode === "active"
          ? !r.archived
          : true;
    const matchText = normalizeSearch(
      `${r.moduleName} ${r.code} ${r.kind} ${r.title} ${r.location} ${r.owner} ${r.status} ${r.description}`,
    ).includes(q);
    return matchMode && matchText;
  });

  const archivedTotal = allFlatRecords.filter((r) => r.archived).length;

  return (
    <div className="workspace">
      <div className="welcome-row workspace-welcome">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> مرکز یکپارچه کنترل اسناد (DMS)،
            تصاویر و آرشیو سوابق
          </div>
          <h1>مستندات، تصاویر و آرشیو سراسری</h1>
          <p>
            نگهداری آیین‌نامه‌ها، گواهی‌نامه‌ها، تصاویر بازرسی‌ها و جست‌وجوی
            متمرکز در کلیه سوابق جاری و بایگانی‌شده سامانه
          </p>
        </div>
        <div className="head-buttons">
          <button
            type="button"
            className="btn primary"
            onClick={() => setShowAddDoc((v) => !v)}
          >
            <Plus size={16} /> ثبت مدرک / فایل جدید
          </button>
        </div>
      </div>

      <div className="workspace-stats">
        <div>
          <small>اسناد و روش‌های اجرایی</small>
          <b>{toFaDigits(docs.length)}</b>
        </div>
        <div>
          <small>تصاویر و فایل‌های پیوست</small>
          <b>{toFaDigits(allPhotosAndFiles.length)}</b>
        </div>
        <div>
          <small>کل سوابق قابل جست‌وجو</small>
          <b>{toFaDigits(allFlatRecords.length)}</b>
        </div>
        <div>
          <small>سوابق در بایگانی (آرشیو)</small>
          <b>{toFaDigits(archivedTotal)}</b>
        </div>
      </div>

      <div className="period-tabs-bar" role="tablist">
        <button
          type="button"
          className={`period-tab-btn ${subTab === "docs" ? "active" : ""}`}
          onClick={() => setSubTab("docs")}
        >
          <FolderOpen size={15} /> مستندات و آیین‌نامه‌ها ({toFaDigits(docs.length)})
        </button>
        <button
          type="button"
          className={`period-tab-btn ${subTab === "gallery" ? "active" : ""}`}
          onClick={() => setSubTab("gallery")}
        >
          <ImageIcon size={15} /> گالری تصاویر و فایل‌ها (
          {toFaDigits(allPhotosAndFiles.length)})
        </button>
        <button
          type="button"
          className={`period-tab-btn ${subTab === "archive" ? "active" : ""}`}
          onClick={() => setSubTab("archive")}
        >
          <Archive size={15} /> جست‌وجو و آرشیو کل سامانه (
          {toFaDigits(allFlatRecords.length)})
        </button>
      </div>

      {showAddDoc && (
        <div className="panel create-panel">
          <div className="panel-heading">
            <div>
              <h3>ثبت مستند، آیین‌نامه یا تصویر جدید در مخزن اسناد</h3>
              <p>فایل انتخابی به همراه شناسنامه مدرک ذخیره می‌گردد.</p>
            </div>
            <button
              type="button"
              className="dots"
              onClick={() => setShowAddDoc(false)}
            >
              <X size={18} />
            </button>
          </div>
          <form className="record-form" onSubmit={handleSaveDoc}>
            <label>
              عنوان مستند / فایل *
              <input
                name="title"
                required
                placeholder="مثلاً: دستورالعمل ایمنی جرثقیل و باربرداری"
              />
            </label>
            <label>
              کد مدرک استاندارد
              <input name="code" placeholder="HSE-WI-15" />
            </label>
            <label>
              دسته‌بندی سند
              <select name="category">
                <option>آیین‌نامه و روش اجرایی</option>
                <option>فرم خام و چک‌لیست</option>
                <option>برگه‌های اطلاعات ایمنی (SDS)</option>
                <option>گواهی‌نامه‌ها و مجوزهای قانونی</option>
                <option>طرح ایمنی و اضطراری</option>
                <option>مستندات تصویری پروژه</option>
              </select>
            </label>
            <label>
              شماره ویرایش
              <input name="version" defaultValue="ویرایش ۰۱" />
            </label>
            <label>
              بخش مرتبط
              <input name="moduleRef" placeholder="مجوزهای انجام کار / بازرسی" />
            </label>
            <label>
              تهیه‌کننده / مالک سند
              <input name="owner" defaultValue={activeRole.personName} />
            </label>
            <label className="wide-field">
              خلاصه محتوا و دامنه کاربرد
              <textarea
                name="summary"
                rows="2"
                placeholder="توضیح کوتاه درباره کاربرد مستند..."
              />
            </label>
            <div className="wide-field attachment-uploader">
              <div className="uploader-head">
                <div>
                  <b>انتخاب فایل مستند یا تصویر اسکن‌شده</b>
                  <small>
                    {uploadedFile
                      ? `فایل انتخاب‌شده: ${uploadedFile.name} (${uploadedFile.sizeLabel})`
                      : "فرمت‌های مجاز: تصویر، PDF، Word، Excel"}
                  </small>
                </div>
                <label className="btn secondary upload-trigger">
                  <Paperclip size={14} /> بارگذاری فایل
                  <input type="file" onChange={handleDocFile} />
                </label>
              </div>
            </div>
            <div className="form-end">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setShowAddDoc(false)}
              >
                انصراف
              </button>
              <button type="submit" className="btn primary">
                <CheckCircle2 size={15} /> ثبت در مرکز مستندات
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel records-panel">
        <div className="records-heading">
          <div>
            <h3>
              {subTab === "docs"
                ? "فهرست اسناد کنترل‌شده HSE"
                : subTab === "gallery"
                  ? "گالری تجمیعی تصاویر بازرسی‌ها، حوادث و پیوست‌ها"
                  : "جست‌وجوی پیشرفته و آرشیو کلیه سوابق ثبت‌شده"}
            </h3>
            <p>قابلیت جست‌وجوی آنی با کد، عنوان، نام مسئول، محل یا نوع رکورد</p>
          </div>
          <div className="record-tools">
            <div className="record-search">
              <Search size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی سراسری..."
              />
            </div>
            {subTab === "archive" && (
              <select
                value={archiveMode}
                onChange={(e) => setArchiveMode(e.target.value)}
              >
                <option value="all">همه سوابق (فعال + آرشیو)</option>
                <option value="archived">فقط بایگانی‌شده‌ها (آرشیو)</option>
                <option value="active">فقط سوابق جاری فعال</option>
              </select>
            )}
          </div>
        </div>

        {subTab === "docs" && (
          <div className="record-list">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="record-row rich-row">
                <div className="record-mark">
                  <FileText size={17} />
                </div>
                <div className="record-main">
                  <div className="record-top-line">
                    <span className="record-code-chip">{doc.code}</span>
                    <span className="record-kind-chip">{doc.category}</span>
                    <span className="score-pill">{doc.version}</span>
                  </div>
                  <b>{doc.title}</b>
                  <small>
                    بخش مرتبط: {doc.moduleRef} · مالک فرآیند: {doc.owner} ·{" "}
                    {doc.sizeLabel} · تاریخ: {doc.date}
                  </small>
                  {doc.summary && (
                    <small className="record-description">{doc.summary}</small>
                  )}
                </div>
                {doc.fileAttachment?.dataUrl && (
                  <a
                    className="btn secondary"
                    href={doc.fileAttachment.dataUrl}
                    download={doc.fileAttachment.name}
                  >
                    دانلود فایل
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {subTab === "gallery" && (
          <div className="gallery-grid-wrap">
            {allPhotosAndFiles.length ? (
              allPhotosAndFiles.map((item) => (
                <div key={item.id} className="gallery-card">
                  {item.dataUrl &&
                  (item.isImage ||
                    String(item.type || "").startsWith("image/")) ? (
                    <img src={item.dataUrl} alt={item.name} />
                  ) : (
                    <div className="gallery-file-box">
                      <Paperclip size={26} />
                    </div>
                  )}
                  <div className="gallery-meta">
                    <span className="record-code-chip">{item.recordCode}</span>
                    <b>{item.name}</b>
                    <small>
                      {item.moduleName} · {item.recordTitle}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty">هنوز تصویری بارگذاری نشده است.</div>
            )}
          </div>
        )}

        {subTab === "archive" && (
          <div className="record-list">
            {filteredRecords.length ? (
              filteredRecords.map((rec) => (
                <div key={`${rec.moduleName}-${rec.id}`} className="record-row">
                  <div className="record-mark">
                    <Archive size={16} />
                  </div>
                  <div className="record-main">
                    <div className="record-top-line">
                      <span className="record-code-chip">{rec.code}</span>
                      <span className="record-kind-chip">{rec.moduleName}</span>
                      {rec.archived && (
                        <span className="fire-countdown soon">در بایگانی</span>
                      )}
                    </div>
                    <b>{rec.title}</b>
                    <small>
                      {rec.location || "—"} · مسئول: {rec.owner || "—"} · وضعیت:{" "}
                      {rec.status}
                    </small>
                  </div>
                  {rec.archived ? (
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => restoreFromArchive(rec)}
                    >
                      <RotateCcw size={14} /> بازیابی از آرشیو
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => onNavigate(rec.moduleName)}
                    >
                      مشاهده در بخش <ArrowUpLeft size={14} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="empty">رکوردی با این مشخصات یافت نشد.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
