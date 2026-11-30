import {
  MODULE_CONFIGS,
  DEFAULT_ROLE_PERMISSIONS,
} from "../data/modulesConfig";
import {
  createInitialSeedRecords,
  DEFAULT_COMPANY_PROFILE,
  INITIAL_DOCUMENTS,
} from "../data/seedData";

export const SEED_FLAG_KEY = "karen-hse-demo-seeded-v2";
export const COMPANY_PROFILE_KEY = "karen-hse-company-profile-v1";
export const ROLE_PERMS_KEY = "karen-hse-role-permissions-v1";
export const ACTIVE_ROLE_KEY = "karen-hse-active-role-v1";
export const DOCS_LIB_KEY = "karen-hse-documents-library-v1";
export const REPORTS_SAVED_KEY = "karen-hse-periodic-reports-v1";
export const BACKUP_POLICY_KEY = "karen-hse-backup-policy-v1";

export const recordsKey = (moduleName) => `karen-hse-records-v1-${moduleName}`;

export function makeId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );
}

export function toFaDigits(value) {
  return String(value ?? "").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function normalizeSearch(value) {
  return String(value ?? "")
    .toLocaleLowerCase("fa-IR")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (digit) => "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(digit)])
    .replace(/[٠-٩]/g, (digit) => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(digit)])
    .replace(/\s+/g, " ")
    .trim();
}

export function formatFaDate(
  date,
  options = { day: "numeric", month: "long", year: "numeric" },
) {
  const safeDate =
    date instanceof Date && Number.isFinite(date.getTime())
      ? date
      : new Date();
  return new Intl.DateTimeFormat("fa-IR", options).format(safeDate);
}

export function formatShortFaDate(isoOrDate) {
  if (!isoOrDate) return "—";
  const parsed = new Date(isoOrDate);
  if (!Number.isFinite(parsed.getTime())) return String(isoOrDate);
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

export function daysUntil(dateString) {
  if (!dateString) return null;
  const target = new Date(`${dateString}T00:00:00`);
  if (!Number.isFinite(target.getTime())) return null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - todayStart.getTime()) / 86400000);
}

export function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function ensureDemoSeeded() {
  try {
    if (window.localStorage.getItem(SEED_FLAG_KEY) === "true") return;
    const seedMap = createInitialSeedRecords();
    Object.entries(seedMap).forEach(([moduleName, seedRows]) => {
      const key = recordsKey(moduleName);
      const existing = readJson(key, []);
      if (!Array.isArray(existing) || existing.length === 0) {
        writeJson(key, seedRows);
      }
    });
    if (!window.localStorage.getItem(DOCS_LIB_KEY)) {
      writeJson(DOCS_LIB_KEY, INITIAL_DOCUMENTS);
    }
    if (!window.localStorage.getItem(COMPANY_PROFILE_KEY)) {
      writeJson(COMPANY_PROFILE_KEY, DEFAULT_COMPANY_PROFILE);
    }
    if (!window.localStorage.getItem(ROLE_PERMS_KEY)) {
      writeJson(ROLE_PERMS_KEY, DEFAULT_ROLE_PERMISSIONS);
    }
    if (!window.localStorage.getItem(BACKUP_POLICY_KEY)) {
      writeJson(BACKUP_POLICY_KEY, {
        frequency: "هفتگی",
        autoReminder: true,
        retentionCount: 12,
        lastBackupAt: null,
        history: [],
      });
    }
    window.localStorage.setItem(SEED_FLAG_KEY, "true");
  } catch {
    // Ignore storage restriction errors in private mode.
  }
}

export function resetDemoData() {
  const seedMap = createInitialSeedRecords();
  Object.entries(seedMap).forEach(([moduleName, seedRows]) => {
    writeJson(recordsKey(moduleName), seedRows);
  });
  writeJson(DOCS_LIB_KEY, INITIAL_DOCUMENTS);
  window.localStorage.setItem(SEED_FLAG_KEY, "true");
  notifyDataChanged();
}

export function notifyDataChanged() {
  window.dispatchEvent(new Event("karen-hse:data-updated"));
  window.dispatchEvent(new Event("karen-hse:incidents-updated"));
}

export function readModuleRecords(moduleName, { includeArchived = false } = {}) {
  const rows = readJson(recordsKey(moduleName), []);
  const valid = Array.isArray(rows)
    ? rows.filter((r) => r && typeof r.title === "string")
    : [];
  return includeArchived ? valid : valid.filter((r) => !r.archived);
}

