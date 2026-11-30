import {
  LayoutDashboard,
  FileText,
  HardHat,
  Activity,
  TriangleAlert,
  ClipboardCheck,
  ShieldCheck,
  Award,
  Flame,
  Siren,
  Stethoscope,
  FlaskConical,
  Leaf,
  Users,
  GraduationCap,
  FolderOpen,
  UserCheck,
  Settings,
} from "lucide-react";

export const NAV_GROUPS = [
  {
    label: "پیشخوان و گزارش‌ها",
    items: [
      {
        id: "نمای کلی",
        name: "داشبورد مدیریتی",
        icon: LayoutDashboard,
        reqNo: "۱",
      },
      {
        id: "گزارش‌ها",
        name: "گزارش‌های دوره‌ای",
        icon: FileText,
        reqNo: "۱۶، ۱۷",
      },
    ],
  },
  {
    label: "عملیات ایمنی و مجوزها",
    items: [
      {
        id: "مجوزهای انجام کار",
        name: "مجوزهای کار (پرمیت)",
        icon: HardHat,
        badgeKey: "permitsActive",
        reqNo: "۳",
      },
      {
        id: "ارزیابی ریسک",
        name: "ارزیابی ریسک و JSA",
        icon: Activity,
        reqNo: "۴",
      },
      {
        id: "حوادث و رخدادها",
        name: "حوادث و شبه‌حوادث",
        icon: TriangleAlert,
        badgeKey: "incidentsOpen",
        reqNo: "۵",
      },
      {
        id: "بازرسی‌ها",
        name: "بازرسی‌های دوره‌ای",
        icon: ClipboardCheck,
        reqNo: "۶",
      },
      {
        id: "اقدامات اصلاحی",
        name: "اقدامات اصلاحی (CAPA)",
        icon: ShieldCheck,
        badgeKey: "capaOpen",
        reqNo: "۱۴",
      },
    ],
  },
  {
    label: "تجهیزات و آمادگی اضطراری",
    items: [
      {
        id: "تجهیزات حفاظت فردی",
        name: "تجهیزات حفاظت فردی (PPE)",
        icon: Award,
        reqNo: "۷",
      },
      {
        id: "اطفای حریق",
        name: "اطفای حریق و کپسول‌ها",
        icon: Flame,
        badgeKey: "fireDue",
        reqNo: "۹",
      },
      {
        id: "شرایط اضطراری",
        name: "شرایط اضطراری و مانورها",
        icon: Siren,
        reqNo: "۱۳",
      },
    ],
  },
  {
    label: "بهداشت، مواد شیمیایی و محیط زیست",
    items: [
      {
        id: "بهداشت حرفه‌ای",
        name: "بهداشت حرفه‌ای و طب کار",
        icon: Stethoscope,
        reqNo: "۱۰",
      },
      {
        id: "مواد شیمیایی",
        name: "مواد شیمیایی و SDS",
        icon: FlaskConical,
        reqNo: "۱۱",
      },
      {
        id: "محیط زیست",
        name: "پسماند، پساب و محیط زیست",
        icon: Leaf,
        reqNo: "۱۲",
      },
    ],
  },
  {
    label: "سرمایه انسانی و آرشیو اسناد",
    items: [
      {
        id: "پرسنل و پیمانکاران",
        name: "پرسنل و پیمانکاران",
        icon: Users,
        reqNo: "۲",
      },
      {
        id: "کارکنان و آموزش",
        name: "آموزش و سوابق آموزشی",
        icon: GraduationCap,
        reqNo: "۸",
      },
      {
        id: "مستندات و آرشیو",
        name: "مستندات، تصاویر و آرشیو",
        icon: FolderOpen,
        reqNo: "۱۵، ۱۹",
      },
    ],
  },
  {
    label: "مدیریت سامانه",
    items: [
      {
        id: "سطوح دسترسی",
        name: "سطوح دسترسی و نقش‌ها",
        icon: UserCheck,
        reqNo: "۱۸",
      },
      {
        id: "تنظیمات سازمان",
        name: "تنظیمات، لوگو و پشتیبان",
        icon: Settings,
        reqNo: "۱۷، ۲۰",
      },
    ],
  },
];

