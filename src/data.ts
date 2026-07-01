import { 
  SiteSettings, 
  IncomingDocument, 
  OutgoingDocument, 
  StudentRegistration, 
  AccreditationStandard, 
  StaffMember, 
  Announcement, 
  SystemNotification,
  SupportTicket,
  Supervisor
} from './types';

export const initialSettings: SiteSettings = {
  portalTitle: "بوابة تكنولوجيا المعلومات والإدارة - كلية الهدى الجامعة",
  deptName: "قسم تكنولوجيا المعلومات",
  deanName: "أ. د. رياض جبار السوداني",
  academicYear: "2025 - 2026",
  isActiveRegistration: true,
  themeColor: "blue",
  logoUrl: "",
  bannerUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200",
  bannerOpacity: 60,
  isBannerAnimated: true,
  textColorPrimary: "#e2e8f0",
  textColorHeaders: "#ffffff",
  textColorAccent: "#10b981",
  socialWebsite: "https://huda-univ.edu.iq",
  socialFacebook: "https://facebook.com/hudauniversity",
  socialInstagram: "https://instagram.com/hudauniversity",
  socialLinkedin: "https://linkedin.com",
  socialWhatsapp: "https://wa.me/964000000000",
  socialYoutube: "https://youtube.com",
  socialTelegram: "https://t.me/hudauniversity",
  footerEmail: "it@uoalhuda.edu.iq",
  footerAddress: "العراق - الانبار - الرمادي",
  footerMapUrl: "https://maps.google.com/?q=كلية+الهدى+الجامعة+الرمادي",
  footerAboutText: "نظام إدارة المعاملات والمخاطبات الرسمية والخدمات الأكاديمية المتطورة. صُممت المنصة لتوفير أحدث بيئة عمل رقمية تخدم الطلبة وأعضاء الكادر التدريسي.",
  visionText: "الريادة والتميز محلياً وإقليمياً في نيل الاعتبارات البرامجية، وتقديم تعليم تقني رصين وبحث علمي متقدم في مجال تقنيات الحاسوب والبرمجة المتقدمة للارتقاء بالعملية التعليمية والخدمية وتذليل الصعاب المعرفية والتقنية لتخريج جيل منافس ومبتكر في ريادة الأعمال وصناعة القرار الإلكتروني.",
  missionText: "نسعى في شعبة تكنولوجيا المعلومات والاتصالات لتقديم بيئة عمل متميزة وخدمات رقمية رصينة تدعم الكلية والطلبة والكادر الأكاديمي، عبر تبني معايير الكفاءة المعرفية والتقنية العالية في الأنظمة السحابية والسيبرانية وشبكات الاتصال وترقية النزاهة والعمل المؤسسي المواكب للتطوير المستمر.",
  objectivesData: [
    { 
      id: 'obj-1', 
      title: 'التحصيل الأكاديمي الرصين', 
      desc: 'تحديث وتطوير المناهج والأنظمة الدراسية باستمرار لتلاءم التطور التكنولوجي السريع في لغات البرمجة وشبكات الجيل الخامس وإنترنت الأشياء.' 
    },
    { 
      id: 'obj-2', 
      title: 'بيئة الممارسة والخبرة', 
      desc: 'تجهيز وتطوير المختبرات العلمية بأحدث الحواسيب واللوحات التفاعلية والبرامج المساندة لتطبيق الدراسات النظرية وممارستها في لجان متطورة.' 
    },
    { 
      id: 'obj-3', 
      title: 'ريادة النتاج والبحث العلمي', 
      desc: 'تشجيع الكوادر التدريسية الأكاديمية والطلبة لترقية رصانة البحوث العلمية ونشرها في مستويات Scopus ومجلات الترقيات العلمية العالمية.' 
    },
    { 
      id: 'obj-4', 
      title: 'الشراكة الخدمية التنموية', 
      desc: 'إقامة المؤتمرات التقنية وسبل التدريب والتعليم المستمر لنهضة المجتمع وصيانة مهارات ومكتسبات الكوادر الإدارية بالمؤسسات.' 
    }
  ],
  divisionTasksData: [
    {
      id: 'task-1',
      title: 'صيانة البنية التحتية والشبكات',
      desc: 'إدارة وصيانة شبكات الكلية السلكية واللاسلكية، وتأمين اتصال مستقر وسريع بجميع الأقسام والقاعات الدراسية.'
    },
    {
      id: 'task-2',
      title: 'إدارة الأنظمة والبرمجيات الأكاديمية',
      desc: 'تطوير وتحديث منصة الكلية الإلكترونية، ومتابعة تفعيل منصات التعليم الإلكتروني وأنظمة تسجيل وقبول الطلبة.'
    },
    {
      id: 'task-3',
      title: 'الحماية والأمن السيبراني والبنية السحابية',
      desc: 'تطبيق سياسات الأمان الرقمي وحماية قواعد البيانات من الاختراق، مع أرشفة وتأمين حسابات التدريسيين والطلبة.'
    },
    {
      id: 'task-4',
      title: 'الدعم الفني والاستشارات الرقمية',
      desc: 'مرافقة الكوادر الأكاديمية والموظفين بالدعم اليومي، وحل المشكلات البرمجية وبناء ورش تأهيلية للتحول الرقمي.'
    }
  ],
  siteBgUrl: "",
  siteBgOpacity: 30,
  footerBgUrl: "",
  footerBgOpacity: 20,
  videoBgUrl: "",
  videoBgOpacity: 30,
  isVideoBgEnabled: false,
  statsCurrentStudents: 852,
  statsGraduates: 1420,
  statsTechAdmin: 45,
  statsTeachers: 112,
  statsSectionTitle: "الإحصائيات العامة للقسم",
  statsSectionSubtitle: "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة",
  statsCurrentStudentsLabel: "الالتحاق والطلبة الحاليين",
  statsCurrentStudentsDesc: "دراسات المرحلة المسرّعة والمسائية",
  statsGraduatesLabel: "سجل الخريجين",
  statsGraduatesDesc: "سجل الدفعات الحاصلة على البكالوريوس",
  statsTechAdminLabel: "الفنيين والاداريين",
  statsTechAdminDesc: "الكوادر التقنية ووحدة الصيانة والادارة",
  statsTeachersLabel: "التدريسيين والملاك الأكاديمي",
  statsTeachersDesc: "أعضاء الهيئة والأساتذة والمحاضرين",
  loginRightTitle: "كلية الهدى الجامعة",
  loginRightSubtitle: "شعبة تكنولوجيا المعلومات والاتصالات",
  loginRightQuote: "نسعى لبناء معهد رائد عالمياً بأيدي كوادر تتميز بالرصانة العلمية والنزاهة الإجرائية، ونكرّس جهودنا لتسهيل تدفق المعلومات إدارياً وأكاديمياً للارتقاء بوطننا الحبيب.",
  loginRightCite: "— مجلس عمادة الهيئة الأكاديمية",
  loginRightBgUrl: "",
  loginRightBgOpacity: 15,
  loginLogoType: "text",
  loginLogoText: "H",
  loginLogoUrl: "",
  loginLogoSize: 48,
  sidebarLogoSize: 40,
  dashboardLogoSize: 80,
  hideLogoBackgrounds: true,
  loginLeftTitle: "تسجيل دخول المشرفين والمدراء",
  loginLeftDesc: "يرجى تسجيل الدخول للتحكم بالصلاحيات وأرشفة المعاملات",
  loginGoogleBtnText: "تسجيل الدخول السريع عبر حساب Google المعتمد",
  loginDirectLabel: "أو استخدام البريد المباشر",
  loginFooterText: "بوابة الإدارة المتكاملة v1.4 • جميع الحقوق محفوظة © 2026",
  isSoundEnabled: true
};

