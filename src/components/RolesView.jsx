import React from "react";
import {
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import {
  ROLES_LIST,
  DEFAULT_ROLE_PERMISSIONS,
} from "../data/modulesConfig";
import { saveRolePermissions } from "../utils/storage";

const PERM_ROWS = [
  {
    key: "viewAll",
    title: "مشاهده داشبورد و سوابق زیرسامانه‌ها",
    desc: "دسترسی خواندنی به فهرست‌ها و وضعیت شاخص‌های ایمنی در محدوده مجاز پروژه",
  },
  {
    key: "createEdit",
    title: "ثبت فرم جدید، ویرایش و بارگذاری پیوست/عکس",
    desc: "ثبت درخواست پرمیت، گزارش حادثه/شبه‌حادثه، بازرسی روزانه و مدارک پیمانکاران",
  },
  {
    key: "approvePermitsAndCapa",
    title: "صدور نهایی پرمیت پرخطر و صحه‌گذاری بستن اقدامات اصلاحی (CAPA)",
    desc: "تأییدیه تخصصی ایمنی برای شروع کارهای پرخطر و تأیید اثربخشی رفع نواقص",
  },
  {
    key: "exportOfficial",
    title: "دریافت خروجی رسمی PDF و Excel با لوگو و سربرگ شرکت",
    desc: "چاپ فرم‌های ممیزی، پرمیت‌های امضادار و گزارش‌های مدیریتی دوره‌ای",
  },
  {
    key: "archiveDelete",
    title: "انتقال به آرشیو راکد، بازیابی و مدیریت حذف سوابق",
    desc: "حفظ یکپارچگی ممیزی (Audit Trail) و جلوگیری از حذف ناخواسته مدارک ایمنی",
  },
  {
    key: "manageSettingsBackup",
    title: "تنظیم مشخصات و لوگوی شرکت، سطوح دسترسی و پشتیبان‌گیری",
    desc: "مدیریت کلان سامانه، زمان‌بندی نسخه پشتیبان و بازیابی اطلاعات",
  },
];

export default function RolesView({
  activeRoleId,
  onSelectRole,
  allPerms,
  onChangePerms,
  onNotify,
}) {
  const canEditMatrix = Boolean(allPerms[activeRoleId]?.manageSettingsBackup);

  function togglePerm(roleId, permKey) {
    if (!canEditMatrix) {
      onNotify(
        "برای تغییر ماتریس مجوزها، ابتدا نقش «مسئول HSE» را انتخاب نمایید.",
      );
      return;
    }
    if (roleId === "hse_manager" && permKey === "manageSettingsBackup") {
      onNotify("دسترسی مدیریتی مسئول HSE جهت جلوگیری از قفل‌شدن سامانه ثابت است.");
      return;
    }
    const next = {
      ...allPerms,
      [roleId]: {
        ...allPerms[roleId],
        [permKey]: !allPerms[roleId]?.[permKey],
      },
    };
    saveRolePermissions(next);
    onChangePerms(next);
    onNotify("سطح دسترسی نقش به‌روزرسانی شد");
  }

  function resetMatrix() {
    saveRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    onChangePerms(DEFAULT_ROLE_PERMISSIONS);
    onNotify("ماتریس دسترسی‌ها به حالت استاندارد کارخانه بازنشانی شد");
  }

  return (
    <div className="workspace">
      <div className="welcome-row workspace-welcome">
        <div>
          <div className="eyebrow">
            <span className="online-dot" /> کنترل دسترسی مبتنی بر نقش (RBAC)
          </div>
          <h1>سطوح دسترسی مجزا برای نقش‌های سازمانی</h1>
          <p>
            تعریف و تفکیک دقیق اختیارات برای «مسئول HSE»، «مدیران»، «سرپرستان
            کارگاه» و «پیمانکاران» به همراه امکان تست زنده هر نقش در نسخه
            آزمایشی
          </p>
        </div>
        <div className="head-buttons">
          <button
            type="button"
            className="btn secondary"
            onClick={resetMatrix}
            disabled={!canEditMatrix}
          >
            <RotateCcw size={15} /> بازنشانی مجوزهای استاندارد
          </button>
        </div>
      </div>

      <div className="roles-cards-grid">
        {ROLES_LIST.map((role) => {
          const isCurrent = role.id === activeRoleId;
          return (
            <div
              key={role.id}
              className={`panel role-card ${isCurrent ? "selected-role" : ""}`}
            >
              <div className="role-card-top">
                <span className={`role-badge ${role.badgeTone}`}>
                  <UserCheck size={15} /> {role.title}
                </span>
                {isCurrent && (
                  <span className="active-role-pill">
                    <CheckCircle2 size={13} /> نقش فعال شما
                  </span>
                )}
              </div>
              <b>{role.personName}</b>
              <p>{role.summary}</p>
              <button
                type="button"
                className={`btn ${isCurrent ? "secondary" : "primary"}`}
                onClick={() => {
                  onSelectRole(role.id);
                  onNotify(`نمای کاربری به نقش «${role.title}» تغییر یافت`);
                }}
              >
                {isCurrent
                  ? "در حال مشاهده با همین نقش"
                  : `تست سامانه با نقش ${role.title}`}
              </button>
            </div>
          );
        })}
      </div>

      <section className="panel table-panel" style={{ marginTop: 16 }}>
        <div className="records-heading">
          <div>
            <h3>ماتریس عملیاتی مجوزها (قابل تنظیم توسط مسئول HSE)</h3>
            <p>
              هرگونه تغییر در تیک‌های زیر بلافاصله در کل دکمه‌ها، فرم‌ها، تأیید
              پرمیت‌ها و خروجی‌های سامانه اعمال می‌گردد.
            </p>
          </div>
          <span className="record-code-chip">RBAC Matrix</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>شرح مجوز و عملیات در سامانه</th>
                {ROLES_LIST.map((r) => (
                  <th key={r.id} style={{ textAlign: "center" }}>
                    {r.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERM_ROWS.map((perm) => (
                <tr key={perm.key}>
                  <td>
                    <b className="incident-name">{perm.title}</b>
                    <small className="location">{perm.desc}</small>
                  </td>
                  {ROLES_LIST.map((role) => {
                    const checked = Boolean(allPerms[role.id]?.[perm.key]);
                    return (
                      <td key={role.id} style={{ textAlign: "center" }}>
                        <input
                          type="checkbox"
                          className="perm-checkbox"
                          checked={checked}
                          onChange={() => togglePerm(role.id, perm.key)}
                          aria-label={`${perm.title} برای ${role.title}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="storage-warning" style={{ marginTop: 14 }}>
        <ShieldCheck size={17} />
        <span>
          <b>تضمین امنیت در نسخه عملیاتی سروری:</b> در نسخه نهایی مستقر روی سرور
          ابری یا اختصاصی کارفرما، احراز هویت با رمز عبور امن/دو مرحله‌ای (JWT /
          SSO) و جداسازی سطح سطر در پایگاه داده PostgreSQL (Row-Level Security)
          اعمال شده و پیمانکاران صرفاً به رکوردهای کارگاه و نفرات زیرمجموعه خود
          دسترسی خواهند داشت.
        </span>
      </div>
    </div>
  );
}
