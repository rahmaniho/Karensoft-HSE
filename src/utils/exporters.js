import {
  getCompanyProfile,
  formatFaDate,
  toFaDigits,
} from "./storage";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function downloadBlob(contents, filename, mimeType) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportBrandedExcel({
  filenamePrefix = "karen-hse",
  reportTitle,
  docCode = "HSE-REP-01",
  columns,
  rows,
  summaryItems = [],
}) {
  const company = getCompanyProfile();
  const issueDate = formatFaDate(new Date(), {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const summaryHtml = summaryItems.length
    ? `<tr><td colspan="${columns.length}" style="background:#f3faf7;padding:8px 12px;border:1px solid #cbd5e1;font-weight:bold;color:#146c59;">
        ${summaryItems
          .map(
            (s) =>
              `${escapeHtml(s.label)}: ${escapeHtml(toFaDigits(s.value))}`,
          )
          .join("   |   ")}
      </td></tr>`
    : "";

  const html = `\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="fa">
<head>
  <meta charset="UTF-8" />
  <!--[if gte mso 9]>
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>${escapeHtml(reportTitle.slice(0, 28))}</x:Name>
          <x:WorksheetOptions>
            <x:DisplayRightToLeft/>
          </x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body, table, td, th { font-family: Tahoma, Vazirmatn, Arial, sans-serif; font-size: 10pt; direction: rtl; }
    th { background: #16866f; color: #ffffff; font-weight: bold; border: 1px solid #0f5f4e; padding: 8px; text-align: right; }
    td { border: 1px solid #d4ded9; padding: 7px 8px; text-align: right; vertical-align: middle; }
    .meta-head { background: #eaf6f1; border: 1px solid #b7dfd0; padding: 10px; }
  </style>
</head>
<body>
  <table>
    <tr>
      <td colspan="${columns.length}" class="meta-head" style="font-size:13pt;font-weight:bold;color:#115e4e;">
        ${escapeHtml(company.companyName)} — ${escapeHtml(reportTitle)}
      </td>
    </tr>
    <tr>
      <td colspan="${columns.length}" style="background:#f8fbf9;color:#334155;">
        پروژه / سایت: <b>${escapeHtml(company.projectName)}</b> &nbsp;|&nbsp;
        کد مدرک: <b>${escapeHtml(docCode)}</b> &nbsp;|&nbsp;
        مسئول HSE: <b>${escapeHtml(company.hseManager)}</b> &nbsp;|&nbsp;
        تلفن: <b>${escapeHtml(company.phone)}</b> &nbsp;|&nbsp;
        تاریخ استخراج: <b>${escapeHtml(issueDate)}</b>
      </td>
    </tr>
    ${summaryHtml}
    <tr>
      ${columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join("")}
    </tr>
    ${rows
      .map(
        (row, idx) => `<tr style="background:${idx % 2 === 1 ? "#f9fbfa" : "#ffffff"};">
          ${columns
            .map((c) => `<td>${escapeHtml(c.render ? c.render(row, idx) : row[c.key] ?? "—")}</td>`)
            .join("")}
        </tr>`,
      )
      .join("")}
    <tr>
      <td colspan="${columns.length}" style="background:#f1f5f4;color:#64748b;font-size:9pt;">
        تهیه‌شده توسط سامانه یکپارچه مدیریت ایمنی، بهداشت و محیط زیست کارن سافت · آدرس شرکت: ${escapeHtml(company.address)}
      </td>
    </tr>
  </table>
</body>
</html>`;

  downloadBlob(
    html,
    `${filenamePrefix}-${Date.now()}.xls`,
    "application/vnd.ms-excel;charset=utf-8",
  );
}

export function exportCsvFile({ filenamePrefix = "karen-hse", columns, rows }) {
  const escapeCsv = (val) => `"${String(val ?? "").replaceAll('"', '""')}"`;
  const lines = [
    columns.map((c) => c.label),
    ...rows.map((r, idx) =>
      columns.map((c) => (c.render ? c.render(r, idx) : r[c.key] ?? "")),
    ),
  ].map((line) => line.map(escapeCsv).join(","));

  downloadBlob(
    `\ufeff${lines.join("\r\n")}`,
    `${filenamePrefix}-${Date.now()}.csv`,
    "text/csv;charset=utf-8",
  );
}

function renderOfficialPrintShell({
  docTitle,
  docSubtitle,
  docCode = "HSE-DOC-01",
  bodyHtml,
  signatures = [
    "تهیه‌کننده / کارشناس HSE",
    "تأییدکننده / مدیر HSE",
    "تصویب‌کننده / مدیر پروژه",
  ],
}) {
  const company = getCompanyProfile();
  const issueDate = formatFaDate(new Date(), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(docTitle)} | ${escapeHtml(company.companyName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    @page { size: A4 portrait; margin: 12mm; }
    body {
      margin: 0;
      padding: 20px;
      font-family: "Vazirmatn", Tahoma, Arial, sans-serif;
      color: #1e293b;
      background: #eef3f0;
      direction: rtl;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      max-width: 960px;
      margin: 0 auto 14px;
      background: #17342c;
      color: #fff;
      padding: 10px 16px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
    }
    .toolbar-actions { display: flex; gap: 8px; }
    .toolbar button {
      font-family: inherit;
      border: 0;
      border-radius: 8px;
      padding: 8px 14px;
      cursor: pointer;
      font-weight: 600;
      font-size: 12px;
    }
    .btn-print { background: #1ca386; color: #fff; }
    .btn-close { background: rgba(255,255,255,0.14); color: #fff; }
    .sheet {
      max-width: 960px;
      margin: 0 auto;
      background: #fff;
      border: 1px solid #d5e0db;
      border-radius: 12px;
      padding: 22px 24px;
      box-shadow: 0 14px 40px rgba(15, 42, 34, 0.08);
    }
    .iso-header {
      display: grid;
      grid-template-columns: 1.25fr 1.6fr 1fr;
      border: 1.5px solid #16866f;
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 16px;
    }
    .iso-cell { padding: 12px 14px; display: flex; flex-direction: column; justify-content: center; }
    .iso-brand {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      border-left: 1px solid #cbe3db;
      background: #f6fbf9;
    }
    .iso-brand img {
      width: 54px;
      height: 54px;
      object-fit: contain;
      border-radius: 10px;
      background: #fff;
      border: 1px solid #dcebe5;
      padding: 3px;
    }
    .iso-brand b { display: block; font-size: 13px; color: #114b3e; }
    .iso-brand small { display: block; font-size: 10.5px; color: #52665f; margin-top: 3px; }
    .iso-center { text-align: center; border-left: 1px solid #cbe3db; }
    .iso-center h1 { margin: 0; font-size: 16px; color: #134e40; }
    .iso-center p { margin: 4px 0 0; font-size: 11px; color: #5f726b; }
    .iso-meta { font-size: 10.5px; gap: 4px; background: #fbfdfc; }
    .iso-meta div { display: flex; justify-content: space-between; gap: 6px; }
    .iso-meta span { color: #64748b; }
    .iso-meta strong { color: #0f172a; direction: ltr; }
    .summary-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .sum-box {
      border: 1px solid #dce8e2;
      background: #f8fbf9;
      border-radius: 9px;
      padding: 9px 12px;
    }
    .sum-box small { display: block; font-size: 10px; color: #64748b; }
    .sum-box b { display: block; font-size: 16px; color: #146c59; margin-top: 3px; }
    table.data-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
    table.data-table th {
      background: #16866f;
      color: #fff;
      padding: 8px 9px;
      text-align: right;
      font-weight: 600;
      border: 1px solid #13735f;
    }
    table.data-table td {
      padding: 7px 9px;
      border: 1px solid #dde6e1;
      vertical-align: top;
      line-height: 1.65;
    }
    table.data-table tr:nth-child(even) td { background: #fafcfb; }
    .field-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .field-item {
      border: 1px solid #dfe9e4;
      border-radius: 8px;
      padding: 9px 12px;
      background: #fcfefd;
    }
    .field-item.wide { grid-column: 1 / -1; }
    .field-item small { display: block; font-size: 10px; color: #64748b; margin-bottom: 3px; }
    .field-item b, .field-item p { margin: 0; font-size: 12px; color: #1e293b; line-height: 1.75; }
    .checklist-box {
      border: 1px solid #cce3da;
      background: #f4faf7;
      border-radius: 9px;
      padding: 11px 14px;
      margin-bottom: 14px;
      font-size: 11.5px;
    }
    .checklist-box h3 { margin: 0 0 8px; font-size: 12.5px; color: #146c59; }
    .checklist-box ul { margin: 0; padding-right: 18px; line-height: 1.9; }
    .photos-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin: 12px 0;
    }
    .photos-grid figure {
      margin: 0;
      border: 1px solid #dde6e1;
      border-radius: 8px;
      padding: 7px;
      text-align: center;
    }
    .photos-grid img { max-width: 100%; max-height: 190px; border-radius: 6px; object-fit: contain; }
    .photos-grid figcaption { font-size: 10px; color: #64748b; margin-top: 4px; }
    .signatures {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 22px;
      page-break-inside: avoid;
    }
    .sig-box {
      border: 1px dashed #b5c7bf;
      border-radius: 9px;
      padding: 10px 12px 36px;
      font-size: 11px;
      background: #fbfdfc;
    }
    .sig-box b { display: block; color: #1e293b; margin-bottom: 4px; }
    .sig-box small { color: #64748b; font-size: 10px; }
    .doc-foot {
      margin-top: 14px;
      padding-top: 9px;
      border-top: 1px solid #e2ebe6;
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: #64748b;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; border: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>پیش‌نمایش رسمی با لوگو و مشخصات سازمان — از گزینه «Save as PDF» در پنجره چاپ برای ذخیره فایل PDF استفاده کنید.</span>
    <div class="toolbar-actions">
      <button class="btn-print" onclick="window.print()">چاپ / ذخیره PDF</button>
      <button class="btn-close" onclick="window.close()">بستن</button>
    </div>
  </div>
  <div class="sheet">
    <div class="iso-header">
      <div class="iso-cell iso-brand">
        <img src="${company.logoDataUrl}" alt="لوگوی شرکت" />
        <div>
          <b>${escapeHtml(company.companyName)}</b>
          <small>${escapeHtml(company.projectName)}</small>
          <small>تلفن: ${escapeHtml(company.phone)}</small>
        </div>
      </div>
      <div class="iso-cell iso-center">
        <h1>${escapeHtml(docTitle)}</h1>
        <p>${escapeHtml(docSubtitle || "سیستم مدیریت یکپارچه ایمنی، بهداشت شغلی و محیط زیست (HSE-MS)")}</p>
      </div>
      <div class="iso-cell iso-meta">
        <div><span>شماره سند:</span><strong>${escapeHtml(docCode)}</strong></div>
        <div><span>کد سازمان:</span><strong>${escapeHtml(company.registrationCode)}</strong></div>
        <div><span>تاریخ صدور:</span><b>${escapeHtml(issueDate)}</b></div>
        <div><span>مسئول HSE:</span><b>${escapeHtml(company.hseManager)}</b></div>
      </div>
    </div>
    ${bodyHtml}
    <div class="signatures">
      ${signatures
        .map(
          (title, idx) => `<div class="sig-box">
            <b>${escapeHtml(title)}</b>
            <small>${
              idx === 1
                ? escapeHtml(company.hseManager)
                : idx === 2
                  ? escapeHtml(company.projectDirector)
                  : "نام، تاریخ، مهر و امضا"
            }</small>
          </div>`,
        )
        .join("")}
    </div>
    <div class="doc-foot">
      <span>نشانی: ${escapeHtml(company.address)}</span>
      <span>تولیدشده توسط سامانه کارن HSE · karen-soft.ir</span>
    </div>
  </div>
</body>
</html>`;
}

function openPrintDocument(html, fallbackName) {
  const popup = window.open("", "_blank");
  if (popup && popup.document) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    window.setTimeout(() => {
      try {
        popup.print();
      } catch {
        // User can press the print button inside the preview toolbar.
      }
    }, 350);
    return true;
  }
  downloadBlob(html, `${fallbackName}.html`, "text/html;charset=utf-8");
  return false;
}

export function exportBrandedPdfList({
  docTitle,
  docSubtitle,
  docCode,
  summaryItems = [],
  columns,
  rows,
  narrativeNote = "",
}) {
  const summaryHtml = summaryItems.length
    ? `<div class="summary-row">
        ${summaryItems
          .map(
            (s) => `<div class="sum-box"><small>${escapeHtml(s.label)}</small><b>${escapeHtml(toFaDigits(s.value))}</b></div>`,
          )
          .join("")}
      </div>`
    : "";

  const narrativeHtml = narrativeNote
    ? `<div class="checklist-box"><h3>خلاصه مدیریتی و تحلیل دوره</h3><p style="margin:0;line-height:1.85;">${escapeHtml(narrativeNote)}</p></div>`
    : "";

  const tableHtml = `<table class="data-table">
    <thead>
      <tr>${columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join("")}</tr>
    </thead>
    <tbody>
      ${
        rows.length
          ? rows
              .map(
                (row, idx) =>
                  `<tr>${columns
                    .map(
                      (c) =>
                        `<td>${escapeHtml(c.render ? c.render(row, idx) : row[c.key] ?? "—")}</td>`,
                    )
                    .join("")}</tr>`,
              )
              .join("")
          : `<tr><td colspan="${columns.length}" style="text-align:center;padding:18px;">رکوردی در این بازه ثبت نشده است.</td></tr>`
      }
    </tbody>
  </table>`;

  const html = renderOfficialPrintShell({
    docTitle,
    docSubtitle,
    docCode,
    bodyHtml: summaryHtml + narrativeHtml + tableHtml,
  });

  return openPrintDocument(html, `karen-hse-report-${Date.now()}`);
}

export function exportSingleRecordOfficialPdf({ moduleName, config, record }) {
  const extraPairs = (config?.extraFields || [])
    .map((f) => ({
      label: f.label,
      value: record[f.name],
    }))
    .filter((item) => item.value !== undefined && String(item.value).trim() !== "");

  const riskScore =
    moduleName === "ارزیابی ریسک" && record.severity && record.likelihood
      ? Number(record.severity) * Number(record.likelihood)
      : null;

  const checklistHtml =
    Array.isArray(record.checklist) && record.checklist.length
      ? `<div class="checklist-box">
          <h3>چک‌لیست کنترل‌های ایمنی تأییدشده پیش از شروع کار</h3>
          <ul>
            ${record.checklist.map((item) => `<li>✓ ${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>`
      : "";

  const imageAttachments = (record.attachments || []).filter(
    (a) => a.dataUrl && (a.isImage || String(a.type || "").startsWith("image/")),
  );

  const photosHtml = imageAttachments.length
    ? `<div class="photos-grid">
        ${imageAttachments
          .map(
            (img) => `<figure>
              <img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" />
              <figcaption>${escapeHtml(img.name)} (${escapeHtml(img.sizeLabel || "")})</figcaption>
            </figure>`,
          )
          .join("")}
      </div>`
    : "";

  const bodyHtml = `
    <div class="field-grid">
      <div class="field-item"><small>کد رهگیری رکورد</small><b>${escapeHtml(record.code || "—")}</b></div>
      <div class="field-item"><small>${escapeHtml(config?.categoryLabel || "دسته‌بندی")}</small><b>${escapeHtml(record.kind || "—")}</b></div>
      <div class="field-item wide"><small>${escapeHtml(config?.fields?.title || "عنوان")}</small><b>${escapeHtml(record.title)}</b></div>
      <div class="field-item"><small>${escapeHtml(config?.fields?.location || "محل / پروژه")}</small><b>${escapeHtml(record.location || "—")}</b></div>
      <div class="field-item"><small>${escapeHtml(config?.fields?.owner || "مسئول / مجری")}</small><b>${escapeHtml(record.owner || "—")}</b></div>
      <div class="field-item"><small>وضعیت فعلی گردش‌کار</small><b>${escapeHtml(record.status || "—")}</b></div>
      <div class="field-item"><small>سطح اولویت / تاریخ سررسید</small><b>${escapeHtml(record.priority || "متوسط")} ${record.dueDate ? ` · سررسید: ${escapeHtml(record.dueDate)}` : ""}</b></div>
      ${
        riskScore !== null
          ? `<div class="field-item wide"><small>ارزیابی کمی ریسک (ماتریس ۵×۵)</small><b>شدت (${toFaDigits(record.severity)}) × احتمال (${toFaDigits(record.likelihood)}) = عدد ریسک اولیه ${toFaDigits(riskScore)} از ۲۵</b></div>`
          : ""
      }
      ${extraPairs
        .map(
          (pair) =>
            `<div class="field-item"><small>${escapeHtml(pair.label)}</small><b>${escapeHtml(pair.value)}</b></div>`,
        )
        .join("")}
      <div class="field-item wide">
        <small>شرح تکمیلی، مشاهدات و الزامات ایمنی</small>
        <p>${escapeHtml(record.description || "بدون توضیحات تکمیلی.")}</p>
      </div>
    </div>
    ${checklistHtml}
    ${photosHtml}
  `;

  const signatures =
    moduleName === "مجوزهای انجام کار"
      ? [
          "درخواست‌کننده / سرپرست پیمانکار",
          "بازرس و صادرکننده مجوز (مسئول HSE)",
          "سرپرست کارگاه / تحویل‌گیرنده پایان کار",
        ]
      : [
          "ثبت‌کننده / کارشناس مربوطه",
          "بررسی و تأیید (مسئول HSE)",
          "مدیریت سایت / پروژه",
        ];

  const html = renderOfficialPrintShell({
    docTitle: `فرم رسمی ${config?.singular || moduleName}`,
    docSubtitle: `بخش: ${moduleName} · شماره ثبت: ${record.code || "—"}`,
    docCode: config?.docCode || "HSE-FR-01",
    bodyHtml,
    signatures,
  });

  return openPrintDocument(html, `${record.code || "hse-form"}`);
}