export const initialIncomingDocuments: IncomingDocument[] = [
  {
    id: "inc-1",
    bookNo: "و-ت-5432",
    sender: "وزارة التعليم العالي والبحث العلمي - دائرة الدراسات والتخطيط",
    receivedDate: "2026-05-15",
    subject: "الخطة الدراسية المحدثة للعام الدراسي المقادم واعتماد مسار بولونيا",
    status: "in_progress",
    priority: "very_urgent",
    assignedTo: "أ.م.د. علي حسن الخفاجي",
    description: "الإجراء المطلوب: مراجعة المناهج الدراسية لقسم تقنيات هندسة الحاسوب لمطابقتها مع المعايير وتثبيت الملاحظات."
  },
  {
    id: "inc-2",
    bookNo: "ر-ج-1049",
    sender: "رئاسة كلية الهدى الجامعة - قسم الضمان الأكاديمي والتحسين المستمر",
    receivedDate: "2026-05-18",
    subject: "متابعة متطلبات التقييم الذاتي من أجل الاعتمادية البرامجية",
    status: "pending",
    priority: "urgent",
    assignedTo: "م. حسنين كامل الياسري",
    description: "المطلوب تزويد شعبة الجودة بتقرير إنجاز المعاير الرابع والسابع في أسرع وقت."
  },
  {
    id: "inc-3",
    bookNo: "و-أ-882",
    sender: "وزارة التعليم العالي والبحث العلمي - شعبة شؤون الطلبة",
    receivedDate: "2026-05-20",
    subject: "ضوابط الانتقال والاستضافة للعام الدراسي الجديد 2026/2027",
    status: "completed",
    priority: "normal",
    assignedTo: "السيد مسجل القسم",
    description: "تم استلام الضوابط وتعميمها على طلبة القسم والعمل بموجبها في ملفات التسجيل."
  }
];

