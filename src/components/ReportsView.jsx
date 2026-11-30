import React, { useEffect, useState } from "react";
import {
  FileText,
  Printer,
  FileSpreadsheet,
  Download,
  Plus,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";
import { MODULE_CONFIGS } from "../data/modulesConfig";
import {
  computeSystemStats,
  readJson,
  writeJson,
  REPORTS_SAVED_KEY,
  makeId,
  formatFaDate,
  toFaDigits,
  getCompanyProfile,
} from "../utils/storage";
import {
  exportBrandedExcel,
  exportBrandedPdfList,
  exportCsvFile,
} from "../utils/exporters";

const PERIOD_TABS = [
  {
    id: "روزانه",
    title: "گزارش روزانه کارگاه",
    code: "HSE-REP-DAY",
    multiplier: 1,
    manHours: "۲,۴۸۰",
    defaultNote:
      "کلیه فعالیت‌های پرخطر امروز شامل کار در ارتفاع و کار گرم با صدور پرمیت معتبر و حضور بازرس HSE انجام شد. جلسه TBM صبحگاهی برگزار گردید و مورد حادثه منجر به اتلاف زمان ثبت نشده است.",
  },
  {
    id: "هفتگی",
    title: "گزارش هفتگی ایمنی و بهداشت",
    code: "HSE-REP-WK",
    multiplier: 7,
    manHours: "۱۶,۸۰۰",
    defaultNote:
      "در هفته جاری بازرسی داربست‌ها، تابلوهای برق و کپسول‌های آتش‌نشانی طبق برنامه انجام شد. اقدامات اصلاحی دارای اولویت بحرانی پیگیری و یک کارگاه آموزشی اطفای حریق برگزار گردید.",
  },
  {
    id: "ماهانه",
    title: "گزارش ماهانه مدیریتی HSE",
    code: "HSE-REP-MON",
    multiplier: 30,
    manHours: "۷۲,۴۰۰",
    defaultNote:
      "شاخص تکرار حوادث (AFR) و ضریب شدت حوادث (ASR) در ماه جاری صفر بوده است. نرخ انطباق میانگین ممیزی‌ها به بالای ۸۶٪ رسیده و محموله پسماند ویژه صنعتی به پیمانکار مجاز تحویل گردید.",
  },
  {
    id: "سالانه",
    title: "گزارش جامع سالانه عملکرد HSE",
    code: "HSE-REP-YR",
    multiplier: 365,
    manHours: "۸۶۴,۰۰۰",
    defaultNote:
      "ارزیابی عملکرد سالانه سیستم مدیریت یکپارچه HSE منطبق با استانداردهای ISO 45001 و ISO 14001؛ پوشش ۹۸ درصدی معاینات طب کار، تکمیل بانک برگه‌های SDS و اجرای موفق مانورهای شرایط اضطراری.",
  },
];

export default function ReportsView({ rolePerms, activeRole, onNotify }) {
  const [periodId, setPeriodId] = useState("ماهانه");
  const [stats, setStats] = useState(computeSystemStats);
  const [savedReports, setSavedReports] = useState(() =>
    readJson(REPORTS_SAVED_KEY, []),
  );
  const [customNote, setCustomNote] = useState(PERIOD_TABS[2].defaultNote);

  useEffect(() => {
    const refresh = () => setStats(computeSystemStats());
    window.addEventListener("karen-hse:data-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("karen-hse:data-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const currentTab =
    PERIOD_TABS.find((t) => t.id === periodId) || PERIOD_TABS[2];
  const company = getCompanyProfile();

  function selectPeriod(tab) {
    setPeriodId(tab.id);
    setCustomNote(tab.defaultNote);
  }

  const moduleBreakdownRows = Object.entries(MODULE_CONFIGS).map(
    ([moduleName, cfg]) => {
      const list = stats.all[moduleName] || [];
      const openCount = list.filter(
        (r) =>
          !String(r.status || "").includes("بسته") &&
          !String(r.status || "").includes("معتبر") &&
          !String(r.status || "").includes("تأیید صلاحیت") &&
          !String(r.status || "").includes("ابلاغ") &&
          !String(r.status || "").includes("بلامانع") &&
          !String(r.status || "").includes("منطبق") &&
          !String(r.status || "").includes("آماده به کار"),
      ).length;
      const closedCount = Math.max(0, list.length - openCount);
      const attachments = list.reduce(
        (sum, r) => sum + (Array.isArray(r.attachments) ? r.attachments.length : 0),
        0,
      );
      return {
        moduleName,
        docCode: cfg.docCode,
        total: list.length,
        closedCount,
        openCount,
        attachments,
      };
    },
  );

  const reportColumns = [
    { label: "کد فرم استاندارد", key: "docCode" },
    { label: "بخش / زیرسامانه HSE", key: "moduleName" },
    {
      label: "کل سوابق ثبت‌شده",
      render: (r) => toFaDigits(r.total),
    },
    {
      label: "تأییدشده / بسته‌شده",
      render: (r) => toFaDigits(r.closedCount),
    },
    {
      label: "باز / در جریان پیگیری",
      render: (r) => toFaDigits(r.openCount),
    },
    {
      label: "مستندات و تصاویر پیوست",
      render: (r) => toFaDigits(r.attachments),
    },
  ];

  const summaryItems = [
    { label: "دوره گزارش", value: currentTab.title },
    { label: "نفر-ساعت کارکرد ایمن", value: currentTab.manHours },
    { label: "مجوزهای کار فعال", value: stats.permitsActive },
    { label: "حوادث و شبه‌حوادث", value: stats.incidentsCount },
    { label: "اقدامات اصلاحی باز", value: stats.capaOpen },
    {
      label: "نفر-ساعت آموزش ایمنی",
      value: `${stats.trainingPersonHours} ساعت`,
    },
    {
      label: "میانگین امتیاز بازرسی",
      value: `${stats.avgInspectionCompliance}٪`,
    },
  ];

  function handlePrintPdf() {
    if (!rolePerms.exportOfficial) {
      onNotify(`خروجی رسمی برای نقش «${activeRole.title}» فعال نیست.`);
      return;
    }
    exportBrandedPdfList({
      docTitle: `${currentTab.title} — ${company.companyName}`,
      docSubtitle: `گزارش تجمیعی عملکرد ایمنی، بهداشت حرفه‌ای و محیط زیست · نفر-ساعت دوره: ${currentTab.manHours}`,
      docCode: currentTab.code,
      summaryItems,
      columns: reportColumns,
      rows: moduleBreakdownRows,
      narrativeNote: customNote,
    });
    onNotify("گزارش جامع PDF با لوگو و مشخصات سازمان آماده چاپ/ذخیره شد");
  }

  function handleExportExcel() {
    if (!rolePerms.exportOfficial) {
      onNotify(`خروجی رسمی برای نقش «${activeRole.title}» فعال نیست.`);
      return;
    }
    exportBrandedExcel({
      filenamePrefix: `karen-hse-${periodId}-report`,
      reportTitle: currentTab.title,
      docCode: currentTab.code,
      columns: reportColumns,
      rows: moduleBreakdownRows,
      summaryItems,
    });
    onNotify("فایل Excel جامع با سربرگ شرکت دانلود شد");
  }

  function handleExportCsv() {
    exportCsvFile({
      filenamePrefix: `karen-hse-${periodId}`,
      columns: reportColumns,
      rows: moduleBreakdownRows,
    });
    onNotify("خروجی CSV دانلود شد");
  }

  function saveArchiveSnapshot() {
    if (!rolePerms.createEdit) {
      onNotify("ثبت گزارش در آرشیو نیازمند دسترسی ثبت/ویرایش است.");
      return;
    }
    const entry = {
      id: makeId(),
      period: currentTab.id,
      title: `${currentTab.title} — ${formatFaDate(new Date())}`,
      code: `${currentTab.code}-${toFaDigits(savedReports.length + 101)}`,
      author: activeRole.personName,
      note: customNote,
      totalRecords: stats.totalActiveRecords,
      compliance: stats.avgInspectionCompliance,
      date: formatFaDate(new Date()),
    };
    const next = [entry, ...savedReports];
    setSavedReports(next);
    writeJson(REPORTS_SAVED_KEY, next);
    onNotify("گزارش دوره‌ای در آرشیو گزارش‌های رسمی ثبت شد");
  }

  return (
    <div className="workspace">
      <div className="welcome-row workspace-welcome">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> سازمان: <b>{company.companyName}</b>{" "}
            · درج خودکار لوگو در PDF و Excel
          </div>
          <h1>گزارش‌های روزانه، هفتگی، ماهانه و سالانه</h1>
          <p>
            تجمیع زنده آمار تمام زیرسامانه‌های HSE و صدور گزارش رسمی مدیریتی با
            لوگو، مشخصات شرکت و محل امضا
          </p>
        </div>
        <div className="head-buttons wrap-buttons">
          <button
            type="button"
            className="btn secondary"
            onClick={handleExportCsv}
          >
            <Download size={15} /> CSV
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={handleExportExcel}
          >
            <FileSpreadsheet size={15} /> خروجی Excel با لوگو
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handlePrintPdf}
          >
            <Printer size={16} /> چاپ / خروجی PDF رسمی
          </button>
        </div>
      </div>

      <div className="period-tabs-bar" role="tablist">
        {PERIOD_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`period-tab-btn ${periodId === tab.id ? "active" : ""}`}
            onClick={() => selectPeriod(tab)}
          >
            <CalendarDays size={15} />
            <span>گزارش {tab.id}</span>
          </button>
        ))}
      </div>

      <div className="workspace-stats">
        <div>
          <small>نفر-ساعت کارکرد دوره ({periodId})</small>
          <b>{currentTab.manHours}</b>
        </div>
        <div>
          <small>کل رکوردهای عملیاتی فعال</small>
          <b>{toFaDigits(stats.totalActiveRecords)}</b>
        </div>
        <div>
          <small>نفر-ساعت آموزش ثبت‌شده</small>
          <b>{toFaDigits(stats.trainingPersonHours)} ساعت</b>
        </div>
        <div>
          <small>میانگین انطباق بازرسی‌ها</small>
          <b>{toFaDigits(stats.avgInspectionCompliance)}٪</b>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 14 }}>
        <div className="panel-heading">
          <div>
            <h3>تحلیل مدیریتی و شرح اجرایی {currentTab.title}</h3>
            <p>
              این متن مستقیماً در بالای گزارش چاپی PDF با سربرگ و لوگوی شرکت درج
              می‌شود.
            </p>
          </div>
          <button
            type="button"
            className="btn secondary"
            onClick={saveArchiveSnapshot}
          >
            <Plus size={15} /> ثبت در آرشیو گزارش‌ها
          </button>
        </div>
        <textarea
          className="report-narrative-input"
          rows="3"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
        />
      </section>

      <section className="panel table-panel">
        <div className="records-heading">
          <div>
            <h3>جدول تجمیعی عملکرد زیرسامانه‌های HSE ({currentTab.title})</h3>
            <p>آماده خروجی رسمی با مشخصات «{company.companyName}»</p>
          </div>
          <span className="record-code-chip">{currentTab.code}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>کد مدرک</th>
                <th>ماژول / حوزه عملیاتی</th>
                <th>کل سوابق</th>
                <th>تأیید / بسته‌شده</th>
                <th>باز / در دست اقدام</th>
                <th>پیوست‌ها و تصاویر</th>
              </tr>
            </thead>
            <tbody>
              {moduleBreakdownRows.map((row) => (
                <tr key={row.moduleName}>
                  <td>
                    <span className="id-text">{row.docCode}</span>
                  </td>
                  <td>
                    <b className="incident-name">{row.moduleName}</b>
                  </td>
                  <td>{toFaDigits(row.total)}</td>
                  <td>
                    <span className="status green">
                      {toFaDigits(row.closedCount)} مورد
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status ${row.openCount > 0 ? "orange" : "green"}`}
                    >
                      {toFaDigits(row.openCount)} مورد
                    </span>
                  </td>
                  <td>{toFaDigits(row.attachments)} فایل</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {savedReports.length > 0 && (
        <section className="panel" style={{ marginTop: 14 }}>
          <div className="panel-heading">
            <div>
              <h3>آرشیو گزارش‌های دوره‌ای صادرشده</h3>
              <p>گزارش‌های ثبت‌شده قبلی قابل بازچاپ مجدد هستند</p>
            </div>
          </div>
          <div className="saved-reports-list">
            {savedReports.map((rep) => (
              <div key={rep.id} className="saved-report-row">
                <FileText size={17} />
                <div>
                  <b>{rep.title}</b>
                  <small>
                    کد: {rep.code} · تهیه‌کننده: {rep.author} · انطباق:{" "}
                    {toFaDigits(rep.compliance)}٪
                  </small>
                </div>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    setCustomNote(rep.note);
                    handlePrintPdf();
                  }}
                >
                  <Printer size={14} /> چاپ PDF
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
