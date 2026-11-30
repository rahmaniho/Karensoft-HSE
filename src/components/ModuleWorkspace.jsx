import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Printer,
  Plus,
  Search,
  ShieldCheck,
  X,
  CheckCircle2,
  Paperclip,
  Image as ImageIcon,
  Archive,
  RotateCcw,
  Flame,
  Wrench,
  Eye,
  AlertOctagon,
} from "lucide-react";
import {
  MODULE_CONFIGS,
  PERMIT_CHECKLIST_ITEMS,
} from "../data/modulesConfig";
import {
  readModuleRecords,
  writeModuleRecords,
  makeId,
  normalizeSearch,
  formatFaDate,
  toFaDigits,
  daysUntil,
  readAttachmentFile,
  createLinkedCapaFromSource,
} from "../utils/storage";
import {
  exportBrandedExcel,
  exportBrandedPdfList,
  exportSingleRecordOfficialPdf,
} from "../utils/exporters";

function riskToneFromScore(score) {
  if (score >= 16) return { label: "بحرانی", cls: "risk-critical" };
  if (score >= 10) return { label: "ریسک بالا", cls: "risk-high" };
  if (score >= 5) return { label: "متوسط", cls: "risk-medium" };
  return { label: "کم‌ریسک", cls: "risk-low" };
}

function statusBadgeTone(status = "") {
  const s = String(status);
  if (
    s.includes("بسته") ||
    s.includes("معتبر") ||
    s.includes("تأیید صلاحیت") ||
    s.includes("ابلاغ") ||
    s.includes("بلامانع") ||
    s.includes("منطبق") ||
    s.includes("آماده به کار")
  ) {
    return "done";
  }
  if (
    s.includes("منقضی") ||
    s.includes("ابطال") ||
    s.includes("مغایرت") ||
    s.includes("فراتر") ||
    s.includes("فوری")
  ) {
    return "danger";
  }
  return "pending";
}

