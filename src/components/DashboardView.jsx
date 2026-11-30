import React, { useState } from "react";
import {
  ShieldCheck,
  TriangleAlert,
  ClipboardCheck,
  Activity,
  HardHat,
  Flame,
  Stethoscope,
  FlaskConical,
  Leaf,
  Users,
  GraduationCap,
  Award,
  Siren,
  ArrowUpLeft,
  ArrowDownLeft,
  MoreHorizontal,
  CalendarDays,
  ChevronDown,
  Printer,
  FileSpreadsheet,
  Plus,
  MapPin,
  Filter,
  Clock3,
  Building2,
  BriefcaseBusiness,
  CheckCircle2,
} from "lucide-react";
import {
  normalizeSearch,
  toFaDigits,
} from "../utils/storage";
import {
  exportBrandedPdfList,
  exportBrandedExcel,
} from "../utils/exporters";

function KpiCard({
  title,
  value,
  unit,
  change,
  positive,
  icon: Icon,
  color,
  foot,
  onClick,
}) {
  return (
    <div
      className="kpi-card"
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <div className="kpi-top">
        <div className={`kpi-icon ${color}`}>
          <Icon size={19} />
        </div>
        <span className="dots" aria-hidden="true">
          <ArrowUpLeft size={16} />
        </span>
      </div>
      <div className="kpi-title">{title}</div>
      <div className="kpi-value">
        {value}
        <small>{unit}</small>
      </div>
      <div className="kpi-foot">
        <span className={`change ${positive ? "pos" : ""}`}>
          {positive && <ArrowUpLeft size={13} />} {change}
        </span>
        <span>{foot}</span>
      </div>
      <div className="sparkline">
        <svg viewBox="0 0 100 24" preserveAspectRatio="none">
          <path
            d="M0 18 C10 15 12 20 23 12 S38 16 49 10 S61 13 70 7 S84 11 100 3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}

export default function DashboardView({
  stats,
  company,
  activeRole,
  rolePerms,
  greeting,
  dateLabel,
  online,
  globalQuery,
  onOpenQuickModal,
  onNavigate,
  onNotify,
}) {
  const [period, setPeriod] = useState("۳۰ روز گذشته");
  const [chartPeriod, setChartPeriod] = useState("۶ ماه گذشته");
  const [incidentFilter, setIncidentFilter] = useState("همه وضعیت‌ها");

  const incidents = stats.all["حوادث و رخدادها"] || [];
  const visibleIncidents = incidents.filter((rec) => {
    const q = normalizeSearch(globalQuery);
    const matchText =
      !q ||
      normalizeSearch(
        `${rec.code} ${rec.kind} ${rec.title} ${rec.location} ${rec.status}`,
      ).includes(q);
    const matchStatus =
      incidentFilter === "همه وضعیت‌ها" || rec.status === incidentFilter;
    return matchText && matchStatus;
  });

  function exportExecutiveSummary(format) {
    if (!rolePerms.exportOfficial) {
      onNotify(`نقش «${activeRole.title}» مجوز خروجی رسمی مدیریتی ندارد.`);
      return;
    }
    const cols = [
      { label: "کد رخداد", key: "code" },
      { label: "نوع رخداد", key: "kind" },
      { label: "عنوان", key: "title" },
      { label: "پروژه / محل", key: "location" },
      { label: "مسئول پیگیری", key: "owner" },
      { label: "وضعیت", key: "status" },
    ];
    const summaryItems = [
      { label: "روزهای بدون حادثه LTI", value: "۱۲۸ روز" },
      { label: "پرمیت‌های فعال", value: stats.permitsActive },
      { label: "اقدامات اصلاحی باز", value: stats.capaOpen },
      {
        label: "نرخ انطباق HSE",
        value: `${stats.avgInspectionCompliance}٪`,
      },
    ];
    if (format === "pdf") {
      exportBrandedPdfList({
        docTitle: "گزارش خلاصه مدیریتی داشبورد HSE",
        docSubtitle: `${company.companyName} · بازه: ${period}`,
        docCode: "HSE-EXEC-01",
        summaryItems,
        columns: cols,
        rows: incidents,
      });
      onNotify("گزارش مدیریتی PDF با لوگو و مشخصات شرکت آماده چاپ شد");
    } else {
      exportBrandedExcel({
        filenamePrefix: "karen-hse-dashboard",
        reportTitle: "خلاصه وضعیت داشبورد مدیریتی HSE",
        docCode: "HSE-EXEC-01",
        columns: cols,
        rows: incidents,
        summaryItems,
      });
      onNotify("فایل Excel داشبورد با سربرگ شرکت دانلود شد");
    }
  }

  const pulseModules = [
    {
      id: "مجوزهای انجام کار",
      title: "پرمیت‌های کار پرخطر",
      val: `${toFaDigits(stats.permitsActive)} فعال`,
      sub: `از ${toFaDigits(stats.permitsCount)} مجوز صادرشده`,
      icon: HardHat,
      tone: "mint",
    },
    {
      id: "ارزیابی ریسک",
      title: "ارزیابی ریسک و JSA",
      val: `${toFaDigits(stats.risksCount)} فرم`,
      sub: "ماتریس ۵×۵ و تحلیل شغلی",
      icon: Activity,
      tone: "sky",
    },
    {
      id: "اطفای حریق",
      title: "کپسول‌ها و اطفای حریق",
      val:
        stats.fireDue > 0
          ? `${toFaDigits(stats.fireDue)} هشدار شارژ`
          : `${toFaDigits(stats.fireCount)} آماده`,
      sub: `${toFaDigits(stats.fireCount)} تجهیز شناسنامه‌دار`,
      icon: Flame,
      tone: stats.fireDue > 0 ? "peach" : "mint",
    },
    {
      id: "تجهیزات حفاظت فردی",
      title: "تجهیزات حفاظت فردی",
      val: `${toFaDigits(stats.ppeCount)} ردیف`,
      sub: "موجودی انبار و رسید پرسنلی",
      icon: Award,
      tone: "lavender",
    },
    {
      id: "بهداشت حرفه‌ای",
      title: "طب کار و بهداشت حرفه‌ای",
      val: `${toFaDigits(stats.healthCount)} پرونده`,
      sub: "معاینات ادواری و عوامل زیان‌آور",
      icon: Stethoscope,
      tone: "sky",
    },
    {
      id: "مواد شیمیایی",
      title: "مواد شیمیایی و SDS",
      val: `${toFaDigits(stats.chemicalsCount)} ماده`,
      sub: "برگه اطلاعات ایمنی فارسی",
      icon: FlaskConical,
      tone: "peach",
    },
    {
      id: "محیط زیست",
      title: "پسماند و محیط زیست",
      val: `${toFaDigits(stats.envCount)} پایش`,
      sub: "مانیفست پسماند و آنالیز پساب",
      icon: Leaf,
      tone: "mint",
    },
    {
      id: "شرایط اضطراری",
      title: "مانورها و شرایط اضطراری",
      val: `${toFaDigits(stats.emergencyCount)} برنامه`,
      sub: "زمان واکنش و تجهیزات امدادی",
      icon: Siren,
      tone: "lavender",
    },
  ];

  const firstName = activeRole.personName.split(" ").slice(-2)[0] || "همکار";

  return (
    <div>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> {dateLabel} · نقش فعال:{" "}
            <b>{activeRole.title}</b>
          </div>
          <h1>
            {greeting}، {activeRole.personName}
            <span className="wave" aria-hidden="true">
              ✳
            </span>
          </h1>
          <p>
            نمای یکپارچه آمار ایمنی، بهداشت حرفه‌ای و محیط زیست{" "}
            <b>{company.companyName}</b> در تمامی زیرسامانه‌ها
          </p>
        </div>
        <div className="head-buttons wrap-buttons">
          <button
            type="button"
            className="btn secondary"
            onClick={() => exportExecutiveSummary("excel")}
          >
            <FileSpreadsheet size={15} /> Excel مدیریتی
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => exportExecutiveSummary("pdf")}
          >
            <Printer size={15} /> خروجی PDF با لوگو
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={onOpenQuickModal}
          >
            <Plus size={18} /> ثبت فوری گزارش / پرمیت
          </button>
        </div>
      </div>

      <div className="summary-strip">
        <div className="summary-icon">
          <MapPin size={16} />
        </div>
        <span>محدوده پایش</span>
        <strong>{company.projectName}</strong>
        <span className="strip-separator" />
        <span>دوره آماری</span>
        <button
          type="button"
          className="period-select"
          onClick={() =>
            setPeriod(
              period === "۳۰ روز گذشته" ? "۷ روز گذشته" : "۳۰ روز گذشته",
            )
          }
        >
          <CalendarDays size={15} />
          {period}
          <ChevronDown size={14} />
        </button>
        <span className="strip-separator" />
        <span>آموزش ثبت‌شده:</span>
        <strong>{toFaDigits(stats.trainingPersonHours)} نفر-ساعت</strong>
        <div className="strip-spacer" />
        <span className={`updated ${online ? "" : "offline"}`}>
          <span className="online-dot" />
          {online ? "آماده به کار · نسخه آزمایشی تعاملی" : "حالت آفلاین PWA فعال"}
        </span>
      </div>

      <div className="section-heading">
        <div>
          <h2>شاخص‌های کلیدی عملکرد (HSE KPIs)</h2>
          <p>محاسبه زنده بر اساس داده‌های ثبت‌شده در زیرسامانه‌های بیست‌گانه</p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => onNavigate("گزارش‌ها")}
        >
          گزارش‌های روزانه تا سالانه <ArrowUpLeft size={15} />
        </button>
      </div>

      <div className="kpi-grid">
        <KpiCard
          title="روزهای بدون حادثه ناتوان‌کننده"
          value="۱۲۸"
          unit="روز"
          change="۱۲ روز افزایش"
          positive
          icon={ShieldCheck}
          color="mint"
          foot="بدون حادثه منجر به اتلاف زمان (LTI)"
          onClick={() => onNavigate("حوادث و رخدادها")}
        />
        <KpiCard
          title="مجوزهای انجام کار (پرمیت)"
          value={toFaDigits(stats.permitsActive)}
          unit="مجوز فعال"
          change={
            stats.permitsPending > 0
              ? `${toFaDigits(stats.permitsPending)} در انتظار تأیید`
              : "همه تأییدشده"
          }
          positive={stats.permitsPending === 0}
          icon={HardHat}
          color="peach"
          foot="ارتفاع، کار گرم، فضای بسته و بتن‌ریزی"
          onClick={() => onNavigate("مجوزهای انجام کار")}
        />
        <KpiCard
          title="اقدامات اصلاحی باز (CAPA)"
          value={toFaDigits(stats.capaOpen)}
          unit="مورد"
          change={
            stats.capaOverdue > 0
              ? `${toFaDigits(stats.capaOverdue)} مورد دارای تأخیر`
              : "در مهلت مقرر"
          }
          positive={stats.capaOverdue === 0}
          icon={ClipboardCheck}
          color="lavender"
          foot={`از مجموع ${toFaDigits(stats.capaCount)} اقدام تعریف‌شده`}
          onClick={() => onNavigate("اقدامات اصلاحی")}
        />
        <KpiCard
          title="میانگین نرخ انطباق ایمنی"
          value={toFaDigits(stats.avgInspectionCompliance)}
          unit="٪"
          change="۵٪ رشد ماهانه"
          positive
          icon={Activity}
          color="sky"
          foot={`بر پایه ${toFaDigits(stats.inspectionsCount)} بازرسی دوره‌ای`}
          onClick={() => onNavigate("بازرسی‌ها")}
        />
      </div>

      <div className="section-heading" style={{ marginTop: 22 }}>
        <div>
          <h2>پوشش عملیاتی زیرسامانه‌های تخصصی</h2>
          <p>کلیک روی هر کارت برای ورود مستقیم به ماژول مربوطه</p>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => onNavigate("پرسنل و پیمانکاران")}
        >
          پرونده پرسنل و پیمانکاران ({toFaDigits(stats.hrCount)}) <ArrowUpLeft size={15} />
        </button>
      </div>

      <div className="module-pulse-grid">
        {pulseModules.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              className="pulse-card"
              onClick={() => onNavigate(m.id)}
            >
              <div className={`kpi-icon ${m.tone}`}>
                <Icon size={17} />
              </div>
              <div className="pulse-body">
                <span>{m.title}</span>
                <b>{m.val}</b>
                <small>{m.sub}</small>
              </div>
              <ArrowUpLeft size={14} className="muted" />
            </button>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel trend-panel">
          <div className="panel-heading">
            <div>
              <h3>روند بازرسی‌های ایمنی، شبه‌حوادث و حوادث</h3>
              <p>افزایش ثبت پیشگیرانه بازرسی‌ها و کاهش رخدادهای کارگاهی</p>
            </div>
            <button
              className="select-small"
              type="button"
              onClick={() =>
                setChartPeriod(
                  chartPeriod === "۶ ماه گذشته"
                    ? "۱۲ ماه گذشته"
                    : "۶ ماه گذشته",
                )
              }
            >
              {chartPeriod}
              <ChevronDown size={14} />
            </button>
          </div>
          <div className="legend">
            <span>
              <i className="legend-dot teal" /> بازرسی‌ها و گزارش‌های پیشگیرانه
            </span>
            <span>
              <i className="legend-dot coral" /> حوادث و شبه‌حوادث
            </span>
          </div>
          <div className="chart">
            <div className="y-labels">
              <span>۲۰</span>
              <span>۱۵</span>
              <span>۱۰</span>
              <span>۵</span>
              <span>۰</span>
            </div>
            <div className="chart-area">
              <div className="grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <svg
                viewBox="0 0 700 180"
                preserveAspectRatio="none"
                className="graph"
              >
                <defs>
                  <linearGradient id="fillTeal" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#159b83" stopOpacity=".19" />
                    <stop offset="1" stopColor="#159b83" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 118 C45 105 60 115 100 95 S155 101 200 77 S255 93 300 68 S355 86 400 58 S455 67 500 50 S555 66 600 34 S650 45 700 24 L700 180 L0 180Z"
                  fill="url(#fillTeal)"
                />
                <path
                  d="M0 118 C45 105 60 115 100 95 S155 101 200 77 S255 93 300 68 S355 86 400 58 S455 67 500 50 S555 66 600 34 S650 45 700 24"
                  fill="none"
                  stroke="#159b83"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M0 95 C45 100 60 108 100 114 S155 120 200 126 S255 130 300 135 S355 139 400 144 S455 148 500 152 S555 156 600 161 S650 164 700 168"
                  fill="none"
                  stroke="#f08a72"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="x-labels">
                <span>تیر</span>
                <span>مرداد</span>
                <span>شهریور</span>
                <span>مهر</span>
                <span>آبان</span>
                <span>آذر</span>
              </div>
            </div>
          </div>
          <div className="chart-summary">
            <div>
              <span className="mini-icon green">
                <ArrowDownLeft size={15} />
              </span>
              <b>۲۸٪</b>
              <small>کاهش نرخ رخدادها پس از استقرار پرمیت الکترونیکی</small>
            </div>
            <div className="chart-total">
              <small>کل سوابق فعال سامانه</small>
              <b>
                {toFaDigits(stats.totalActiveRecords)} <span>رکورد</span>
              </b>
            </div>
          </div>
        </section>

        <section className="panel actions-panel">
          <div className="panel-heading">
            <div>
              <h3>هشدارهای سررسید و اقدامات فوری</h3>
              <p>کنترل خودکار شارژ کپسول‌ها، پرمیت‌ها و مهلت رفع نواقص</p>
            </div>
            <span className="record-code-chip">
              {toFaDigits(stats.alerts.length)} هشدار
            </span>
          </div>
          <div className="action-list">
            {stats.alerts.length ? (
              stats.alerts.slice(0, 4).map((al) => (
                <div
                  key={al.id}
                  className="action-item"
                  style={{ cursor: "pointer" }}
                  onClick={() => onNavigate(al.module)}
                >
                  <div className={`action-icon ${al.tone}`}>
                    <TriangleAlert size={16} />
                  </div>
                  <div className="action-main">
                    <b>{al.title}</b>
                    <small>{al.subtitle}</small>
                  </div>
                  <span className={`deadline ${al.urgent ? "urgent" : ""}`}>
                    {al.urgent && <i />}
                    {al.badge}
                  </span>
                </div>
              ))
            ) : (
              <div className="empty">هیچ هشدار سررسید فوری وجود ندارد.</div>
            )}
          </div>
          <button
            type="button"
            className="all-actions"
            onClick={() => onNavigate("اقدامات اصلاحی")}
          >
            مدیریت کلیه اقدامات اصلاحی <ArrowUpLeft size={15} />
          </button>
        </section>
      </div>

      <div className="section-heading incidents-title">
        <div>
          <h2>آخرین حوادث، شبه‌حوادث و شرایط ناایمن</h2>
          <p>امکان ارجاع مستقیم هر رخداد به اقدام اصلاحی (CAPA)</p>
        </div>
        <div className="table-tools">
          <label className="table-filter">
            <Filter size={15} aria-hidden="true" />
            <select
              aria-label="فیلتر رخدادها"
              value={incidentFilter}
              onChange={(e) => setIncidentFilter(e.target.value)}
            >
              <option>همه وضعیت‌ها</option>
              <option>در حال بررسی</option>
              <option>اقدام اصلاحی</option>
              <option>بسته شده</option>
            </select>
          </label>
          <button
            type="button"
            className="text-button"
            onClick={() => onNavigate("حوادث و رخدادها")}
          >
            ورود به بخش حوادث <ArrowUpLeft size={15} />
          </button>
        </div>
      </div>

      <div className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>شناسه</th>
                <th>طبقه‌بندی</th>
                <th>عنوان و محل وقوع</th>
                <th>زمان ثبت</th>
                <th>وضعیت</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleIncidents.slice(0, 5).map((r) => {
                const tone =
                  r.status === "بسته شده"
                    ? "green"
                    : r.status === "اقدام اصلاحی"
                      ? "blue"
                      : "orange";
                return (
                  <tr key={r.id}>
                    <td>
                      <span className="id-text">{r.code}</span>
                    </td>
                    <td>
                      <span className={`type-dot ${tone}-dot`} />
                      {r.kind}
                    </td>
                    <td>
                      <b className="incident-name">{r.title}</b>
                      <small className="location">{r.location}</small>
                    </td>
                    <td className="date-cell">
                      <Clock3 size={14} />
                      {r.date}
                    </td>
                    <td>
                      <span className={`status ${tone}`}>{r.status}</span>
                    </td>
                    <td>
                      <button
                        className="dots row-dots"
                        type="button"
                        aria-label={`باز کردن ${r.code}`}
                        onClick={() => onNavigate("حوادث و رخدادها")}
                      >
                        <ArrowUpLeft size={17} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visibleIncidents.length === 0 && (
            <div className="empty">موردی با این فیلتر یافت نشد.</div>
          )}
        </div>
      </div>

      <div className="bottom-grid">
        <div className="panel projects-panel">
          <div className="panel-heading">
            <div>
              <h3>امتیاز ایمنی سایت‌ها و پیمانکاران</h3>
              <p>بر اساس بازرسی‌های روزانه، پرمیت‌ها و پرونده طب کار</p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate("پرسنل و پیمانکاران")}
            >
              مدیریت پیمانکاران
            </button>
          </div>
          <div className="project-row">
            <div className="project-avatar green-bg">
              <Building2 size={17} />
            </div>
            <div className="project-detail">
              <b>پروژه برج مسکونی آریا</b>
              <small>تهران · ۲۴۸ نفر پرسنل و پیمانکار</small>
            </div>
            <div className="score">
              <span>۹۲</span>
              <small>امتیاز</small>
            </div>
            <div className="progress-line">
              <i style={{ width: "92%" }} />
            </div>
            <span className="project-state good">عالی</span>
          </div>
          <div className="project-row">
            <div className="project-avatar blue-bg">
              <BriefcaseBusiness size={17} />
            </div>
            <div className="project-detail">
              <b>کارخانه تولید نیکان</b>
              <small>قزوین · ۱۸۶ نفر شاغل</small>
            </div>
            <div className="score">
              <span>۸۷</span>
              <small>امتیاز</small>
            </div>
            <div className="progress-line">
              <i style={{ width: "87%" }} />
            </div>
            <span className="project-state good">مطلوب</span>
          </div>
          <div className="project-row">
            <div className="project-avatar orange-bg">
              <Leaf size={17} />
            </div>
            <div className="project-detail">
              <b>پروژه سیویل پارس جنوبی</b>
              <small>عسلویه · ۳۱۲ نفر پیمانکار</small>
            </div>
            <div className="score">
              <span>۷۴</span>
              <small>امتیاز</small>
            </div>
            <div className="progress-line warning">
              <i style={{ width: "74%" }} />
            </div>
            <span className="project-state watch">نیازمند پیگیری</span>
          </div>
        </div>

        <div className="panel compliance-panel">
          <div className="panel-heading">
            <div>
              <h3>انطباق استانداردهای HSE</h3>
              <p>ایمنی، بهداشت شغلی و محیط زیست</p>
            </div>
            <button
              type="button"
              className="dots"
              onClick={() => onNavigate("مستندات و آرشیو")}
            >
              <MoreHorizontal size={20} />
            </button>
          </div>
          <div className="compliance-content">
            <div className="donut">
              <div>
                <b>{toFaDigits(stats.avgInspectionCompliance)}٪</b>
                <small>میانگین</small>
              </div>
            </div>
            <div className="standard-list">
              <div>
                <span>
                  <i className="std-dot" />
                  ISO 45001
                </span>
                <b>۹۲٪</b>
              </div>
              <div>
                <span>
                  <i className="std-dot two" />
                  ISO 14001
                </span>
                <b>۸۶٪</b>
              </div>
              <div>
                <span>
                  <i className="std-dot three" />
                  مبحث ۱۲ مقررات
                </span>
                <b>۸۴٪</b>
              </div>
            </div>
          </div>
          <div className="compliance-note">
            <CheckCircle2 size={15} /> پوشش کامل الزامات ۲۰گانه سامانه HSE
          </div>
        </div>
      </div>

      <footer>
        <span>
          ©{" "}
          {new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(
            new Date(),
          )}{" "}
          کارن سافت · تمامی حقوق محفوظ است
        </span>
        <span>
          سامانه جامع مدیریت ایمنی، بهداشت و محیط زیست <i /> طراحی و توسعه با{" "}
          <b>کارن سافت</b> <span className="footer-url">karen-soft.ir</span>
        </span>
      </footer>
    </div>
  );
}