export const initialOutgoingDocuments: OutgoingDocument[] = [
  {
    id: "out-1",
    bookNo: "ق-ح-401",
    recipient: "شعبة التسجيل المركزي - كلية الهدى الجامعة",
    sentDate: "2026-05-12",
    subject: "قائمة بأسماء الطلبة المباشرين في المجموعات المسائية والصباحية للفصل الثاني",
    status: "sent",
    description: "مرفق طيه القوائم المعتمدة والموقعة من رئيس القسم."
  },
  {
    id: "out-2",
    bookNo: "ق-ح-402",
    recipient: "وزارة التعليم العالي - لجنة خبراء تخصصات هندسة الحاسوب",
    sentDate: "2026-05-17",
    subject: "مقترح تحديث مختبرات هندسة البرمجيات والشبكات السحابية الذكية",
    status: "pending_approval",
    description: "تم تقديم الطلب بانتظار تصديق العمادة وإرساله رسمياً عبر الوزارة."
  },
  {
    id: "out-3",
    bookNo: "ق-ح-403",
    recipient: "عمادة كلية الهدى - شعبة الموارد البشرية والرواتب",
    sentDate: "2026-05-22",
    subject: "كشف بساعات التدريسيين للمحاضرات الخارجية للأقسام المسائية",
    status: "draft",
    description: "مسودة تقرير شهر أيار 2026 بانتظار تدقيق منسق القسم."
  }
];

