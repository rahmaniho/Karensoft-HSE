import React, { useState } from "react";
import {
  DatabaseBackup,
  Upload,
  Download,
  RotateCcw,
  CheckCircle2,
  Building2,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_COMPANY_LOGO } from "../data/seedData";
import {
  getCompanyProfile,
  saveCompanyProfile,
  getBackupPolicy,
  saveBackupPolicy,
  recordBackupHistoryEntry,
  buildFullSystemBackup,
  restoreFullSystemBackup,
  resetDemoData,
  readAttachmentFile,
  toFaDigits,
} from "../utils/storage";
import { downloadBlob } from "../utils/exporters";

export default function SettingsBackupView({
  rolePerms,
  activeRole,
  onCompanyChange,
  onNotify,
}) {
  const [company, setCompany] = useState(getCompanyProfile);
  const [policy, setPolicy] = useState(getBackupPolicy);

  const canManage = Boolean(rolePerms.manageSettingsBackup);

  async function handleLogoUpload(event) {
    if (!canManage) {
      onNotify("تغییر لوگو نیازمند دسترسی مسئول HSE است.");
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readAttachmentFile(file);
      if (parsed.dataUrl) {
        const next = { ...company, logoDataUrl: parsed.dataUrl };
        setCompany(next);
        saveCompanyProfile(next);
        onCompanyChange(next);
        onNotify("لوگوی شرکت بارگذاری شد و در تمام خروجی‌های PDF/Excel درج می‌گردد");
      }
    } catch {
      onNotify("بارگذاری تصویر لوگو ناموفق بود");
    } finally {
      event.target.value = "";
    }
  }

  function handleSaveCompany(event) {
    event.preventDefault();
    if (!canManage) {
      onNotify(`نقش «${activeRole.title}» مجوز تغییر تنظیمات سازمان را ندارد.`);
      return;
    }
    saveCompanyProfile(company);
    onCompanyChange(company);
    onNotify("مشخصات و سربرگ رسمی شرکت ذخیره شد");
  }

  function handleFullBackup() {
    const payload = buildFullSystemBackup();
    downloadBlob(
      JSON.stringify(payload, null, 2),
      `karen-hse-full-backup-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json;charset=utf-8",
    );
    const updatedPolicy = recordBackupHistoryEntry(
      `پشتیبان کامل سامانه (${policy.frequency})`,
      payload.totalRecords,
    );
    setPolicy(updatedPolicy);
    onNotify(
      `نسخه پشتیبان جامع شامل ${toFaDigits(payload.totalRecords)} رکورد و تنظیمات دانلود شد`,
    );
  }

  function handleFullRestore(event) {
    if (!canManage) {
      onNotify("بازیابی نسخه پشتیبان نیازمند دسترسی مسئول HSE است.");
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        restoreFullSystemBackup(parsed);
        const refreshedCompany = getCompanyProfile();
        setCompany(refreshedCompany);
        onCompanyChange(refreshedCompany);
        onNotify("کلیه اطلاعات، مستندات و تنظیمات از فایل پشتیبان بازیابی شد");
      } catch (err) {
        onNotify(err.message || "فایل پشتیبان معتبر نیست");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function handlePolicyChange(nextFreq, nextReminder) {
    const next = {
      ...policy,
      frequency: nextFreq,
      autoReminder: nextReminder,
    };
    setPolicy(next);
    saveBackupPolicy(next);
    onNotify(`برنامه پشتیبان‌گیری منظم روی حالت «${nextFreq}» تنظیم شد`);
  }

  function handleResetDemo() {
    if (!canManage) {
      onNotify("بازنشانی داده‌ها فقط برای مسئول HSE مجاز است.");
      return;
    }
    if (
      window.confirm(
        "داده‌های نمونه آزمایشی هر ۲۰ بخش به حالت اولیه بازنشانی شوند؟",
      )
    ) {
      resetDemoData();
      onNotify("داده‌های نمونه دمو با موفقیت بازنشانی شدند");
    }
  }

  return (
    <div className="workspace">
      <div className="welcome-row workspace-welcome">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> تنظیمات هویت سازمانی و مدیریت نسخه
            پشتیبان منظم
          </div>
          <h1>مشخصات شرکت، لوگو و پشتیبان‌گیری</h1>
          <p>
            پیکربندی لوگو و مشخصات شرکت برای درج در سربرگ خروجی‌های PDF و Excel
            به همراه زمان‌بندی و تهیه نسخه پشتیبان یکپارچه
          </p>
        </div>
        <div className="head-buttons wrap-buttons">
          <a
            href="/proposal.html"
            target="_blank"
            rel="noreferrer"
            className="btn secondary"
            style={{ textDecoration: "none" }}
          >
            <Printer size={15} /> پروپوزال فنی و مالی (چاپ PDF)
          </a>
          <button
            type="button"
            className="btn secondary"
            onClick={handleResetDemo}
          >
            <RotateCcw size={15} /> بازنشانی داده‌های نمونه دمو
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handleFullBackup}
          >
            <DatabaseBackup size={16} /> تهیه نسخه پشتیبان کامل (JSON)
          </button>
        </div>
      </div>

      <div className="settings-two-col">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>مشخصات و لوگوی شرکت (سربرگ رسمی PDF و Excel)</h3>
              <p>
                این مشخصات در تمامی فرم‌های پرمیت، JSA، بازرسی‌ها و گزارش‌های
                مدیریتی درج می‌شود.
              </p>
            </div>
            <Building2 size={19} className="muted" />
          </div>

          <div className="logo-preview-card">
            <img src={company.logoDataUrl} alt="لوگوی شرکت" />
            <div className="logo-preview-meta">
              <b>{company.companyName}</b>
              <small>
                {company.projectName} · کد سیستم: {company.registrationCode}
              </small>
              <div className="logo-btns">
                <label className="btn secondary upload-trigger">
                  <Upload size={14} /> بارگذاری لوگوی اختصاصی
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                  />
                </label>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    const next = {
                      ...company,
                      logoDataUrl: DEFAULT_COMPANY_LOGO,
                    };
                    setCompany(next);
                    saveCompanyProfile(next);
                    onCompanyChange(next);
                    onNotify("لوگوی پیش‌فرض جایگزین شد");
                  }}
                >
                  لوگوی پیش‌فرض
                </button>
              </div>
            </div>
          </div>

          <form className="record-form" onSubmit={handleSaveCompany}>
            <label>
              نام رسمی شرکت / کارفرما *
              <input
                required
                value={company.companyName}
                onChange={(e) =>
                  setCompany({ ...company, companyName: e.target.value })
                }
              />
            </label>
            <label>
              نام پروژه / سایت اصلی
              <input
                value={company.projectName}
                onChange={(e) =>
                  setCompany({ ...company, projectName: e.target.value })
                }
              />
            </label>
            <label>
              کد استاندارد سیستم مستندات
              <input
                value={company.registrationCode}
                onChange={(e) =>
                  setCompany({ ...company, registrationCode: e.target.value })
                }
              />
            </label>
            <label>
              نام مسئول / مدیر HSE (امضای دوم)
              <input
                value={company.hseManager}
                onChange={(e) =>
                  setCompany({ ...company, hseManager: e.target.value })
                }
              />
            </label>
            <label>
              نام مدیرعامل / مدیر پروژه (امضای سوم)
              <input
                value={company.projectDirector}
                onChange={(e) =>
                  setCompany({ ...company, projectDirector: e.target.value })
                }
              />
            </label>
            <label>
              شماره تماس سازمانی
              <input
                value={company.phone}
                onChange={(e) =>
                  setCompany({ ...company, phone: e.target.value })
                }
              />
            </label>
            <label className="wide-field">
              نشانی شرکت / دفتر مرکزی (پانویس گزارش‌ها)
              <input
                value={company.address}
                onChange={(e) =>
                  setCompany({ ...company, address: e.target.value })
                }
              />
            </label>
            <div className="form-end">
              <button type="submit" className="btn primary">
                <CheckCircle2 size={15} /> ذخیره مشخصات شرکت
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>سیاست پشتیبان‌گیری منظم و بازیابی اطلاعات</h3>
              <p>
                محافظت از سوابق ایمنی، بهداشت و محیط زیست با نسخه‌برداری دوره‌ای
              </p>
            </div>
            <DatabaseBackup size={19} className="muted" />
          </div>

          <div className="backup-policy-box">
            <label>
              دوره زمانی پشتیبان‌گیری منظم
              <select
                value={policy.frequency}
                onChange={(e) =>
                  handlePolicyChange(e.target.value, policy.autoReminder)
                }
              >
                <option value="روزانه">پشتیبان‌گیری روزانه (پیشنهادی)</option>
                <option value="هفتگی">پشتیبان‌گیری هفتگی</option>
                <option value="ماهانه">پشتیبان‌گیری ماهانه</option>
              </select>
            </label>

            <label className="check-item" style={{ marginTop: 10 }}>
              <input
                type="checkbox"
                checked={Boolean(policy.autoReminder)}
                onChange={(e) =>
                  handlePolicyChange(policy.frequency, e.target.checked)
                }
              />
              <span>
                نمایش یادآور هوشمند پشتیبان‌گیری در داشبورد در صورت گذشتن از موعد
                مقرر
              </span>
            </label>

            <div className="backup-action-row">
              <button
                type="button"
                className="btn primary"
                onClick={handleFullBackup}
              >
                <Download size={15} /> دانلود فوری پشتیبان کل سامانه
              </button>
              <label className="btn secondary upload-trigger">
                <Upload size={15} /> بازیابی از فایل پشتیبان
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFullRestore}
                />
              </label>
            </div>
          </div>

          <div className="backup-history-head">
            <b>تاریخچه آخرین نسخه‌های پشتیبان ثبت‌شده</b>
            <small>
              {policy.history?.length
                ? `${toFaDigits(policy.history.length)} نوبت ثبت شده`
                : "هنوز نسخه پشتیبانی در این نشست دانلود نشده است"}
            </small>
          </div>

          <div className="backup-history-list">
            {(policy.history || []).length ? (
              policy.history.map((item) => (
                <div key={item.id} className="backup-log-row">
                  <CheckCircle2 size={15} />
                  <div>
                    <b>{item.label}</b>
                    <small>
                      {item.faDate} · شامل {toFaDigits(item.recordCount)} رکورد
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty" style={{ padding: 18 }}>
                با کلیک روی «دانلود فوری پشتیبان کل سامانه»، اولین فایل پشتیبان
                یکپارچه خود را ذخیره کنید.
              </div>
            )}
          </div>

          <div className="storage-warning" style={{ marginTop: 14 }}>
            <ShieldCheck size={17} />
            <span>
              <b>پشتیبان‌گیری خودکار سرور در نسخه نهایی:</b> در نسخه عملیاتی
              مستقر روی سرور، علاوه بر خروجی دستی مدیر HSE، سرویس Cron هر شب ساعت
              ۰۲:۰۰ بامداد به صورت خودکار از پایگاه داده PostgreSQL و فایل‌های
              پیوست بکاپ رمزنگاری‌شده تهیه می‌کند.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