export function writeModuleRecords(moduleName, rows) {
  const ok = writeJson(recordsKey(moduleName), rows);
  if (ok) notifyDataChanged();
  return ok;
}

export function readAllModulesRecords({ includeArchived = true } = {}) {
  const result = {};
  Object.keys(MODULE_CONFIGS).forEach((moduleName) => {
    result[moduleName] = readModuleRecords(moduleName, { includeArchived });
  });
  return result;
}

export function createLinkedCapaFromSource({
  sourceCode,
  sourceModule,
  title,
  location,
  owner,
}) {
  const capaModule = "اقدامات اصلاحی";
  const allCapa = readModuleRecords(capaModule, { includeArchived: true });
  const code = `CAPA-${String(allCapa.length + 81).padStart(3, "0")}`;
  const due = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  const now = new Date();
  const newCapa = {
    id: makeId(),
    code,
    kind:
      sourceModule === "حوادث و رخدادها"
        ? "ناشی از حادثه / شبه‌حادثه"
        : "ناشی از بازرسی دوره‌ای",
    title: `رفع عدم انطباق مرتبط با ${sourceCode}: ${title}`.slice(0, 140),
    location: location || "سایت پروژه",
    owner: owner || "سرپرست واحد مربوطه",
    priority: "بالا",
    status: "جدید",
    dueDate: due,
    sourceRef: sourceCode,
    progressPct: "0",
    verifier: getCompanyProfile().hseManager,
    description: `اقدام اصلاحی ایجادشده به صورت خودکار از بخش «${sourceModule}» به شماره مرجع ${sourceCode}.`,
    date: formatFaDate(now),
    created: now.toISOString(),
    updated: now.toISOString(),
    attachments: [],
    archived: false,
  };
  const ok = writeModuleRecords(capaModule, [newCapa, ...allCapa]);
  return ok ? newCapa : null;
}

export function getCompanyProfile() {
  const stored = readJson(COMPANY_PROFILE_KEY, null);
  return { ...DEFAULT_COMPANY_PROFILE, ...(stored || {}) };
}

export function saveCompanyProfile(profile) {
  const ok = writeJson(COMPANY_PROFILE_KEY, profile);
  if (ok) notifyDataChanged();
  return ok;
}

export function getRolePermissions() {
  const stored = readJson(ROLE_PERMS_KEY, null);
  if (!stored || typeof stored !== "object") return DEFAULT_ROLE_PERMISSIONS;
  const merged = {};
  Object.keys(DEFAULT_ROLE_PERMISSIONS).forEach((roleId) => {
    merged[roleId] = {
      ...DEFAULT_ROLE_PERMISSIONS[roleId],
      ...(stored[roleId] || {}),
    };
  });
  return merged;
}

export function saveRolePermissions(perms) {
  const ok = writeJson(ROLE_PERMS_KEY, perms);
  if (ok) notifyDataChanged();
  return ok;
}

export function getActiveRoleId() {
  try {
    return window.localStorage.getItem(ACTIVE_ROLE_KEY) || "hse_manager";
  } catch {
    return "hse_manager";
  }
}

export function setActiveRoleId(roleId) {
  try {
    window.localStorage.setItem(ACTIVE_ROLE_KEY, roleId);
    notifyDataChanged();
  } catch {
    // Ignore
  }
}

export function getDocumentsLibrary() {
  const docs = readJson(DOCS_LIB_KEY, INITIAL_DOCUMENTS);
  return Array.isArray(docs) ? docs : INITIAL_DOCUMENTS;
}

export function saveDocumentsLibrary(docs) {
  const ok = writeJson(DOCS_LIB_KEY, docs);
  if (ok) notifyDataChanged();
  return ok;
}

export function getBackupPolicy() {
  const fallback = {
    frequency: "هفتگی",
    autoReminder: true,
    retentionCount: 12,
    lastBackupAt: null,
    history: [],
  };
  return { ...fallback, ...(readJson(BACKUP_POLICY_KEY, fallback) || {}) };
}

export function saveBackupPolicy(policy) {
  const ok = writeJson(BACKUP_POLICY_KEY, policy);
  if (ok) notifyDataChanged();
  return ok;
}