export const initialStudents: StudentRegistration[] = [
  {
    id: "std-1",
    name: "مصطفى أحمد عبد الرضا التميمي",
    examRollNo: "202611940129",
    gpa: 87.45,
    branch: "scientific",
    email: "mustafa.ahmed@example.com",
    phone: "07701234567",
    shift: "morning",
    status: "accepted",
    registrationDate: "2026-05-10",
    notes: "تمت مطابقة الوثائق المدرسية بالكامل وصحة الصدور مكتملة."
  },
  {
    id: "std-2",
    name: "فاطمة حيدر جاسم الموسوي",
    examRollNo: "202621940562",
    gpa: 92.15,
    branch: "biology",
    email: "fatima.h@example.com",
    phone: "07809876543",
    shift: "morning",
    status: "accepted",
    registrationDate: "2026-05-11"
  },
  {
    id: "std-3",
    name: "كرار عبد الكريم حسن المياحي",
    examRollNo: "202611940984",
    gpa: 76.80,
    branch: "applied",
    email: "karrar.ak@example.com",
    phone: "07505554433",
    shift: "evening",
    status: "pending",
    registrationDate: "2026-05-19",
    notes: "بانتظار جلب كتاب تأييد تخرج من الإعدادية وسند الكفالة المالية."
  },
  {
    id: "std-4",
    name: "رند عمار قاسم الخالدي",
    examRollNo: "202621941203",
    gpa: 81.30,
    branch: "scientific",
    email: "rand.k@example.com",
    phone: "07718882200",
    shift: "evening",
    status: "pending",
    registrationDate: "2026-05-20"
  },
  {
    id: "std-5",
    name: "عمر علاء الدين فاروق الجبوري",
    examRollNo: "202611943485",
    gpa: 64.90,
    branch: "vocational",
    email: "omar.alaa@example.com",
    phone: "07901112233",
    shift: "evening",
    status: "rejected",
    registrationDate: "2026-05-18",
    notes: "المعدل دون الحد الأدنى المطلوب للقبول في أقسام الهندسة التقنية."
  }
];