export const PERMIT_CHECKLIST_ITEMS = [
  "ایزولاسیون انرژی و قطع برق/گاز (LOTO)",
  "گازسنجی و کنترل تهویه محیط کار",
  "بازبینی داربست، نردبان و کمربند حمایل‌بند (هارنس)",
  "حضور کپسول آتش‌نشانی و پتو نسوز در محل",
  "برگزاری جلسه توجیهی ایمنی پیش از کار (TBM)",
  "نصب علائم هشداردهنده و محصورسازی محدوده",
];

export const MODULE_CONFIGS = {
  "پرسنل و پیمانکاران": {
    codePrefix: "HR",
    docCode: "HSE-FR-HR-01",
    singular: "پرونده پرسنل / پیمانکار",
    noun: "پرونده",
    subtitle:
      "مدیریت مشخصات کارکنان، شرکت‌های پیمانکاری، صلاحیت ایمنی پیمانکاران و وضعیت پرونده‌های انفرادی",
    statuses: ["فعال و تأیید صلاحیت", "مشروط / نیازمند تکمیل", "غیرفعال / پایان قرارداد"],
    categories: [
      "پرسنل رسمی کارفرما",
      "شرکت پیمانکاری اصلی",
      "پیمانکار جزء / اجرایی",
      "اپراتور ماشین‌آلات سنگین",
      "سرپرست و کارشناس کارگاه",
    ],
    categoryLabel: "نوع همکاری",
    fields: {
      title: "نام و نام خانوادگی / نام شرکت پیمانکار",
      location: "پروژه / کارگاه استقرار",
      owner: "سمت شغلی / مدیر پیمانکار",
    },
    extraFields: [
      {
        name: "nationalOrRegCode",
        label: "کد پرسنلی / شناسه ملی",
        type: "text",
        placeholder: "مثلاً: PRS-1402 یا 10102849120",
      },
      {
        name: "phone",
        label: "شماره تماس اضطراری",
        type: "text",
        placeholder: "0912...",
      },
      {
        name: "certStatus",
        label: "وضعیت معاینات و آموزش بدو استخدام",
        type: "select",
        options: [
          "کامل (طب کار + آموزش معتبر)",
          "نیازمند تمدید طب کار",
          "نیازمند دوره توجیهی بدو ورود",
        ],
      },
      {
        name: "workerCount",
        label: "تعداد نفرات زیرمجموعه (ویژه پیمانکار)",
        type: "number",
        placeholder: "۱",
      },
    ],
  },

  "مجوزهای انجام کار": {
    codePrefix: "PTW",
    docCode: "HSE-FR-PTW-02",
    singular: "مجوز انجام کار (پرمیت)",
    noun: "پرمیت",
    subtitle:
      "صدور، کنترل پیش‌نیازهای ایمنی و تأیید مجوز فعالیت‌های پرخطر کارگاهی (کار در ارتفاع، کار گرم، فضای بسته، بتن‌ریزی و...)",
    statuses: ["در انتظار تأیید HSE", "صادر شده (فعال)", "بسته شده / اتمام کار", "ابطال / توقف کار"],
    categories: [
      "کار در ارتفاع",
      "کار گرم (جوشکاری و برشکاری)",
      "فضای بسته (مخازن و منهول)",
      "عملیات بتن‌ریزی و پمپ بتن",
      "حفاری و گودبرداری",
      "ایمنی برق و LOTO",
      "باربرداری سنگین و جرثقیل",
    ],
    categoryLabel: "نوع فعالیت پرخطر",
    fields: {
      title: "شرح فعالیت و محدوده کاری",
      location: "سایت / طبقه / زون عملیاتی",
      owner: "پیمانکار / سرپرست مجری",
    },
    extraFields: [
      {
        name: "validFrom",
        label: "ساعت شروع اعتبار",
        type: "text",
        placeholder: "مثلاً: ۰۸:۰۰ صبح",
      },
      {
        name: "validUntil",
        label: "ساعت پایان اعتبار",
        type: "text",
        placeholder: "مثلاً: ۱۷:۰۰ عصر",
      },
      {
        name: "gasTest",
        label: "نتیجه گازسنجی (O2 / LEL / H2S)",
        type: "text",
        placeholder: "O2: 20.9% | LEL: 0% (نرمال)",
      },
      {
        name: "approver",
        label: "مسئول HSE صادرکننده",
        type: "text",
        placeholder: "نام کارشناس یا مدیر HSE",
      },
    ],
    hasPermitChecklist: true,
  },

  "ارزیابی ریسک": {
    codePrefix: "JSA",
    docCode: "HSE-FR-JSA-03",
    singular: "فرم ارزیابی ریسک / JSA",
    noun: "ارزیابی",
    subtitle:
      "شناسایی خطرات، ماتریس ارزیابی ریسک ۵×۵ (احتمال × شدت) و تهیه فرم‌های تحلیل ایمنی شغلی (JSA)",
    statuses: ["پیش‌نویس ارزیابی", "ابلاغ و اجرا شده", "نیازمند بازنگری"],
    categories: [
      "فرم تحلیل ایمنی شغلی (JSA)",
      "ارزیابی ریسک فرآیندی / کارگاهی",
      "ارزیابی ریسک بهداشتی و ارگونومی",
      "ارزیابی جنبه‌های زیست‌محیطی",
    ],
    categoryLabel: "نوع فرم ارزیابی",
    fields: {
      title: "عنوان فعالیت شغلی / فرآیند",
      location: "واحد / محل انجام فعالیت",
      owner: "تیم ارزیابی / سرپرست واحد",
    },
    extraFields: [
      {
        name: "jobSteps",
        label: "مراحل انجام کار (گام‌های JSA)",
        type: "text",
        placeholder: "۱. تجهیز کارگاه ۲. برپایی داربست ۳. اجرای کار...",
      },
      {
        name: "hazard",
        label: "منشأ خطر و پیامد احتمالی",
        type: "text",
        placeholder: "سقوط از ارتفاع، برق‌گرفتگی، ریزش دیواره...",
      },
      {
        name: "severity",
        label: "شدت اثر اولیه (۱ تا ۵)",
        type: "select",
        options: ["1", "2", "3", "4", "5"],
      },
      {
        name: "likelihood",
        label: "احتمال وقوع اولیه (۱ تا ۵)",
        type: "select",
        options: ["1", "2", "3", "4", "5"],
      },
      {
        name: "controls",
        label: "اقدامات کنترلی (مهندسی، اداری و PPE)",
        type: "text",
        placeholder: "نصب لایف‌لاین، پرمیت ارتفاع، هارنس دو قلاب شوک‌گیر...",
      },
      {
        name: "residualRisk",
        label: "عدد ریسک باقی‌مانده پس از کنترل",
        type: "select",
        options: ["۲ (کم‌ریسک)", "۴ (کم‌ریسک)", "۶ (متوسط)", "۸ (متوسط)", "۹ (قابل تحمل)"],
      },
    ],
    hasRiskMatrix: true,
  },

  "حوادث و رخدادها": {
    codePrefix: "INC",
    docCode: "HSE-FR-INC-04",
    singular: "گزارش حادثه / شبه‌حادثه",
    noun: "رخداد",
    subtitle:
      "ثبت فوری حوادث ناشی از کار، شبه‌حوادث (Near Miss)، اعمال و شرایط ناایمن، تحلیل علل ریشه‌ای و ارجاع به اقدام اصلاحی",
    statuses: ["در حال بررسی", "اقدام اصلاحی", "بسته شده"],
    categories: [
      "شبه‌حادثه (Near Miss)",
      "شرایط ناایمن (Unsafe Condition)",
      "عمل ناایمن (Unsafe Act)",
      "کمک‌های اولیه (FAC)",
      "حادثه با اتلاف روز کاری (LTI)",
      "خسارت مالی و تجهیزاتی",
    ],
    categoryLabel: "نوع رخداد",
    fields: {
      title: "عنوان حادثه / شبه‌حادثه",
      location: "پروژه / محل دقیق وقوع",
      owner: "گزارش‌دهنده / کارشناس بررسی",
    },
    extraFields: [
      {
        name: "occurredTime",
        label: "تاریخ و ساعت وقوع",
        type: "text",
        placeholder: "مثلاً: ۱۴۰۵/۰۹/۰۸ - ساعت ۱۰:۳۰",
      },
      {
        name: "injuredPerson",
        label: "فرد آسیب‌دیده / واحد مرتبط",
        type: "text",
        placeholder: "بدون آسیب جانی / نام پرسنل",
      },
      {
        name: "lostDays",
        label: "روزهای کاری ازدست‌رفته",
        type: "number",
        placeholder: "0",
      },
      {
        name: "rootCause",
        label: "علت مستقیم و ریشه‌ای حادثه",
        type: "text",
        placeholder: "نبود حفاظ لبه پرتگاه و عدم مهار ابزار دستی...",
      },
    ],
    supportsCapaLink: true,
    emphasizePhotos: true,
  },

  بازرسی‌ها: {
    codePrefix: "INSP",
    docCode: "HSE-FR-INS-05",
    singular: "گزارش بازرسی ایمنی",
    noun: "بازرسی",
    subtitle:
      "ثبت بازرسی‌های روزانه، هفتگی و ماهانه کارگاه‌ها و تجهیزات به همراه مستندات تصویری و امتیازدهی چک‌لیست",
    statuses: ["ثبت اولیه / دارای مغایرت", "در حال رفع نواقص", "تأیید و بسته شده"],
    categories: [
      "بازرسی روزانه",
      "بازرسی هفتگی",
      "بازرسی ماهانه",
      "بازرسی ماشین‌آلات و جرثقیل",
      "بازرسی داربست و کار در ارتفاع",
      "ممیزی داخلی HSE",
    ],
    categoryLabel: "دوره / نوع بازرسی",
    fields: {
      title: "عنوان بازرسی / چک‌لیست",
      location: "سایت / بخش مورد بازرسی",
      owner: "نام بازرس HSE",
    },
    extraFields: [
      {
        name: "complianceScore",
        label: "امتیاز انطباق چک‌لیست (درصد)",
        type: "number",
        placeholder: "88",
      },
      {
        name: "defectsCount",
        label: "تعداد عدم انطباق / نواقص مشاهده‌شده",
        type: "number",
        placeholder: "2",
      },
    ],
    supportsCapaLink: true,
    emphasizePhotos: true,
  },

  "اقدامات اصلاحی": {
    codePrefix: "CAPA",
    docCode: "HSE-FR-CAP-06",
    singular: "اقدام اصلاحی و پیشگیرانه",
    noun: "اقدام اصلاحی",
    subtitle:
      "تعریف اقدامات اصلاحی (CAPA)، تعیین مسئول مستقیم، مهلت رفع نواقص، رصد تأخیرها و صحه‌گذاری اثربخشی",
    statuses: ["جدید", "در حال پیگیری", "در انتظار تأیید HSE", "بسته شده"],
    categories: [
      "ناشی از بازرسی دوره‌ای",
      "ناشی از حادثه / شبه‌حادثه",
      "ناشی از ممیزی و کارفرما",
      "ناشی از مانور اضطراری",
      "اقدام پیشگیرانه بهسازی",
    ],
    categoryLabel: "منشأ تعریف اقدام",
    fields: {
      title: "شرح عدم انطباق و اقدام اصلاحی موردنیاز",
      location: "پروژه / واحد مسئول رفع نقص",
      owner: "مسئول مستقیم اجرا",
    },
    extraFields: [
      {
        name: "sourceRef",
        label: "کد مرجع (حادثه / بازرسی مرتبط)",
        type: "text",
        placeholder: "مثلاً: INC-248 یا INSP-014",
      },
      {
        name: "progressPct",
        label: "درصد پیشرفت فیزیکی (۰ تا ۱۰۰)",
        type: "number",
        placeholder: "60",
      },
      {
        name: "verifier",
        label: "تأییدکننده اثربخشی (مسئول HSE)",
        type: "text",
        placeholder: "مریم احمدی",
      },
    ],
  },

  "تجهیزات حفاظت فردی": {
    codePrefix: "PPE",
    docCode: "HSE-FR-PPE-07",
    singular: "رکورد انبار / تحویل PPE",
    noun: "تجهیز PPE",
    subtitle:
      "مدیریت موجودی انبار تجهیزات حفاظت فردی، ثبت تحویل به پرسنل، استاندارد تجهیز و سررسید تعویض دوره‌ای",
    statuses: ["تحویل شده به پرسنل", "موجود در انبار", "نیازمند شارژ / خرید فوری", "مستعمل / اسقاط"],
    categories: [
      "کلاه ایمنی استاندارد",
      "کفش ایمنی سرپنجه‌فولادی / عایق برق",
      "هارنس تمام‌تنه و لنیارد شوک‌گیردار",
      "عینک ایمنی و شیلد محافظ صورت",
      "دستکش ایمنی (ضدبرش / جوشکاری / شیمیایی)",
      "گوشی صداگیر و ماسک تنفسی فیلتردار",
      "لباس کار و جلیقه شبرنگ",
    ],
    categoryLabel: "نوع تجهیز حفاظت فردی",
    fields: {
      title: "نام و مشخصات تجهیز / گیرنده",
      location: "انبار / واحد بهره‌بردار",
      owner: "تحویل‌گیرنده / انباردار HSE",
    },
    extraFields: [
      {
        name: "stockQty",
        label: "تعداد تحویلی / موجودی فعلی",
        type: "number",
        placeholder: "25",
      },
      {
        name: "standardCode",
        label: "استاندارد / برند تجهیز",
        type: "text",
        placeholder: "EN 397 / EN 361 / CE",
      },
      {
        name: "expiryOrReplaceDate",
        label: "تاریخ تعویض یا انقضای بعدی",
        type: "date",
      },
    ],
  },

  "کارکنان و آموزش": {
    codePrefix: "TRN",
    docCode: "HSE-FR-TRN-08",
    singular: "دوره / سابقه آموزشی ایمنی",
    noun: "دوره آموزشی",
    subtitle:
      "برنامه‌ریزی دوره‌های ایمنی، ثبت نفر-ساعت آموزشی، نمرات آزمون و مدیریت اعتبار گواهی‌نامه‌های کارکنان و پیمانکاران",
    statuses: ["برگزار شده (گواهی معتبر)", "در حال برگزاری / برنامه‌ریزی", "نیازمند بازآموزی / تمدید"],
    categories: [
      "آموزش توجیهی بدو استخدام HSE",
      "ایمنی کار در ارتفاع و داربست",
      "اطفای حریق عملی و کار با خاموش‌کننده‌ها",
      "کمک‌های اولیه و احیای قلبی-ریوی (CPR)",
      "ایمنی برق، حفاری و فضای بسته",
      "مدیریت مواد شیمیایی (SDS) و محیط زیست",
    ],
    categoryLabel: "سرفصل آموزشی",
    fields: {
      title: "عنوان دوره / نام شرکت‌کننده یا گروه",
      location: "محل برگزاری / واحد سازمانی",
      owner: "مدرس دوره / موسسه آموزشی",
    },
    extraFields: [
      {
        name: "attendeesCount",
        label: "تعداد فراگیران (نفر)",
        type: "number",
        placeholder: "18",
      },
      {
        name: "durationHours",
        label: "مدت دوره (ساعت)",
        type: "number",
        placeholder: "8",
      },
      {
        name: "certNumber",
        label: "شماره گواهی‌نامه / مجوز",
        type: "text",
        placeholder: "CERT-1405-882",
      },
      {
        name: "certExpiry",
        label: "تاریخ پایان اعتبار گواهی‌نامه",
        type: "date",
      },
    ],
  },

  "اطفای حریق": {
    codePrefix: "FIRE",
    docCode: "HSE-FR-FIR-09",
    singular: "تجهیز اطفای حریق / کپسول",
    noun: "تجهیز اطفا",
    subtitle:
      "شناسنامه‌گذاری کپسول‌های آتش‌نشانی، فایرباکس‌ها و سیستم‌های اعلام حریق به همراه کنترل هوشمند تاریخ شارژ و تست هیدرواستاتیک",
    statuses: ["آماده به کار (شارژ معتبر)", "نزدیک سررسید شارژ", "منقضی / ارسال جهت شارژ", "نیازمند تعمیر سرویس"],
    categories: [
      "کپسول پودر و گاز خشک",
      "کپسول گاز دی‌اکسید کربن (CO2)",
      "کپسول آب و فوم (کف)",
      "جعبه آتش‌نشانی (Fire Box / هوزریل)",
      "پنل و دتکتور اعلام حریق",
      "پمپ‌خانه و شبکه اسپرینکلر",
    ],
    categoryLabel: "نوع تجهیز اطفای حریق",
    fields: {
      title: "کد پلاک و مشخصات کپسول / تجهیز",
      location: "محل دقیق نصب (ساختمان / زون)",
      owner: "مسئول بازدید / شرکت شارژکننده",
    },
    extraFields: [
      {
        name: "capacity",
        label: "ظرفیت / وزن",
        type: "text",
        placeholder: "۶ کیلوگرم / ۱۲ کیلوگرم / ۵۰ کیلویی چرخ‌دار",
      },
      {
        name: "lastRechargeDate",
        label: "تاریخ آخرین شارژ / سرویس",
        type: "date",
      },
      {
        name: "nextRechargeDate",
        label: "تاریخ سررسید شارژ بعدی",
        type: "date",
      },
      {
        name: "pressureStatus",
        label: "وضعیت گیج فشار، شیلنگ و پلمپ",
        type: "select",
        options: [
          "سبز (فشار نرمال و پلمپ سالم)",
          "افت فشار / نیازمند شارژ مجدد",
          "آسیب ظاهری شیلنگ یا نازل",
        ],
      },
    ],
    hasFireRechargeTracker: true,
  },

  "بهداشت حرفه‌ای": {
    codePrefix: "OH",
    docCode: "HSE-FR-OHS-10",
    singular: "پرونده طب کار / سنجش بهداشتی",
    noun: "سابقه بهداشتی",
    subtitle:
      "مدیریت معاینات ادواری و بدو استخدام طب کار، پایش سلامت شاغلین و اندازه‌گیری عوامل زیان‌آور فیزیکی، شیمیایی و ارگونومی محیط کار",
    statuses: ["بلامانع / در حد مجاز", "مشروط با محدودیت کاری", "فراتر از حد مجاز (نیازمند کنترل)", "در نوبت معاینه مجدد"],
    categories: [
      "معاینات دوره‌ای سالانه طب کار",
      "معاینات بدو استخدام",
      "سنجش تراز صدا و ارتعاش محیط کار",
      "سنجش روشنایی و تنش حرارتی (WBGT)",
      "پایش آلاینده‌های تنفسی و گردوغبار",
      "ارزیابی ارگونومی پوسچر کاری",
    ],
    categoryLabel: "نوع معاینه / عامل زیان‌آور",
    fields: {
      title: "نام شاغل / ایستگاه کاری مورد سنجش",
      location: "سالن / کارگاه / واحد شغلی",
      owner: "پزشک طب کار / کارشناس بهداشت حرفه‌ای",
    },
    extraFields: [
      {
        name: "measuredValue",
        label: "نتیجه سنجش / شاخص کلیدی سلامت",
        type: "text",
        placeholder: "مثلاً: تراز صدا 89 dB(A) | حد مجاز: 85 dB",
      },
      {
        name: "medicalRestriction",
        label: "توصیه پزشکی / محدودیت یا کنترل مهندسی",
        type: "text",
        placeholder: "استفاده الزامی از ایرپلاگ / منع کار در ارتفاع...",
      },
      {
        name: "nextExamDate",
        label: "تاریخ معاینه یا پایش بعدی",
        type: "date",
      },
    ],
  },

  "مواد شیمیایی": {
    codePrefix: "SDS",
    docCode: "HSE-FR-SDS-11",
    singular: "ماده شیمیایی و برگه SDS",
    noun: "ماده شیمیایی",
    subtitle:
      "بانک اطلاعاتی مواد شیمیایی مصرفی، برچسب‌گذاری خطرات GHS، شرایط نگهداری ایمن و برگه‌های اطلاعات ایمنی مواد (SDS / MSDS)",
    statuses: ["دارای SDS معتبر و برچسب ایمنی", "نیازمند به‌روزرسانی SDS", "محدودیت مصرف / قرنطینه"],
    categories: [
      "قابل اشتعال (حلال‌ها، رنگ، تینر و سوخت)",
      "خورنده (اسیدها، بازها و افزودنی بتن)",
      "گازهای تحت فشار (اکسیژن، استیلن، آرگون)",
      "سمی و مضر تنفسی / پوستی",
      "خطرناک برای محیط زیست و آبزیان",
    ],
    categoryLabel: "کلاس خطر اصلی (GHS)",
    fields: {
      title: "نام ماده شیمیایی / نام تجاری",
      location: "انبار مواد شیمیایی / محل مصرف",
      owner: "تأمین‌کننده / مسئول انبار",
    },
    extraFields: [
      {
        name: "casNumber",
        label: "شماره شناسایی CAS / کد ماده",
        type: "text",
        placeholder: "مثلاً: 108-88-3",
      },
      {
        name: "storageQty",
        label: "موجودی فعلی و واحد نگهداری",
        type: "text",
        placeholder: "۴۰۰ لیتر در بشکه فلزی ارت‌شده",
      },
      {
        name: "requiredPpe",
        label: "تجهیزات حفاظت فردی الزامی هنگام کار",
        type: "text",
        placeholder: "ماسک نیم‌صورت کارتریج آلی + دستکش نیتریل + شیلد",
      },
      {
        name: "emergencyAction",
        label: "کمک‌های اولیه و واکنش در برابر نشت",
        type: "text",
        placeholder: "استفاده از پد جاذب شیمیایی؛ شست‌وشوی چشم ۱۵ دقیقه...",
      },
    ],
    hasGhsBadges: true,
  },

  "محیط زیست": {
    codePrefix: "ENV",
    docCode: "HSE-FR-ENV-12",
    singular: "رکورد پسماند / پایش زیست‌محیطی",
    noun: "رکورد زیست‌محیطی",
    subtitle:
      "مدیریت تفکیک و امحای پسماندهای عادی و ویژه صنعتی، پایش کیفیت پساب خروجی و کنترل الزامات قانونی محیط زیست",
    statuses: ["منطبق با استاندارد محیط زیست", "تحویل به پیمانکار مجاز امحا", "در محل دپوی موقت", "عدم انطباق / نیازمند اصلاح"],
    categories: [
      "پسماند ویژه و خطرناک صنعتی (روغن سوخته، فیلتر، ظروف رنگ)",
      "پسماند عادی و نخاله ساختمانی قابل بازیافت",
      "پسماند پزشکی و بههداری کارگاه",
      "پایش شیمیایی و میکروبی پساب خروجی (BOD/COD/pH)",
      "پایش خروجی دودکش، گردوغبار و مصرف منابع",
    ],
    categoryLabel: "حوزه زیست‌محیطی",
    fields: {
      title: "نوع پسماند / پارامتر زیست‌محیطی",
      location: "ایستگاه دپو / تصفیه‌خانه / منبع تولید",
      owner: "پیمانکار مجاز حمل / کارشناس محیط زیست",
    },
    extraFields: [
      {
        name: "quantityUnit",
        label: "مقدار / غلظت اندازه‌گیری‌شده",
        type: "text",
        placeholder: "مثلاً: ۱۲۵۰ کیلوگرم یا COD: 110 mg/L",
      },
      {
        name: "manifestNo",
        label: "شماره مانیفست تحویل / کد مجوز آزمایشگاه معتمد",
        type: "text",
        placeholder: "MNF-1405-309",
      },
    ],
  },

  "شرایط اضطراری": {
    codePrefix: "ERP",
    docCode: "HSE-FR-ERP-13",
    singular: "مانور اضطراری / تجهیز امدادی",
    noun: "رکورد اضطراری",
    subtitle:
      "مدیریت طرح واکنش در شرایط اضطراری (ERP)، ثبت مانورهای عملیاتی، ارزیابی زمان واکنش و آمادگی تجهیزات امداد و نجات",
    statuses: ["اجرا شده و آماده به کار", "برنامه‌ریزی شده", "نیازمند شارژ / بازنگری طرح"],
    categories: [
      "مانور عملیاتی اطفای حریق و تخلیه اضطراری",
      "مانور امداد و نجات از ارتفاع / فضای بسته",
      "مانور واکنش به نشت مواد شیمیایی و سوخت",
      "بازدید جعبه کمک‌های اولیه، برانکارد و دفیبریلاتور (AED)",
      "سناریو و فهرست کشیک تیم واکنش اضطراری (ERT)",
    ],
    categoryLabel: "نوع برنامه / تجهیز امدادی",
    fields: {
      title: "عنوان مانور / سناریو / تجهیز امدادی",
      location: "سایت / نقطه تجمع امن",
      owner: "فرمانده صحنه / مسئول تیم امداد",
    },
    extraFields: [
      {
        name: "responseTime",
        label: "زمان واکنش و تخلیه ثبت‌شده",
        type: "text",
        placeholder: "۳ دقیقه و ۲۰ ثانیه (هدف: زیر ۴ دقیقه)",
      },
      {
        name: "lessonsLearned",
        label: "نقاط بهبود و درس‌آموخته‌های مانور",
        type: "text",
        placeholder: "تقویت صدای آژیر زون غربی و شارژ کپسول اکسیژن بهداری...",
      },
    ],
  },
};