export function recordBackupHistoryEntry(label, recordCount) {
  const policy = getBackupPolicy();
  const nowIso = new Date().toISOString();
  const entry = {
    id: makeId(),
    timestamp: nowIso,
    faDate: formatFaDate(new Date(), {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    label,
    recordCount,
  };
  const next = {
    ...policy,
    lastBackupAt: nowIso,
    history: [entry, ...(policy.history || [])].slice(0, 15),
  };
  saveBackupPolicy(next);
  return next;
}

export function buildFullSystemBackup() {
  const modules = readAllModulesRecords({ includeArchived: true });
  const totalRecords = Object.values(modules).reduce(
    (sum, list) => sum + list.length,
    0,
  );
  return {
    product: "Karensoft HSE Integrated Suite",
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    companyProfile: getCompanyProfile(),
    rolePermissions: getRolePermissions(),
    documentsLibrary: getDocumentsLibrary(),
    periodicReports: readJson(REPORTS_SAVED_KEY, []),
    modules,
    totalRecords,
  };
}

export function restoreFullSystemBackup(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("ساختار فایل پشتیبان معتبر نیست.");
  }
  if (payload.modules && typeof payload.modules === "object") {
    Object.entries(payload.modules).forEach(([moduleName, list]) => {
      if (MODULE_CONFIGS[moduleName] && Array.isArray(list)) {
        writeJson(recordsKey(moduleName), list.slice(0, 5000));
      }
    });
  }
  if (payload.companyProfile && typeof payload.companyProfile === "object") {
    writeJson(COMPANY_PROFILE_KEY, {
      ...DEFAULT_COMPANY_PROFILE,
      ...payload.companyProfile,
    });
  }
  if (payload.rolePermissions && typeof payload.rolePermissions === "object") {
    writeJson(ROLE_PERMS_KEY, payload.rolePermissions);
  }
  if (Array.isArray(payload.documentsLibrary)) {
    writeJson(DOCS_LIB_KEY, payload.documentsLibrary.slice(0, 1000));
  }
  if (Array.isArray(payload.periodicReports)) {
    writeJson(REPORTS_SAVED_KEY, payload.periodicReports.slice(0, 500));
  }
  notifyDataChanged();
}

export function readAttachmentFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("فایلی انتخاب نشده است"));
      return;
    }
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024
        ? `${toFaDigits((sizeKb / 1024).toFixed(1))} مگابایت`
        : `${toFaDigits(sizeKb)} کیلوبایت`;

    if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 720;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.76);
          resolve({
            id: makeId(),
            name: file.name,
            type: "image/jpeg",
            isImage: true,
            sizeLabel,
            dataUrl,
          });
        };
        img.onerror = () => reject(new Error("بارگذاری تصویر ناموفق بود"));
        img.src = String(reader.result);
      };
      reader.onerror = () => reject(new Error("خواندن تصویر ناموفق بود"));
      reader.readAsDataURL(file);
      return;
    }

    if (file.size <= 350 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          id: makeId(),
          name: file.name,
          type: file.type || "application/octet-stream",
          isImage: file.type.startsWith("image/"),
          sizeLabel,
          dataUrl: String(reader.result),
        });
      };
      reader.onerror = () => reject(new Error("خواندن فایل ناموفق بود"));
      reader.readAsDataURL(file);
    } else {
      resolve({
        id: makeId(),
        name: file.name,
        type: file.type || "application/octet-stream",
        isImage: false,
        sizeLabel,
        dataUrl: "",
      });
    }
  });
}