export const initialAccreditationStandards: AccreditationStandard[] = [
  {
    id: 1,
    title: "Institution Strategy",
    titleAr: "المعيار الأول: إستراتيجية المؤسسة التعليمية وخطتها التنفيذية",
    weight: 10,
    progress: 90,
    status: "satisfied",
    requirements: [
      "صياغة الرؤية والرسالة والأهداف البرامجية للقسم بشكل واضح ومصادق عليها",
      "وجود خطة استراتيجية منسجمة مع خطة الكلية والجامعة ومتاحة للجميع",
      "إشراك الأطراف المعنية (التدريسيين، الطلبة، سوق العمل) في صياغة الخطط وتحديثها",
      "آلية دورية لقياس وتحديث الغايات الاستراتيجية والبرامجية وتحسين الأداء"
    ],
    evidenceFiles: [
      { id: "ev-1", name: "التقرير الإستراتيجي لقسم تكنولوجيا المعلومات 2026.pdf", date: "2026-02-10" },
      { id: "ev-2", name: "محضر اجتماع الهيئة العامة للمصادقة على الرؤية.pdf", date: "2026-03-01" }
    ]
  },
  {
    id: 2,
    title: "Governance & Administration",
    titleAr: "المعيار الثاني: الحوكمة والإدارة والمؤسسة التنظيمية",
    weight: 12,
    progress: 80,
    status: "satisfied",
    requirements: [
      "وجود هيكل تنظيم إداري مرن يوضح الصلاحيات للأقسام والشعب والوحدات التابعة",
      "توافر موظفين وإداريين كافيين وذوي كفاءة لإدارة الأنشطة والمهام التقنية للقسم",
      "تطبيق أنظمة الحوكمة الإلكترونية وإدارة البيانات والوثائق بشكل آمن ورقمي",
      "التزام الكادر الإداري بضوابط التدقيق الذاتي والشفافية في اتخاذ القرار"
    ],
    evidenceFiles: [
      { id: "ev-3", name: "الهيكل التنظيمي المعتمد والملاك الوظيفي الموزع.pdf", date: "2026-01-15" }
    ]
  },
  {
    id: 3,
    title: "Financial & Material Resources",
    titleAr: "المعيار الثالث: الموارد المالية والمادية والبيئة الدراسية",
    weight: 14,
    progress: 75,
    status: "partially_satisfied",
    requirements: [
      "توفر ميزانية تشغيلية واستثمارية كافية لتأمين متطلبات المختبرات والتعليم",
      "سعة القاعات الدراسية وملائمتها لشروط التهوية والإضاءة وتوافر وسائل العرض التفاعلية",
      "تجهيزات السلامة والدفاع المدني وصيانة المنظومات الكهربائية وتدابير الحماية والإنقاذ",
      "وجود مساحات خضراء، ومكتبات ورقية، ومناطق استراحة كافية لمنتسبي وطلبة القسم"
    ],
    evidenceFiles: [
      { id: "ev-4", name: "تقرير كشف الصيانة ومعدات السلامة المهنية لشعبة الدفاع المدني.pdf", date: "2026-04-12" }
    ]
  },
  {
    id: 4,
    title: "Teaching Faculty",
    titleAr: "المعيار الرابع: أعضاء الهيئة التدريسية والكادر المساند",
    weight: 12,
    progress: 85,
    status: "satisfied",
    requirements: [
      "تحقيق النصاب والملاك القياسي في تدريسيي الاختصاص من حملة الشهادات العليا",
      "التوزيع الأمثل للأعضاء بين الرتب العلمية (أستاذ ومساعد ومدرس ومدرس مساعد)",
      "برامج التنمية الأكاديمية والمهنية وورش العمل الدورية لتحديث قدرات التدريسي التقنية",
      "معدلات التقييم السنوي والبحوث العلمية المنشورة وتفاعل التدريسيين خارجيا"
    ],
    evidenceFiles: [
      { id: "ev-5", name: "ملخص السير الذاتية لأعضاء الهيئة التدريسية والألقاب العلمية.pdf", date: "2026-03-20" }
    ]
  },
  {
    id: 5,
    title: "Curricula",
    titleAr: "المعيار الخامس: المناهج الدراسية والحقائب التعليمية",
    weight: 15,
    progress: 70,
    status: "partially_satisfied",
    requirements: [
      "مناهج تتوافق مع توصيات لجان الخبراء ونظام بولونيا ومدروسة لسد فجوات سوق العمل",
      "التزام تام بتحديث الحقيبة التدريسية والخطط الأسبوعية وتزويد الطلاب بالكتب والمنهجيات",
      "ساعات التدريب العملي المبرهنة وأثره في تعزيز تخصص هندسة وتقنيات الحاسوب",
      "تطبيق أنظمة التقويم للطلبة والمشروع الأكاديمي لطلبة الصف المنتهي"
    ],
    evidenceFiles: [
      { id: "ev-6", name: "كتاب لجنة الخبراء وحقائب المقررات الدراسية للمراحل الأربعة.pdf", date: "2026-04-05" }
    ]
  },
  {
    id: 6,
    title: "Students",
    titleAr: "المعيار السادس: الطلبة وسياسات القبول والأنشطة",
    weight: 12,
    progress: 85,
    status: "satisfied",
    requirements: [
      "وضوح آلية التسجيل والقبول والانتقال بضوابط منشورة ومعممة الكترونياً وسنوياً",
      "توفير الإرشاد التربوي والمهني والصحي والنفسي ومتابعة حالات الغياب والتلكؤ",
      "إقامة المعارض والمسابقات التقنية والعملية لتوفير الحوافز والابتكار للطلبة",
      "آلية قياس رضا الطلبة عن البيئة التعليمية والخدمات المتاحة"
    ],
    evidenceFiles: [
      { id: "ev-7", name: "دليل الإرشاد والمساقات السنوية للطلبة المباشرين والخريجين.pdf", date: "2025-11-12" }
    ]
  },
  {
    id: 7,
    title: "Scientific Research",
    titleAr: "المعيار السابع: البحث العلمي والنتاج الأكاديمي",
    weight: 15,
    progress: 60,
    status: "partially_satisfied",
    requirements: [
      "ميزانية وخطط مخصصة لدعم البحوث العلمية ونشرها في المجلات العالمية (Scopus, Clarivate)",
      "تعزيز المساهمة في المؤتمرات الدولية والبحوث التطبيقية الملبية لمشاكل تقنية محلية",
      "إشراك طلبة المراحل الرابعة في مشاريع بحثية وتطبيقية تحاكي مشاريع ريادة الأعمال",
      "سجل متكامل للنشاط البحثي لتدريسيي القسم مع استشهادات هيرش"
    ],
    evidenceFiles: [
      { id: "ev-8", name: "سجل البحوث المنشورة والمستوعبات المعتمدة لمنتسبي قسم الحاسوب.pdf", date: "2026-05-02" }
    ]
  },
  {
    id: 8,
    title: "Community Service",
    titleAr: "المعيار الثامن: خدمة المجتمع والتعاون المدني والمهني",
    weight: 10,
    progress: 88,
    status: "satisfied",
    requirements: [
      "تنظيم دورات تدريبية مجانية للمجتمع المحلي والموظفين الحكوميين حول أساسيات تكنولوجيا المعلومات",
      "إقامة ندوات تثقيفية للشباب والمدارس حول مخاطر الأمن السيبراني وطرق الحماية الرقمية",
      "توقيع مذكرات تفاهم علمية مع المعاهد والنقابات والشركات لتدريب الطلبة ميدانياً",
      "الاستشارات الهندسية والتقنية والبرمجية المجانية للمؤسسات الحكومية والبلدية"
    ],
    evidenceFiles: [
      { id: "ev-9", name: "تقرير الدورات وأنشطة خدمة المجتمع والتدريب الخارجي لعام 2025.pdf", date: "2026-05-15" }
    ]
  }
];