export default function ModuleWorkspace({
  activeModule,
  globalQuery,
  rolePerms,
  activeRole,
  onNotify,
  onNavigate,
}) {
  const cfg = MODULE_CONFIGS[activeModule];
  const [allRows, setAllRows] = useState(() =>
    readModuleRecords(activeModule, { includeArchived: true }),
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("همه وضعیت‌ها");
  const [categoryFilter, setCategoryFilter] = useState("همه دسته‌ها");
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draftAttachments, setDraftAttachments] = useState([]);
  const [draftChecklist, setDraftChecklist] = useState([]);
  const [draftSeverity, setDraftSeverity] = useState("4");
  const [draftLikelihood, setDraftLikelihood] = useState("3");
  const [previewItem, setPreviewItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => {
      setAllRows(readModuleRecords(activeModule, { includeArchived: true }));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("karen-hse:data-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("karen-hse:data-updated", refresh);
    };
  }, [activeModule]);

  if (!cfg) return null;

  const activeRows = allRows.filter((r) => !r.archived);
  const archivedRows = allRows.filter((r) => r.archived);
  const basePool = showArchived ? archivedRows : activeRows;

  function persist(nextAll) {
    if (!writeModuleRecords(activeModule, nextAll)) {
      const msg =
        "فضای مرورگر پر شده است. لطفاً از بخش تنظیمات خروجی پشتیبان تهیه کنید.";
      setError(msg);
      onNotify(msg);
      return false;
    }
    setAllRows(nextAll);
    setError("");
    return true;
  }

  function openCreateForm() {
    if (!rolePerms.createEdit) {
      onNotify(
        `نقش فعلی (${activeRole.title}) مجوز ثبت یا ویرایش رکورد را ندارد.`,
      );
      return;
    }
    setEditingId(null);
    setDraftAttachments([]);
    setDraftChecklist([
      PERMIT_CHECKLIST_ITEMS[0],
      PERMIT_CHECKLIST_ITEMS[3],
      PERMIT_CHECKLIST_ITEMS[4],
    ]);
    setDraftSeverity("4");
    setDraftLikelihood("3");
    setError("");
    setFormOpen(true);
  }

  function openEditForm(row) {
    if (!rolePerms.createEdit) {
      onNotify(`نقش فعلی (${activeRole.title}) فقط دسترسی مشاهده دارد.`);
      return;
    }
    setEditingId(row.id);
    setDraftAttachments(Array.isArray(row.attachments) ? row.attachments : []);
    setDraftChecklist(Array.isArray(row.checklist) ? row.checklist : []);
    setDraftSeverity(String(row.severity || "3"));
    setDraftLikelihood(String(row.likelihood || "3"));
    setError("");
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleFileSelect(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      const converted = await Promise.all(
        files.slice(0, 4).map((f) => readAttachmentFile(f)),
      );
      setDraftAttachments((prev) => [...prev, ...converted].slice(0, 6));
      onNotify(`${toFaDigits(converted.length)} فایل/تصویر ضمیمه شد`);
    } catch (err) {
      onNotify(err.message || "افزودن فایل ناموفق بود");
    } finally {
      event.target.value = "";
    }
  }

  function handleSave(event) {
    event.preventDefault();
    if (!rolePerms.createEdit) return;
    const fd = new FormData(event.currentTarget);
    const title = String(fd.get("title") || "").trim();
    if (!title) {
      setError("لطفاً عنوان را تکمیل کنید.");
      return;
    }
    const existing = allRows.find((r) => r.id === editingId);
    let seq = allRows.length + 101;
    let nextCode =
      existing?.code || `${cfg.codePrefix}-${String(seq).padStart(3, "0")}`;
    while (!existing && allRows.some((r) => r.code === nextCode)) {
      seq += 1;
      nextCode = `${cfg.codePrefix}-${String(seq).padStart(3, "0")}`;
    }

    const extraValues = {};
    (cfg.extraFields || []).forEach((field) => {
      extraValues[field.name] = String(fd.get(field.name) || "").trim();
    });
    if (cfg.hasRiskMatrix) {
      extraValues.severity = draftSeverity;
      extraValues.likelihood = draftLikelihood;
    }

    const requestedStatus = String(
      fd.get("status") || existing?.status || cfg.statuses[0],
    );
    if (
      !rolePerms.approvePermitsAndCapa &&
      (activeModule === "مجوزهای انجام کار" || activeModule === "اقدامات اصلاحی") &&
      (requestedStatus.includes("صادر شده") || requestedStatus === "بسته شده") &&
      existing?.status !== requestedStatus
    ) {
      onNotify(
        `تأیید نهایی پرمیت و بستن اقدام اصلاحی نیازمند دسترسی «مسئول HSE» یا «مدیر» است؛ با وضعیت بررسی ثبت شد.`,
      );
    }

    const finalStatus =
      !rolePerms.approvePermitsAndCapa &&
      activeModule === "مجوزهای انجام کار" &&
      requestedStatus.includes("صادر شده")
        ? "در انتظار تأیید HSE"
        : !rolePerms.approvePermitsAndCapa &&
            activeModule === "اقدامات اصلاحی" &&
            requestedStatus === "بسته شده"
          ? "در انتظار تأیید HSE"
          : requestedStatus;

    const now = new Date();
    const record = {
      ...(existing || {}),
      id: existing?.id || makeId(),
      code: nextCode,
      kind: String(fd.get("kind") || existing?.kind || cfg.categories[0]),
      title,
      location: String(fd.get("location") || "").trim(),
      owner: String(fd.get("owner") || "").trim(),
      priority: String(fd.get("priority") || "متوسط"),
      dueDate: String(fd.get("dueDate") || ""),
      status: finalStatus,
      description: String(fd.get("description") || "").trim(),
      ...extraValues,
      checklist: cfg.hasPermitChecklist ? draftChecklist : existing?.checklist,
      attachments: draftAttachments,
      archived: Boolean(existing?.archived),
      date: existing?.date || formatFaDate(now),
      created: existing?.created || now.toISOString(),
      updated: now.toISOString(),
    };

    const nextAll = existing
      ? allRows.map((r) => (r.id === existing.id ? record : r))
      : [record, ...allRows];

    if (!persist(nextAll)) return;
    setFormOpen(false);
    setEditingId(null);
    onNotify(existing ? "تغییرات با موفقیت ذخیره شد" : `${cfg.singular} ثبت شد`);
  }

  function cycleStatus(record) {
    const idx = cfg.statuses.indexOf(record.status);
    const nextStatus = cfg.statuses[(idx + 1) % cfg.statuses.length];
    if (
      !rolePerms.approvePermitsAndCapa &&
      ((activeModule === "مجوزهای انجام کار" && nextStatus.includes("صادر شده")) ||
        (activeModule === "اقدامات اصلاحی" && nextStatus === "بسته شده"))
    ) {
      onNotify(
        `نقش «${activeRole.title}» مجوز تأیید نهایی را ندارد. از بالا نقش را به «مسئول HSE» تغییر دهید.`,
      );
      return;
    }
    if (!rolePerms.createEdit && !rolePerms.approvePermitsAndCapa) {
      onNotify(`نقش «${activeRole.title}» در حالت مشاهده است.`);
      return;
    }
    persist(
      allRows.map((r) =>
        r.id === record.id
          ? { ...r, status: nextStatus, updated: new Date().toISOString() }
          : r,
      ),
    );
  }

  function toggleArchive(record) {
    if (!rolePerms.archiveDelete) {
      onNotify(
        `بایگانی و حذف سوابق فقط برای نقش دارای مجوز آرشیو (مسئول HSE) فعال است.`,
      );
      return;
    }
    const nextArchived = !record.archived;
    if (
      persist(
        allRows.map((r) =>
          r.id === record.id ? { ...r, archived: nextArchived } : r,
        ),
      )
    ) {
      onNotify(
        nextArchived
          ? `رکورد ${record.code} به آرشیو منتقل شد`
          : `رکورد ${record.code} از آرشیو بازیابی شد`,
      );
    }
  }

  function handleDelete(record) {
    if (!rolePerms.archiveDelete) {
      onNotify(`نقش فعلی (${activeRole.title}) مجوز حذف رکورد را ندارد.`);
      return;
    }
    if (
      window.confirm(
        `آیا رکورد «${record.title}» برای همیشه حذف شود؟ پیشنهاد می‌شود به جای حذف از دکمه «آرشیو» استفاده کنید.`,
      )
    ) {
      if (persist(allRows.filter((r) => r.id !== record.id))) {
        onNotify("رکورد حذف شد");
      }
    }
  }

  function handleQuickFireRecharge(record) {
    if (!rolePerms.createEdit) {
      onNotify("برای ثبت شارژ مجدد نیاز به مجوز ثبت/ویرایش دارید.");
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    const nextYearIso = new Date(Date.now() + 365 * 86400000)
      .toISOString()
      .slice(0, 10);
    if (
      persist(
        allRows.map((r) =>
          r.id === record.id
            ? {
                ...r,
                lastRechargeDate: todayIso,
                nextRechargeDate: nextYearIso,
                dueDate: nextYearIso,
                status: "آماده به کار (شارژ معتبر)",
                pressureStatus: "سبز (فشار نرمال و پلمپ سالم)",
                date: "شارژ مجدد ثبت شد",
                updated: new Date().toISOString(),
              }
            : r,
        ),
      )
    ) {
      onNotify(`شارژ یک‌ساله ${record.code} با موفقیت تمدید و ثبت شد`);
    }
  }

  function handleCreateCapaFromRecord(record) {
    if (!rolePerms.createEdit) {
      onNotify("نقش فعلی مجوز تعریف اقدام اصلاحی را ندارد.");
      return;
    }
    const created = createLinkedCapaFromSource({
      sourceCode: record.code,
      sourceModule: activeModule,
      title: record.title,
      location: record.location,
      owner: record.owner,
    });
    if (created) {
      onNotify(
        `اقدام اصلاحی ${created.code} ایجاد شد و به فهرست اقدامات اصلاحی افزوده گردید`,
      );
      if (onNavigate) onNavigate("اقدامات اصلاحی");
    }
  }

  const qLocal = normalizeSearch(search);
  const qGlobal = normalizeSearch(globalQuery);
  const visible = basePool.filter((r) => {
    const searchable = normalizeSearch(
      [
        r.code,
        r.kind,
        r.title,
        r.location,
        r.owner,
        r.description,
        r.status,
        r.priority,
        r.casNumber,
        r.sourceRef,
        r.nationalOrRegCode,
      ].join(" "),
    );
    const matchLocal = !qLocal || searchable.includes(qLocal);
    const matchGlobal = !qGlobal || searchable.includes(qGlobal);
    const matchStatus =
      statusFilter === "همه وضعیت‌ها" || r.status === statusFilter;
    const matchCategory =
      categoryFilter === "همه دسته‌ها" || r.kind === categoryFilter;
    return matchLocal && matchGlobal && matchStatus && matchCategory;
  });

  const exportColumns = [
    { label: "کد ثبت", key: "code" },
    { label: cfg.categoryLabel, key: "kind" },
    { label: cfg.fields.title, key: "title" },
    { label: cfg.fields.location, key: "location" },
    { label: cfg.fields.owner, key: "owner" },
    { label: "اولویت", key: "priority" },
    { label: "وضعیت", key: "status" },
    {
      label: "سررسید / تاریخ",
      render: (r) => r.nextRechargeDate || r.dueDate || r.date || "—",
    },
    { label: "توضیحات", key: "description" },
  ];

  function handleExportExcel() {
    if (!rolePerms.exportOfficial) {
      onNotify(
        `خروجی رسمی Excel با سربرگ شرکت برای نقش «${activeRole.title}» محدود شده است.`,
      );
      return;
    }
    exportBrandedExcel({
      filenamePrefix: `karen-hse-${cfg.codePrefix.toLowerCase()}`,
      reportTitle: `گزارش ${activeModule}`,
      docCode: cfg.docCode,
      columns: exportColumns,
      rows: visible,
      summaryItems: [
        { label: `کل ${cfg.noun}‌ها`, value: visible.length },
        {
          label: "تکمیل / تأییدشده",
          value: visible.filter((r) => statusBadgeTone(r.status) === "done")
            .length,
        },
        {
          label: "در جریان / نیازمند اقدام",
          value: visible.filter((r) => statusBadgeTone(r.status) !== "done")
            .length,
        },
      ],
    });
    onNotify("فایل Excel رسمی با مشخصات شرکت دانلود شد");
  }

  function handleExportPdfList() {
    if (!rolePerms.exportOfficial) {
      onNotify(
        `خروجی رسمی PDF با لوگوی شرکت برای نقش «${activeRole.title}» محدود شده است.`,
      );
      return;
    }
    exportBrandedPdfList({
      docTitle: `گزارش رسمی ${activeModule}`,
      docSubtitle: cfg.subtitle,
      docCode: cfg.docCode,
      summaryItems: [
        { label: `تعداد کل ${cfg.noun}`, value: visible.length },
        {
          label: "وضعیت سبز / معتبر",
          value: visible.filter((r) => statusBadgeTone(r.status) === "done")
            .length,
        },
        {
          label: "در دست پیگیری",
          value: visible.filter((r) => statusBadgeTone(r.status) === "pending")
            .length,
        },
        {
          label: "هشدار / فوری",
          value: visible.filter((r) => statusBadgeTone(r.status) === "danger")
            .length,
        },
      ],
      columns: exportColumns.slice(0, 8),
      rows: visible,
    });
    onNotify("پیش‌نمایش چاپ و ذخیره PDF رسمی با لوگوی شرکت باز شد");
  }

  const editingRecord = allRows.find((r) => r.id === editingId);

  return (
    <div className="workspace">
      <div className="welcome-row workspace-welcome">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> کد سند: {cfg.docCode} · نقش فعال:{" "}
            <b>{activeRole.title}</b>
          </div>
          <h1>{activeModule}</h1>
          <p>{cfg.subtitle}</p>
        </div>
        <div className="head-buttons wrap-buttons">
          <button
            type="button"
            className="btn secondary"
            onClick={handleExportPdfList}
            disabled={!visible.length}
          >
            <Printer size={15} /> خروجی PDF با لوگو
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={handleExportExcel}
            disabled={!visible.length}
          >
            <FileSpreadsheet size={15} /> خروجی Excel
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => (formOpen ? setFormOpen(false) : openCreateForm())}
          >
            <Plus size={17} />
            {cfg.singular} جدید
          </button>
        </div>
      </div>

      <div className="category-pills" role="tablist" aria-label="فیلتر دسته‌بندی">
        <button
          type="button"
          className={`cat-pill ${categoryFilter === "همه دسته‌ها" ? "active" : ""}`}
          onClick={() => setCategoryFilter("همه دسته‌ها")}
        >
          همه ({toFaDigits(basePool.length)})
        </button>
        {cfg.categories.map((cat) => {
          const count = basePool.filter((r) => r.kind === cat).length;
          return (
            <button
              key={cat}
              type="button"
              className={`cat-pill ${categoryFilter === cat ? "active" : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat} ({toFaDigits(count)})
            </button>
          );
        })}
      </div>

      <div className="workspace-stats">
        <div>
          <small>کل {cfg.noun}‌های فعال</small>
          <b>{toFaDigits(activeRows.length)}</b>
        </div>
        <div>
          <small>تأییدشده / معتبر</small>
          <b>
            {toFaDigits(
              activeRows.filter((r) => statusBadgeTone(r.status) === "done")
                .length,
            )}
          </b>
        </div>
        <div>
          <small>در حال پیگیری / بررسی</small>
          <b>
            {toFaDigits(
              activeRows.filter((r) => statusBadgeTone(r.status) !== "done")
                .length,
            )}
          </b>
        </div>
        <div>
          <small>بایگانی (آرشیو)</small>
          <b>{toFaDigits(archivedRows.length)}</b>
        </div>
      </div>

      {cfg.hasRiskMatrix && (
        <section className="panel matrix-panel">
          <div className="panel-heading">
            <div>
              <h3>ماتریس کمی ارزیابی ریسک ۵×۵ (احتمال × شدت)</h3>
              <p>
                توزیع فعلی فعالیت‌های ارزیابی‌شده بر اساس عدد ریسک اولیه (RPN = S × L)
              </p>
            </div>
            <span className="matrix-legend-inline">
              <i className="m-dot low" /> ۱–۴ کم‌ریسک
              <i className="m-dot med" /> ۵–۹ متوسط
              <i className="m-dot high" /> ۱۰–۱۵ بالا
              <i className="m-dot crit" /> ۱۶–۲۵ بحرانی
            </span>
          </div>
          <div className="risk-matrix-grid">
            {[5, 4, 3, 2, 1].map((sev) => (
              <div className="matrix-row" key={sev}>
                <span className="matrix-axis">شدت {toFaDigits(sev)}</span>
                {[1, 2, 3, 4, 5].map((lik) => {
                  const score = sev * lik;
                  const tone = riskToneFromScore(score);
                  const matching = activeRows.filter(
                    (r) =>
                      Number(r.severity) === sev &&
                      Number(r.likelihood) === lik,
                  ).length;
                  return (
                    <button
                      type="button"
                      key={lik}
                      className={`matrix-cell ${tone.cls} ${matching ? "has-items" : ""}`}
                      onClick={() => {
                        if (formOpen) {
                          setDraftSeverity(String(sev));
                          setDraftLikelihood(String(lik));
                        } else {
                          onNotify(
                            `خانه شدت ${toFaDigits(sev)} × احتمال ${toFaDigits(lik)} = ریسک ${toFaDigits(score)} (${tone.label}) · ${toFaDigits(matching)} مورد ثبت‌شده`,
                          );
                        }
                      }}
                    >
                      <strong>{toFaDigits(score)}</strong>
                      {matching > 0 && (
                        <small>{toFaDigits(matching)} فعالیت</small>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      )}

      {formOpen && (
        <div className="panel create-panel">
          <div className="panel-heading">
            <div>
              <h3>
                {editingId ? "ویرایش" : "ثبت"} {cfg.singular}
              </h3>
              <p>
                اطلاعات فرم به همراه تصاویر و فایل‌های پیوست در حافظه سامانه ثبت
                و در خروجی PDF/Excel لحاظ می‌شود.
              </p>
            </div>
            <button
              type="button"
              className="dots"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
            >
              <X size={18} />
            </button>
          </div>

          <form
            key={editingId || "create"}
            className="record-form"
            onSubmit={handleSave}
          >
            <label>
              {cfg.categoryLabel} *
              <select
                name="kind"
                defaultValue={editingRecord?.kind || cfg.categories[0]}
              >
                {cfg.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {cfg.fields.title} *
              <input
                name="title"
                required
                maxLength="150"
                defaultValue={editingRecord?.title || ""}
                placeholder="عنوان دقیق را وارد کنید..."
              />
            </label>

            <label>
              {cfg.fields.location}
              <input
                name="location"
                maxLength="110"
                defaultValue={editingRecord?.location || ""}
                placeholder="نام پروژه، کارگاه، سالن یا طبقه"
              />
            </label>

            <label>
              {cfg.fields.owner}
              <input
                name="owner"
                maxLength="90"
                defaultValue={editingRecord?.owner || ""}
                placeholder="نام فرد مسئول، بازرس یا شرکت پیمانکار"
              />
            </label>

            <label>
              سطح اولویت
              <select
                name="priority"
                defaultValue={editingRecord?.priority || "متوسط"}
              >
                <option>متوسط</option>
                <option>بالا</option>
                <option>بحرانی</option>
                <option>پایین</option>
              </select>
            </label>

            <label>
              وضعیت گردش‌کار
              <select
                name="status"
                defaultValue={editingRecord?.status || cfg.statuses[0]}
              >
                {cfg.statuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <label>
              مهلت انجام / تاریخ پیگیری
              <input
                name="dueDate"
                type="date"
                defaultValue={editingRecord?.dueDate || ""}
              />
            </label>

            {(cfg.extraFields || []).map((field) => {
              if (
                cfg.hasRiskMatrix &&
                (field.name === "severity" || field.name === "likelihood")
              ) {
                const isSev = field.name === "severity";
                return (
                  <label key={field.name}>
                    {field.label}
                    <select
                      name={field.name}
                      value={isSev ? draftSeverity : draftLikelihood}
                      onChange={(e) =>
                        isSev
                          ? setDraftSeverity(e.target.value)
                          : setDraftLikelihood(e.target.value)
                      }
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {toFaDigits(opt)}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }
              return (
                <label key={field.name}>
                  {field.label}
                  {field.type === "select" ? (
                    <select
                      name={field.name}
                      defaultValue={
                        editingRecord?.[field.name] || field.options[0]
                      }
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={field.name}
                      type={field.type || "text"}
                      defaultValue={editingRecord?.[field.name] || ""}
                      placeholder={field.placeholder || ""}
                    />
                  )}
                </label>
              );
            })}

            {cfg.hasRiskMatrix && (
              <div className="wide-field risk-calc-preview">
                <span>محاسبه خودکار ریسک اولیه (RPN):</span>
                <strong>
                  شدت {toFaDigits(draftSeverity)} × احتمال{" "}
                  {toFaDigits(draftLikelihood)} ={" "}
                  {toFaDigits(Number(draftSeverity) * Number(draftLikelihood))} (
                  {
                    riskToneFromScore(
                      Number(draftSeverity) * Number(draftLikelihood),
                    ).label
                  }
                  )
                </strong>
              </div>
            )}

            {cfg.hasPermitChecklist && (
              <div className="wide-field permit-checklist-editor">
                <span className="sub-label">
                  چک‌لیست الزامات ایمنی پیش از صدور مجوز انجام کار (پرمیت):
                </span>
                <div className="checklist-grid">
                  {PERMIT_CHECKLIST_ITEMS.map((item) => {
                    const checked = draftChecklist.includes(item);
                    return (
                      <label key={item} className="check-item">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setDraftChecklist((prev) =>
                              checked
                                ? prev.filter((x) => x !== item)
                                : [...prev, item],
                            )
                          }
                        />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <label className="wide-field">
              شرح کامل، مشاهدات فنی و الزامات کنترلی
              <textarea
                name="description"
                rows="3"
                maxLength="1500"
                defaultValue={editingRecord?.description || ""}
                placeholder="شرح دقیق مشاهدات، اقدامات انجام‌شده، شماره استانداردها یا توضیحات تکمیلی..."
              />
            </label>

            <div className="wide-field attachment-uploader">
              <div className="uploader-head">
                <div>
                  <b>پیوست تصاویر کارگاهی و فایل‌های مستندات</b>
                  <small>
                    امکان بارگذاری عکس بازرسی/حادثه، اسکن گواهی‌نامه، فرم امضاشده
                    یا برگه SDS
                  </small>
                </div>
                <label className="btn secondary upload-trigger">
                  <Paperclip size={14} /> افزودن عکس یا فایل
                  <input
                    type="file"
                    multiple
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                    onChange={handleFileSelect}
                  />
                </label>
              </div>
              {draftAttachments.length > 0 && (
                <div className="attachment-chips">
                  {draftAttachments.map((att) => (
                    <div key={att.id} className="att-chip">
                      {att.dataUrl &&
                      (att.isImage ||
                        String(att.type || "").startsWith("image/")) ? (
                        <img src={att.dataUrl} alt={att.name} />
                      ) : (
                        <Paperclip size={14} />
                      )}
                      <span>{att.name}</span>
                      <small>{att.sizeLabel}</small>
                      <button
                        type="button"
                        aria-label="حذف پیوست"
                        onClick={() =>
                          setDraftAttachments((prev) =>
                            prev.filter((x) => x.id !== att.id),
                          )
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-end">
              {error && <span>{error}</span>}
              <button
                type="button"
                className="btn secondary"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
              >
                انصراف
              </button>
              <button className="btn primary" type="submit">
                <CheckCircle2 size={15} />
                {editingId ? "ذخیره تغییرات" : `ثبت ${cfg.singular}`}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="panel records-panel">
        <div className="records-heading">
          <div>
            <h3>
              {showArchived
                ? `بایگانی راکد ${activeModule}`
                : `فهرست ${cfg.noun}‌ها`}
            </h3>
            <p>
              نمایش {toFaDigits(visible.length)} مورد{" "}
              {categoryFilter !== "همه دسته‌ها" ? `در دسته «${categoryFilter}»` : ""}
            </p>
          </div>
          <div className="record-tools">
            <div className="record-search">
              <Search size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`جستجو در ${activeModule}...`}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="فیلتر وضعیت"
            >
              <option>همه وضعیت‌ها</option>
              {cfg.statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`btn secondary archive-toggle ${showArchived ? "active" : ""}`}
              onClick={() => setShowArchived((v) => !v)}
              title="مشاهده سوابق آرشیوشده"
            >
              <Archive size={14} />
              {showArchived
                ? "بازگشت به فهرست فعال"
                : `آرشیو (${toFaDigits(archivedRows.length)})`}
            </button>
          </div>
        </div>

        {visible.length ? (
          <div className="record-list rich-record-list">
            {visible.map((r) => {
              const riskScore =
                cfg.hasRiskMatrix && r.severity && r.likelihood
                  ? Number(r.severity) * Number(r.likelihood)
                  : null;
              const fireDays = cfg.hasFireRechargeTracker
                ? daysUntil(r.nextRechargeDate || r.dueDate)
                : null;
              const capaDays =
                activeModule === "اقدامات اصلاحی" && r.status !== "بسته شده"
                  ? daysUntil(r.dueDate)
                  : null;
              const attachmentsCount = Array.isArray(r.attachments)
                ? r.attachments.length
                : 0;

              return (
                <div className="record-row rich-row" key={r.id}>
                  <div className="record-mark">
                    {cfg.hasFireRechargeTracker ? (
                      <Flame size={17} />
                    ) : (
                      <ClipboardCheck size={17} />
                    )}
                  </div>

                  <div className="record-main">
                    <div className="record-top-line">
                      <span className="record-code-chip">{r.code}</span>
                      <span className="record-kind-chip">{r.kind}</span>
                      {riskScore !== null && (
                        <span
                          className={`risk-badge ${riskToneFromScore(riskScore).cls}`}
                        >
                          RPN: {toFaDigits(riskScore)} (
                          {riskToneFromScore(riskScore).label})
                        </span>
                      )}
                      {fireDays !== null && (
                        <span
                          className={`fire-countdown ${fireDays < 0 ? "expired" : fireDays <= 30 ? "soon" : "ok"}`}
                        >
                          {fireDays < 0
                            ? `${toFaDigits(Math.abs(fireDays))} روز از شارژ گذشته!`
                            : fireDays <= 30
                              ? `${toFaDigits(fireDays)} روز تا شارژ بعدی`
                              : `${toFaDigits(fireDays)} روز اعتبار شارژ`}
                        </span>
                      )}
                      {capaDays !== null && capaDays < 0 && (
                        <span className="fire-countdown expired">
                          <AlertOctagon size={12} /> {toFaDigits(Math.abs(capaDays))} روز
                          تأخیر از مهلت!
                        </span>
                      )}
                      {r.complianceScore && (
                        <span className="score-pill">
                          امتیاز چک‌لیست: {toFaDigits(r.complianceScore)}٪
                        </span>
                      )}
                      {attachmentsCount > 0 && (
                        <button
                          type="button"
                          className="att-count-pill"
                          onClick={() => setPreviewItem(r)}
                        >
                          <ImageIcon size={12} /> {toFaDigits(attachmentsCount)}{" "}
                          پیوست
                        </button>
                      )}
                    </div>

                    <b>{r.title}</b>

                    <small>
                      {r.location || "محل ثبت نشده"}
                      {r.owner ? ` · مسئول: ${r.owner}` : ""}
                      {r.validFrom && r.validUntil
                        ? ` · اعتبار: ${r.validFrom} تا ${r.validUntil}`
                        : ""}
                      {r.capacity ? ` · ظرفیت: ${r.capacity}` : ""}
                      {r.measuredValue ? ` · نتیجه: ${r.measuredValue}` : ""}
                      {r.casNumber ? ` · CAS: ${r.casNumber}` : ""}
                      {r.quantityUnit ? ` · مقدار: ${r.quantityUnit}` : ""}
                      {r.dueDate ? ` · سررسید: ${r.dueDate}` : ""}
                    </small>

                    {r.description && (
                      <small className="record-description">
                        {r.description}
                      </small>
                    )}

                    {Array.isArray(r.checklist) && r.checklist.length > 0 && (
                      <small className="checklist-summary-line">
                        ✓ {toFaDigits(r.checklist.length)} شرط ایمنی کنترل و تأیید
                        شده است
                      </small>
                    )}
                  </div>

                  <span
                    className={
                      "priority " +
                      (r.priority === "بحرانی"
                        ? "critical"
                        : r.priority === "بالا"
                          ? "high"
                          : "")
                    }
                  >
                    {r.priority}
                  </span>

                  <button
                    type="button"
                    className={`record-status ${statusBadgeTone(r.status)}`}
                    onClick={() => cycleStatus(r)}
                    title="کلیک برای تغییر وضعیت مرحله بعد"
                  >
                    {r.status}
                  </button>

                  <div className="row-action-bar">
                    {cfg.hasFireRechargeTracker && (
                      <button
                        type="button"
                        className="mini-action-btn emerald"
                        title="ثبت شارژ مجدد یک‌ساله"
                        onClick={() => handleQuickFireRecharge(r)}
                      >
                        <RotateCcw size={14} /> شارژ
                      </button>
                    )}

                    {cfg.supportsCapaLink && (
                      <button
                        type="button"
                        className="mini-action-btn amber"
                        title="تعریف اقدام اصلاحی مرتبط (CAPA)"
                        onClick={() => handleCreateCapaFromRecord(r)}
                      >
                        <Wrench size={14} /> CAPA
                      </button>
                    )}

                    <button
                      type="button"
                      className="edit-record"
                      title="مشاهده جزئیات و پیوست‌ها"
                      onClick={() => setPreviewItem(r)}
                    >
                      <Eye size={14} />
                    </button>

                    <button
                      type="button"
                      className="edit-record"
                      title="چاپ فرم رسمی PDF با لوگوی شرکت"
                      onClick={() =>
                        exportSingleRecordOfficialPdf({
                          moduleName: activeModule,
                          config: cfg,
                          record: r,
                        })
                      }
                    >
                      <Printer size={14} />
                    </button>

                    <button
                      type="button"
                      className="edit-record"
                      onClick={() => openEditForm(r)}
                      title="ویرایش رکورد"
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      className="edit-record"
                      onClick={() => toggleArchive(r)}
                      title={r.archived ? "بازیابی از آرشیو" : "انتقال به آرشیو"}
                    >
                      <Archive size={14} />
                    </button>

                    <button
                      type="button"
                      className="delete-record"
                      onClick={() => handleDelete(r)}
                      title="حذف کامل"
                    >
                      ×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="workspace-empty">
            <div>
              <ClipboardCheck size={24} />
            </div>
            <b>موردی با فیلتر انتخاب‌شده یافت نشد</b>
            <p>
              فیلتر دسته‌بندی یا عبارت جستجو را تغییر دهید یا یک {cfg.singular}{" "}
              جدید ثبت کنید.
            </p>
            <button type="button" className="btn primary" onClick={openCreateForm}>
              <Plus size={16} /> ثبت {cfg.singular}
            </button>
          </div>
        )}
      </section>

      {previewItem && (
        <div className="modal-backdrop" onClick={() => setPreviewItem(null)}>
          <div
            className="modal detail-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setPreviewItem(null)}
            >
              <X size={18} />
            </button>
            <div className="detail-head">
              <span className="record-code-chip">{previewItem.code}</span>
              <span className="record-kind-chip">{previewItem.kind}</span>
              <span
                className={`record-status ${statusBadgeTone(previewItem.status)}`}
              >
                {previewItem.status}
              </span>
            </div>
            <h2>{previewItem.title}</h2>
            <p>
              {previewItem.location || "بدون محل"} · مسئول:{" "}
              {previewItem.owner || "نامشخص"}
            </p>

            <div className="detail-grid">
              {(cfg.extraFields || []).map((f) =>
                previewItem[f.name] ? (
                  <div key={f.name}>
                    <small>{f.label}</small>
                    <b>{previewItem[f.name]}</b>
                  </div>
                ) : null,
              )}
              {previewItem.dueDate && (
                <div>
                  <small>تاریخ سررسید / پیگیری</small>
                  <b>{previewItem.dueDate}</b>
                </div>
              )}
            </div>

            {previewItem.description && (
              <div className="detail-desc">
                <small>شرح و مشاهدات:</small>
                <p>{previewItem.description}</p>
              </div>
            )}

            {Array.isArray(previewItem.checklist) &&
              previewItem.checklist.length > 0 && (
                <div className="detail-desc">
                  <small>چک‌لیست ایمنی تأییدشده:</small>
                  <ul>
                    {previewItem.checklist.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

            {Array.isArray(previewItem.attachments) &&
              previewItem.attachments.length > 0 && (
                <div className="detail-attachments">
                  <small>تصاویر و فایل‌های پیوست:</small>
                  <div className="detail-att-grid">
                    {previewItem.attachments.map((att) => (
                      <div key={att.id} className="detail-att-card">
                        {att.dataUrl &&
                        (att.isImage ||
                          String(att.type || "").startsWith("image/")) ? (
                          <img src={att.dataUrl} alt={att.name} />
                        ) : (
                          <div className="file-placeholder">
                            <Paperclip size={22} />
                          </div>
                        )}
                        <span>{att.name}</span>
                        {att.dataUrl && (
                          <a href={att.dataUrl} download={att.name}>
                            دانلود فایل
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="form-actions" style={{ marginTop: 16 }}>
              <button
                type="button"
                className="btn primary"
                onClick={() =>
                  exportSingleRecordOfficialPdf({
                    moduleName: activeModule,
                    config: cfg,
                    record: previewItem,
                  })
                }
              >
                <Printer size={15} /> چاپ فرم رسمی PDF با لوگو
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={() => setPreviewItem(null)}
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