export const ROLES_LIST = [
  {
    id: "hse_manager",
    title: "مسئول HSE",
    personName: "مهندس مریم احمدی",
    badgeTone: "emerald",
    summary:
      "دسترسی کامل به تمامی ۲۰ ماژول، تأیید و صدور پرمیت‌ها، صحه‌گذاری و بستن اقدامات اصلاحی، مدیریت لوگو و پشتیبان‌گیری.",
  },
  {
    id: "senior_manager",
    title: "مدیر ارشد / مدیر پروژه",
    personName: "دکتر علیرضا نیکان",
    badgeTone: "blue",
    summary:
      "مشاهده کامل داشبورد مدیریتی، آمار کلان، تمام گزارش‌های دوره‌ای، خروجی رسمی PDF/Excel و نظارت بر عملکرد بدون حذف سوابق.",
  },
  {
    id: "supervisor",
    title: "سرپرست کارگاه",
    personName: "مهندس رضا کاظمی",
    badgeTone: "amber",
    summary:
      "ثبت درخواست پرمیت کار، ثبت بازرسی‌های روزانه با عکس، گزارش حوادث/شبه‌حوادث، مشاهده JSA و به‌روزرسانی اقدامات اصلاحی کارگاه.",
  },
  {
    id: "contractor",
    title: "پیمانکار اجرایی",
    personName: "شرکت سازه‌گستر پارس",
    badgeTone: "purple",
    summary:
      "مدیریت لیست پرسنل پیمانکار، ثبت درخواست مجوز انجام کار، گزارش شبه‌حادثه، مشاهده دوره‌های آموزشی و بارگذاری مستندات رفع نواقص.",
  },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  hse_manager: {
    viewAll: true,
    createEdit: true,
    approvePermitsAndCapa: true,
    archiveDelete: true,
    exportOfficial: true,
    manageSettingsBackup: true,
  },
  senior_manager: {
    viewAll: true,
    createEdit: false,
    approvePermitsAndCapa: true,
    archiveDelete: false,
    exportOfficial: true,
    manageSettingsBackup: false,
  },
  supervisor: {
    viewAll: true,
    createEdit: true,
    approvePermitsAndCapa: false,
    archiveDelete: false,
    exportOfficial: true,
    manageSettingsBackup: false,
  },
  contractor: {
    viewAll: true,
    createEdit: true,
    approvePermitsAndCapa: false,
    archiveDelete: false,
    exportOfficial: false,
    manageSettingsBackup: false,
  },
};