export const initialStaff: StaffMember[] = [
  {
    id: "stf-1",
    name: "أ. د. رياض جبار السوداني",
    title: "رئيس القسم وأستاذ الذكاء الاصطناعي ومعالجة الإشارات الرقمية",
    specialty: "معالجة الصور الطبية وأنظمة التعرف الذكي",
    email: "riyadh.jabar@uoalhuda.edu.iq",
    phone: "+964 772 104 2933",
    scientificRank: "professor",
    publicationsCount: 42,
    hireDate: "2018-09-01",
    imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=256"
  },
  {
    id: "stf-2",
    name: "أ. م. د. علي حسن الخفاجي",
    title: "معاون رئيس القسم ومقرر الدراسات الصباحية",
    specialty: "أمن الشبكات والتشفير المتقدم وشبكات الجيل الخامس",
    email: "ali.hasan@uoalhuda.edu.iq",
    phone: "+964 780 443 1120",
    scientificRank: "assistant_professor",
    publicationsCount: 28,
    hireDate: "2019-10-01",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256"
  },
  {
    id: "stf-3",
    name: "م. حسنين كامل الياسري",
    title: "مدرس مادة هندسة برمجيات والأنظمة الموزعة",
    specialty: "الحوسبة السحابية وبنية الحاويات والشركيات متعددة المستويات",
    email: "hasaneen.k@uoalhuda.edu.iq",
    phone: "+964 750 999 1234",
    scientificRank: "lecturer",
    publicationsCount: 14,
    hireDate: "2021-02-15",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256"
  },
  {
    id: "stf-4",
    name: "م. م. مريم جعفر شمس الدين",
    title: "مدرس مساعد في مختبرات المعالجات الدقيقة والربط البيني",
    specialty: "إنترنت الأشياء والنظم المدمجة والأتمتة الصناعية",
    email: "maryam.j@uoalhuda.edu.iq",
    phone: "+964 771 229 8833",
    scientificRank: "assistant_lecturer",
    publicationsCount: 5,
    hireDate: "2022-09-01",
    imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256"
  },
  {
    id: "stf-5",
    name: "م. م. أحمد ضياء عبد الهادي",
    title: "مقرر الدراسات المسائية ومدرس تراكيب لغات البرمجة والبيانات",
    specialty: "أمن نظم التشغيل وبنيات قواعد البيانات الكبيرة وتصميم الويب",
    email: "ahmed.dhiaa@uoalhuda.edu.iq",
    phone: "+964 782 555 6070",
    scientificRank: "assistant_lecturer",
    publicationsCount: 9,
    hireDate: "2021-09-15"
  }
];

