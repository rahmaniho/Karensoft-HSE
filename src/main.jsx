import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShieldCheck,
  TriangleAlert,
  ClipboardCheck,
  Activity,
  HardHat,
  Bell,
  Search,
  ChevronDown,
  ArrowUpLeft,
  MoreHorizontal,
  CheckCircle2,
  Menu,
  X,
  Smartphone,
  UserCheck,
} from "lucide-react";
import "./style.css";
import "./workspace.css";
import "./advanced.css";
import "./polish.css";
import "./enterprise.css";

import {
  NAV_GROUPS,
  MODULE_CONFIGS,
  ROLES_LIST,
} from "./data/modulesConfig";
import {
  ensureDemoSeeded,
  computeSystemStats,
  getCompanyProfile,
  getRolePermissions,
  getActiveRoleId,
  setActiveRoleId,
  readModuleRecords,
  writeModuleRecords,
  makeId,
  normalizeSearch,
  formatFaDate,
  toFaDigits,
} from "./utils/storage";

import DashboardView from "./components/DashboardView";
import ModuleWorkspace from "./components/ModuleWorkspace";
import ReportsView from "./components/ReportsView";
import DocumentsArchiveView from "./components/DocumentsArchiveView";
import RolesView from "./components/RolesView";
import SettingsBackupView from "./components/SettingsBackupView";

ensureDemoSeeded();