export function computeSystemStats() {
  const all = readAllModulesRecords({ includeArchived: false });
  const archivedAll = readAllModulesRecords({ includeArchived: true });

  const permits = all["مجوزهای انجام کار"] || [];
  const incidents = all["حوادث و رخدادها"] || [];
  const inspections = all["بازرسی‌ها"] || [];
  const capas = all["اقدامات اصلاحی"] || [];
  const risks = all["ارزیابی ریسک"] || [];
  const fire = all["اطفای حریق"] || [];
  const ppe = all["تجهیزات حفاظت فردی"] || [];
  const trainings = all["کارکنان و آموزش"] || [];
  const health = all["بهداشت حرفه‌ای"] || [];
  const chemicals = all["مواد شیمیایی"] || [];
  const env = all["محیط زیست"] || [];
  const emergency = all["شرایط اضطراری"] || [];
  const hr = all["پرسنل و پیمانکاران"] || [];

  const permitsActive = permits.filter(
    (p) => p.status === "صادر شده (فعال)" || p.status === "در انتظار تأیید HSE",
  ).length;
  const permitsPending = permits.filter(
    (p) => p.status === "در انتظار تأیید HSE",
  ).length;

  const incidentsOpen = incidents.filter((i) => i.status !== "بسته شده").length;
  const capaOpen = capas.filter((c) => c.status !== "بسته شده").length;
  const capaOverdue = capas.filter((c) => {
    if (c.status === "بسته شده") return false;
    const d = daysUntil(c.dueDate);
    return d !== null && d < 0;
  }).length;

  const fireExpired = fire.filter((f) => {
    const d = daysUntil(f.nextRechargeDate || f.dueDate);
    return (d !== null && d < 0) || f.status.includes("منقضی");
  });
  const fireSoon = fire.filter((f) => {
    const d = daysUntil(f.nextRechargeDate || f.dueDate);
    return d !== null && d >= 0 && d <= 30;
  });

  const trainingPersonHours = trainings.reduce((sum, t) => {
    const n = Number(t.attendeesCount || 0);
    const h = Number(t.durationHours || 0);
    return sum + (Number.isFinite(n * h) ? n * h : 0);
  }, 0);

  const avgInspectionCompliance = (() => {
    const scores = inspections
      .map((i) => Number(i.complianceScore))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!scores.length) return 88;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  })();

  const totalActiveRecords = Object.values(all).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const totalArchivedRecords = Object.values(archivedAll).reduce(
    (sum, arr) => sum + arr.filter((r) => r.archived).length,
    0,
  );

  const alerts = [];
  fireExpired.forEach((item) => {
    alerts.push({
      id: `alert-fire-${item.id}`,
      tone: "red",
      module: "اطفای حریق",
      title: `انقضای شارژ: ${item.title}`,
      subtitle: `${item.location || ""} · کد ${item.code}`,
      badge: "شارژ فوری",
      urgent: true,
    });
  });
  if (permitsPending > 0) {
    alerts.push({
      id: "alert-ptw-pending",
      tone: "amber",
      module: "مجوزهای انجام کار",
      title: `${toFaDigits(permitsPending)} مجوز کار پرخطر در انتظار تأیید HSE`,
      subtitle: "نیازمند بررسی چک‌لیست و گازسنجی پیش از شروع عملیات",
      badge: "امروز",
      urgent: true,
    });
  }
  if (capaOverdue > 0) {
    alerts.push({
      id: "alert-capa-overdue",
      tone: "red",
      module: "اقدامات اصلاحی",
      title: `${toFaDigits(capaOverdue)} اقدام اصلاحی از مهلت مقرر عبور کرده است`,
      subtitle: "پیگیری مسئول اجرا و صحه‌گذاری رفع نواقص",
      badge: "تأخیر مهلت",
      urgent: true,
    });
  }
  fireSoon.forEach((item) => {
    const d = daysUntil(item.nextRechargeDate || item.dueDate);
    alerts.push({
      id: `alert-firesoon-${item.id}`,
      tone: "blue",
      module: "اطفای حریق",
      title: `نزدیک به موعد سرویس: ${item.title}`,
      subtitle: item.location || "سایت",
      badge: `${toFaDigits(d)} روز مانده`,
      urgent: false,
    });
  });
  const trnRenew = trainings.filter((t) =>
    String(t.status || "").includes("بازآموزی"),
  );
  if (trnRenew.length > 0) {
    alerts.push({
      id: "alert-trn-renew",
      tone: "purple",
      module: "کارکنان و آموزش",
      title: `${toFaDigits(trnRenew.length)} دوره آموزشی نیازمند تمدید گواهی‌نامه`,
      subtitle: trnRenew[0].title,
      badge: "آموزش",
      urgent: false,
    });
  }

  return {
    all,
    permitsCount: permits.length,
    permitsActive,
    permitsPending,
    incidentsCount: incidents.length,
    incidentsOpen,
    inspectionsCount: inspections.length,
    capaCount: capas.length,
    capaOpen,
    capaOverdue,
    risksCount: risks.length,
    fireCount: fire.length,
    fireDue: fireExpired.length + fireSoon.length,
    fireExpiredCount: fireExpired.length,
    ppeCount: ppe.length,
    trainingsCount: trainings.length,
    trainingPersonHours,
    healthCount: health.length,
    chemicalsCount: chemicals.length,
    envCount: env.length,
    emergencyCount: emergency.length,
    hrCount: hr.length,
    avgInspectionCompliance,
    totalActiveRecords,
    totalArchivedRecords,
    alerts,
  };
}