export const initialAnnouncements: Announcement[] = [
  {
    id: "ann-1",
    title: "جدول الامتحانات النهائية النظرية (الفصل الثاني) لجميع المراحل الدراسية",
    content: "إلى كافة طلبتنا الأعزاء في قسم تقنيات هندسة الحاسوب، تنسب إصدار جدول الامتحانات النهائية للفصل الدراسي الثاني للعام الدراسي 2025/2026. ندعو طلبتنا للإلتزام الكامل بالزي الموحد، وجلب هوية الطالب الامتحانية، والمباشرة في التواجد في القاعات فبل نصف ساعة من موعد الامتحان البالغ في الساعة 9:00 صباحاً. نتمنى للجميع دوام النجاح والموفقية.",
    date: "2026-05-22",
    category: "students",
    imageUrl: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "ann-2",
    title: "تمديد وتفعيل فترة التسجيل الإلكتروني المسبق للطلبة الجدد عبر البوابة",
    content: "نظراً لكثافة الإقبال ورغبة وزارة التعليم العالي والبحث العلمي بإفساح المجال لجميع طلبتنا الأعزاء، تعلن عمادة الكلية بالاشتراك مع قسم تقنيات هندسة الحاسوب عن تمديد قنوات التسجيل والمطابقة الإلكترونية المسبقة عبر بوابتنا الإلكترونية. يرجى التقديم وملء استمارة تسجيل الطالب وصورة الوثيقة المدرسية للتأكد ومراجعة الحالة رقمياً.",
    date: "2026-05-20",
    category: "general",
    imageUrl: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "ann-3",
    title: "ورشة عمل علمية للتدريسيين حول متطلبات إدراج البحوث في Scopus و Clarivate",
    content: "تقام في أروقة قاعة المناقشات الكبرى بالقسم وتحت رعاية رئيس قسم الحاسوب، ورشة عمل تخصصية موسعة للهيئة التدريسية بعنوان 'منهجية اختيار المجلات العلمية وضمان جودة تصنيف الرصانة العالمية لترقية التدريسي والارتقاء بمعايير الجودة والاعتمادية الوطنية لضمان متطلبات البحث العلمي'. يرجى الحضور والتواجد لجميع كوادر ومقرري القسم.",
    date: "2026-05-18",
    category: "staff",
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600"
  }
];

export const initialNotifications: SystemNotification[] = [
  {
    id: "not-1",
    title: "بريد رسمي صادر معلق بحاجة لمصادقة",
    message: "الكتاب الصادر رقم ق-ح-402 الموجه للمجلس الاستشاري بحاجة لمراجعة المدير أو رئيس القسم والموافقة الإلكترونية عليه للارسال.",
    date: "2026-05-22T10:00:00Z",
    isRead: false,
    type: "warning"
  },
  {
    id: "not-2",
    title: "تسجيل طلبة جديد قيد المراجعة",
    message: "قام الطالب كرار عبد الكريم حسن بالتسجيل عبر النافذة الإلكترونية. يرجى مراجعة تفاصيل وعدد معدله ومباشرته.",
    date: "2026-05-19T14:30:00Z",
    isRead: false,
    type: "info"
  },
  {
    id: "not-3",
    title: "إنجاز العمل على المعيار الأول للاعتماد",
    message: "تم تحديث خطة التقييم والاعتمادية للمعيار الأول لتصل إلى نسبة 90% مستوفية، جاهزة للتدقيق والطباعة.",
    date: "2026-05-10T09:00:00Z",
    isRead: true,
    type: "success"
  }
];