function App() {
  const [active, setActive] = useState("نمای کلی");
  const [stats, setStats] = useState(computeSystemStats);
  const [company, setCompany] = useState(getCompanyProfile);
  const [allPerms, setAllPerms] = useState(getRolePermissions);
  const [roleId, setRoleId] = useState(getActiveRoleId);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [quickType, setQuickType] = useState("");
  const [toast, setToast] = useState("");
  const [mobile, setMobile] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const searchRef = useRef(null);
  const toastTimerRef = useRef(null);
  const modalRef = useRef(null);

  const activeRole =
    ROLES_LIST.find((r) => r.id === roleId) || ROLES_LIST[0];
  const rolePerms = allPerms[activeRole.id] || allPerms.hse_manager;

  function notify(message) {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 3400);
  }

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {});
    }

    const refreshAll = () => {
      setStats(computeSystemStats());
      setCompany(getCompanyProfile());
      setAllPerms(getRolePermissions());
    };
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("storage", refreshAll);
    window.addEventListener("karen-hse:data-updated", refreshAll);
    window.addEventListener("karen-hse:incidents-updated", refreshAll);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("storage", refreshAll);
      window.removeEventListener("karen-hse:data-updated", refreshAll);
      window.removeEventListener("karen-hse:incidents-updated", refreshAll);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      notify("اپلیکیشن کارن HSE روی دستگاه شما نصب شد");
    };
    setIsInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        navigator.standalone === true,
    );
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMobileSearchOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
      if (event.key === "Escape") {
        setShowQuickModal(false);
        setQuickType("");
        setMobile(false);
        setMobileSearchOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function installApp() {
    if (!installPrompt) {
      notify(
        /iPad|iPhone|iPod/.test(navigator.userAgent)
          ? "در مرورگر Safari دکمه Share و سپس Add to Home Screen را انتخاب کنید."
          : "از منوی مرورگر گزینه «نصب اپلیکیشن» را انتخاب کنید.",
      );
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        setIsInstalled(true);
        notify("نصب اپلیکیشن آغاز شد");
      }
    } catch {
      notify("نصب برنامه از منوی مرورگر در دسترس است");
    } finally {
      setInstallPrompt(null);
    }
  }

  function handleRoleChange(nextRoleId) {
    setRoleId(nextRoleId);
    setActiveRoleId(nextRoleId);
    const found = ROLES_LIST.find((r) => r.id === nextRoleId);
    if (found) {
      notify(`سطح دسترسی فعال به «${found.title}» تغییر کرد`);
    }
  }

  function saveQuickRecord(event) {
    event.preventDefault();
    if (!rolePerms.createEdit) {
      notify(`نقش «${activeRole.title}» فقط مجوز مشاهده دارد.`);
      return;
    }
    const fd = new FormData(event.currentTarget);
    const title = String(fd.get("title") || "").trim();
    const site = String(fd.get("site") || "").trim();
    const description = String(fd.get("description") || "").trim();
    const subKind = String(fd.get("subKind") || "").trim();
    if (!title || !site) return;

    const targetModule =
      quickType === "مجوز کار (پرمیت)"
        ? "مجوزهای انجام کار"
        : quickType === "بازرسی دوره‌ای"
          ? "بازرسی‌ها"
          : quickType === "اقدام اصلاحی"
            ? "اقدامات اصلاحی"
            : "حوادث و رخدادها";

    const cfg = MODULE_CONFIGS[targetModule];
    const current = readModuleRecords(targetModule, { includeArchived: true });
    const code = `${cfg.codePrefix}-${String(current.length + 105).padStart(3, "0")}`;
    const now = new Date();
    const record = {
      id: makeId(),
      code,
      kind: subKind || cfg.categories[0],
      title,
      location: site,
      owner: activeRole.personName,
      priority: "بالا",
      description,
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      status: cfg.statuses[0],
      date: formatFaDate(now),
      created: now.toISOString(),
      updated: now.toISOString(),
      attachments: [],
    };
    if (writeModuleRecords(targetModule, [record, ...current])) {
      setShowQuickModal(false);
      setQuickType("");
      setActive(targetModule);
      notify(`رکورد ${code} در بخش «${targetModule}» ثبت شد`);
    }
  }

  const currentDate = new Date();
  const currentHour = currentDate.getHours();
  const greeting =
    currentHour < 11
      ? "صبح بخیر"
      : currentHour < 17
        ? "روز بخیر"
        : currentHour < 20
          ? "عصر بخیر"
          : "شب بخیر";
  const dateLabel = formatFaDate(currentDate, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const activeNavTitle = (() => {
    for (const grp of NAV_GROUPS) {
      const found = grp.items.find((it) => it.id === active);
      if (found) return found.name;
    }
    return active;
  })();

  const globalHits = (() => {
    const q = normalizeSearch(query);
    if (!q || q.length < 2) return [];
    const results = [];
    Object.entries(stats.all).forEach(([moduleName, list]) => {
      list.forEach((rec) => {
        if (
          normalizeSearch(
            `${rec.code} ${rec.kind} ${rec.title} ${rec.location} ${rec.owner}`,
          ).includes(q)
        ) {
          results.push({
            id: `${moduleName}-${rec.id}`,
            moduleName,
            code: rec.code,
            title: rec.title,
            sub: `${moduleName} · ${rec.location || ""}`,
          });
        }
      });
    });
    return results.slice(0, 8);
  })();

  return (
    <div className="app">
      <aside className={`sidebar ${mobile ? "opened" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={23} />
          </div>
          <div>
            <b>
              کارن <span>HSE</span>
            </b>
            <small>سامانه جامع ایمنی، بهداشت و محیط زیست</small>
          </div>
          <button
            className="close-menu"
            type="button"
            aria-label="بستن فهرست"
            onClick={() => setMobile(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div
          className="tenant"
          style={{ cursor: "pointer" }}
          title="تنظیم لوگو و مشخصات سازمان"
          onClick={() => {
            setActive("تنظیمات سازمان");
            setMobile(false);
          }}
        >
          <img
            src={company.logoDataUrl}
            alt="لوگو"
            className="tenant-logo-img"
          />
          <div className="tenant-info">
            <b>{company.companyName}</b>
            <small>
              <span className="online-dot" /> {company.projectName}
            </small>
          </div>
          <ChevronDown size={15} className="muted" />
        </div>

        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group.label}>
            <div className="nav-label">{group.label}</div>
            <nav>
              {group.items.map(({ id, name, icon: Icon, badgeKey }) => {
                const count = badgeKey ? stats[badgeKey] : 0;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`nav-item ${active === id ? "selected" : ""}`}
                    aria-current={active === id ? "page" : undefined}
                    onClick={() => {
                      setActive(id);
                      setMobile(false);
                      setMobileSearchOpen(false);
                    }}
                  >
                    <Icon size={17} />
                    <span>{name}</span>
                    {count > 0 && <i>{toFaDigits(count)}</i>}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}

        {!isInstalled && (
          <button
            className="btn pwa-install"
            type="button"
            onClick={installApp}
          >
            <Smartphone size={16} />
            <span>نصب اپلیکیشن روی موبایل / دسکتاپ</span>
          </button>
        )}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{activeRole.personName.slice(0, 1)}</div>
            <div>
              <b>{activeRole.personName}</b>
              <small>{activeRole.title}</small>
            </div>
            <button
              type="button"
              className="dots"
              title="مدیریت نقش‌ها"
              onClick={() => setActive("سطوح دسترسی")}
            >
              <MoreHorizontal size={18} className="muted" />
            </button>
          </div>
          <div className="powered">
            طراحی و توسعه <b>کارن سافت</b>
            <span> · karen-soft.ir</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="hamburger"
            type="button"
            aria-label="باز کردن فهرست"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumbs">
            <span>سامانه جامع HSE</span>
            <b>/</b>
            <strong>{activeNavTitle}</strong>
          </div>

          <div className="top-actions">
            <div className="role-switcher-wrap" title="تغییر نقش جهت تست سطوح دسترسی">
              <UserCheck size={15} />
              <span>نقش:</span>
              <select
                aria-label="انتخاب نقش کاربری"
                value={roleId}
                onChange={(e) => handleRoleChange(e.target.value)}
              >
                {ROLES_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="search-wrap-relative">
              <div className={`search ${mobileSearchOpen ? "expanded" : ""}`}>
                <button
                  className="search-trigger"
                  type="button"
                  aria-label={mobileSearchOpen ? "بستن جستجو" : "جستجو"}
                  onClick={() => {
                    const next = !mobileSearchOpen;
                    setMobileSearchOpen(next);
                    if (next)
                      requestAnimationFrame(() => searchRef.current?.focus());
                    else searchRef.current?.blur();
                  }}
                >
                  <Search size={17} />
                </button>
                <input
                  ref={searchRef}
                  aria-label="جست‌وجوی سراسری در تمام بخش‌ها"
                  placeholder="جست‌وجوی سراسری سوابق..."
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() =>
                    window.setTimeout(() => setSearchFocused(false), 180)
                  }
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button
                    className="search-clear"
                    type="button"
                    aria-label="پاک‌کردن جستجو"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
                <kbd>⌘ K</kbd>
              </div>

              {searchFocused && globalHits.length > 0 && (
                <div className="global-search-dropdown">
                  <div className="global-search-head">
                    نتایج جست‌وجو در کل زیرسامانه‌ها ({toFaDigits(globalHits.length)})
                  </div>
                  {globalHits.map((hit) => (
                    <button
                      key={hit.id}
                      type="button"
                      className="global-search-item"
                      onMouseDown={() => {
                        setActive(hit.moduleName);
                        setSearchFocused(false);
                      }}
                    >
                      <div>
                        <b>{hit.title}</b>
                        <small>{hit.sub}</small>
                      </div>
                      <span className="record-code-chip">{hit.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              className="icon-button notification"
              type="button"
              aria-label="اعلان‌های سررسید"
              onClick={() => {
                if (stats.alerts.length > 0) {
                  const first = stats.alerts[0];
                  notify(`${first.title} (${first.badge})`);
                  setActive(first.module);
                } else {
                  notify("همه کپسول‌ها، پرمیت‌ها و اقدامات در وضعیت نرمال هستند");
                }
              }}
            >
              <Bell size={19} />
              {stats.alerts.length > 0 && (
                <em className="notification-badge-count">
                  {toFaDigits(stats.alerts.length)}
                </em>
              )}
            </button>
          </div>
        </header>

        <div className="content">
          {active === "نمای کلی" && (
            <DashboardView
              stats={stats}
              company={company}
              activeRole={activeRole}
              rolePerms={rolePerms}
              greeting={greeting}
              dateLabel={dateLabel}
              online={online}
              globalQuery={query}
              onOpenQuickModal={() => setShowQuickModal(true)}
              onNavigate={setActive}
              onNotify={notify}
            />
          )}

          {active === "گزارش‌ها" && (
            <ReportsView
              rolePerms={rolePerms}
              activeRole={activeRole}
              onNotify={notify}
            />
          )}

          {active === "مستندات و آرشیو" && (
            <DocumentsArchiveView
              globalQuery={query}
              rolePerms={rolePerms}
              activeRole={activeRole}
              onNotify={notify}
              onNavigate={setActive}
            />
          )}

          {active === "سطوح دسترسی" && (
            <RolesView
              activeRoleId={roleId}
              onSelectRole={handleRoleChange}
              allPerms={allPerms}
              onChangePerms={setAllPerms}
              onNotify={notify}
            />
          )}

          {active === "تنظیمات سازمان" && (
            <SettingsBackupView
              rolePerms={rolePerms}
              activeRole={activeRole}
              onCompanyChange={setCompany}
              onNotify={notify}
            />
          )}

          {MODULE_CONFIGS[active] && (
            <ModuleWorkspace
              key={active}
              activeModule={active}
              globalQuery={query}
              rolePerms={rolePerms}
              activeRole={activeRole}
              onNotify={notify}
              onNavigate={setActive}
            />
          )}
        </div>
      </main>

      {mobile && <div className="backdrop" onClick={() => setMobile(false)} />}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      )}

      {showQuickModal && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowQuickModal(false);
            setQuickType("");
          }}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-dialog-title"
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              type="button"
              aria-label="بستن پنجره"
              onClick={() => {
                setShowQuickModal(false);
                setQuickType("");
              }}
            >
              <X size={18} />
            </button>
            <div className="modal-icon">
              <ShieldCheck size={21} />
            </div>
            <h2 id="quick-dialog-title">{quickType || "ثبت سریع عملیاتی"}</h2>
            <p>
              {quickType
                ? "مشخصات اولیه را وارد کنید تا رکورد در زیرسامانه مربوطه ایجاد شود."
                : "بخش موردنظر برای ثبت سریع از روی داشبورد را انتخاب کنید:"}
            </p>
            {quickType ? (
              <form className="incident-form" onSubmit={saveQuickRecord}>
                {quickType === "مجوز کار (پرمیت)" && (
                  <label>
                    نوع فعالیت پرخطر
                    <select name="subKind">
                      {MODULE_CONFIGS["مجوزهای انجام کار"].categories.map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                )}
                <label>
                  عنوان *
                  <input
                    name="title"
                    required
                    autoFocus
                    maxLength="130"
                    placeholder="مثلاً: جوشکاری اسکلت طبقه ۴ / سقوط ابزار"
                  />
                </label>
                <label>
                  پروژه / محل دقیق *
                  <input
                    name="site"
                    required
                    placeholder="مثلاً: پروژه برج آریا · طبقه ۴"
                  />
                </label>
                <label>
                  شرح کوتاه و الزامات
                  <textarea
                    name="description"
                    rows="3"
                    placeholder="توضیحات، مشاهدات یا پیش‌نیازها..."
                  />
                </label>
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => setQuickType("")}
                  >
                    بازگشت
                  </button>
                  <button type="submit" className="btn primary">
                    <CheckCircle2 size={16} /> ثبت و ورود به ماژول
                  </button>
                </div>
              </form>
            ) : (
              <div className="report-options">
                {[
                  ["مجوز کار (پرمیت)", HardHat],
                  ["گزارش حادثه / شبه‌حادثه", TriangleAlert],
                  ["بازرسی دوره‌ای", ClipboardCheck],
                  ["اقدام اصلاحی", Activity],
                ].map(([label, Icon]) => (
                  <button
                    type="button"
                    key={label}
                    onClick={() => setQuickType(label)}
                  >
                    <Icon size={19} />
                    <span>{label}</span>
                    <ArrowUpLeft size={15} />
                  </button>
                ))}
              </div>
            )}
            <div className="modal-brand">
              طراحی و توسعه <b>کارن سافت</b> · karen-soft.ir
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