export const initialTickets: SupportTicket[] = [
  {
    id: "tkt-1",
    requesterName: "الحسين علي مكي التغلبي",
    role: "student",
    type: "طلب وثيقة تخرج",
    subject: "طلب تأييد تخرج باللغة الانجليزية للدراسات العليا",
    description: "أرجو تزويدي بوثيقة تخرج مع الدرجات للمراحل الأربعة باللغة الإنكليزية معنونة إلى دائرة البعثات والعلاقات الثقافية لغرض التقديم على بعثة دراسية في بريطانيا.",
    date: "2026-05-20",
    status: "in_progress"
  },
  {
    id: "tkt-2",
    requesterName: "أ.م.د. علي حسن الخفاجي",
    role: "staff",
    type: "تقديم طلب إجازة",
    subject: "طلب إجازة اعتيادية لمدة يومين لغرض السفر للمشاركة في مؤتمر علمي",
    description: "أرجو الموافقة الأكاديمية على منحي إجازة للمدة من 24 إلى 25 أيار نظراً لتقديم ورقة عمل بحثية مقبولة في المؤتمر التقني الدولي للشبكات في بغداد.",
    date: "2026-05-21",
    status: "pending"
  },
  {
    id: "tkt-3",
    requesterName: "سجاد فلاح جاسم المعموري",
    role: "student",
    type: "طلب وثيقة تخرج",
    subject: "وثيقة تخرج باللغة العربية بدون درجات",
    description: "مرحباً، أحتاج إلى تأييد تخرج باللغة العربية لتسليمه إلى نقابة المهندسين العراقية لغرض نيل الهوية النقابية الرسمية.",
    date: "2026-05-15",
    status: "resolved"
  },
  {
    id: "tkt-4",
    requesterName: "م.م. أحمد ضياء عبد الهادي",
    role: "staff",
    type: "صيانة أجهزة ودعم برمجيات",
    subject: "طلب فحص وصيانة جهاز العرض التفاعلي في مختبر 3 للشبكات والإنترنت",
    description: "هناك مشكلة في إشارة الألوان لجهاز البروجكتر وتوقف جزئي للبلوتوث المدمج بالسبورة التفاعلية مما يعرقل إلقاء المحاضرات العملية.",
    date: "2026-05-19",
    status: "in_progress"
  }
];

export const initialSupervisors: Supervisor[] = [
  {
    id: "sup-owner",
    name: "م. تكنولوجيا المعلومات (المالك)",
    email: "wa2020hab@gmail.com",
    username: "admin_it",
    role: "primary_admin",
    status: "active",
    permissions: {
      manageDocuments: true,
      manageStudents: true,
      manageStaff: true,
      manageSettings: true,
      manageSupervisors: true
    },
    addedDate: "2026-01-10"
  },
  {
    id: "sup-1",
    name: "أ.د. حيدر الهدى (رئيس قسم)",
    email: "dr.haidar@alhuda.edu.iq",
    username: "dr_haidar",
    role: "supervisor",
    status: "active",
    permissions: {
      manageDocuments: true,
      manageStudents: true,
      manageStaff: true,
      manageSettings: false,
      manageSupervisors: false
    },
    addedDate: "2026-02-15"
  },
  {
    id: "sup-2",
    name: "م.م. سارة جاسم (تسجيل وارد)",
    email: "sara.j@alhuda.edu.iq",
    username: "sara_j",
    role: "assistant",
    status: "active",
    permissions: {
      manageDocuments: true,
      manageStudents: true,
      manageStaff: false,
      manageSettings: false,
      manageSupervisors: false
    },
    addedDate: "2026-03-24"
  }
];

