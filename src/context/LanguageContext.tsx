import React, { createContext, useState, useContext, useEffect } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextProps {
  lang: Language;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

// A comprehensive Arabic -> English translation dictionary for Al-Huda Electronic Portal
const translationDictionary: Record<string, string> = {
  // Navigation / Sidebar Links
  "الرئيسية": "Dashboard",
  "عن الكلية": "About College",
  "الكادر الوظيفي": "Faculty Members",
  "الرؤية والرسالة": "Vision & Mission",
  "الخدمات": "Services",
  "مهام الشعبة": "Division Tasks",
  "وحدات الشعبة": "Division Units",
  "تسجيل الطلبة": "Student Registration",
  "الاعتماد المؤسسي": "Institutional Accreditation",
  "الإعلانات والأخبار": "News & Announcements",
  "مواقع التواصل الاجتماعي": "Social Media Links",
  "المشرفون والصلاحيات": "Supervisors & Permissions",
  "البحث الشامل": "Global Search",
  "تفاصيل الإعلان": "Announcement Details",
  "الكتب الواردة": "Incoming Mail",
  "الكتب الصادرة": "Outgoing Mail",
  "تسجيل الدخول": "Login",
  "إعدادات المنصة": "Platform Settings",

  // Header & General UI
  "بوابة الهدى الإلكترونية - قسم تكنولوجيا المعلومات": "Al-Huda Electronic Portal - IT Department",
  "بوابة الهدى الإلكترونية": "Al-Huda Electronic Portal",
  "قسم تكنولوجيا المعلومات": "Information Technology Department",
  "شعبة تكنولوجيا المعلومات": "Information Technology Division",
  "كلية الهدى الجامعة": "Al-Huda University College",
  "ابحث عن كتب رسمية، طلبة، تدريسيين...": "Search for official books, students, teachers...",
  "مركز العمليات البرمجية والإشعارات": "Software Operations & Notification Center",
  "مسح الكل": "Clear All",
  "لا توجد تنبيهات نشطة حالياً.": "No active notifications at the moment.",
  "توقيت بغداد": "Baghdad Time",
  "منذ دقائق": "Minutes ago",
  "تأكيد المراجعة": "Confirm Review",
  "إعدادات الكلية": "College Settings",
  "رؤية ورسالة الكلية": "College Vision & Mission",
  "تغيير الرمز السري": "Change Password",
  "تسجيل الخروج": "Logout",
  "تعديل وتغيير الرمز السري الخاص بك": "Change Your Password",
  "الرمز السري الحالي": "Current Password",
  "الرمز السري الجديد": "New Password",
  "تأكيد الرمز السري الجديد": "Confirm New Password",
  "إلغاء الأمر": "Cancel",
  "تأكيد وتغيير الرمز": "Confirm & Change",
  "جلسة زائر": "Guest Session",
  "مشرف نظام": "System Supervisor",
  "المالك الرئيسي": "Primary Owner",
  "غير مسجل": "Guest",
  "الرجاء كتابة الرمز السري الحالي أولاً.": "Please enter your current password first.",
  "الرجاء كتابة الرمز السري الجديد.": "Please enter your new password.",
  "الرجاء تأكيد الرمز السري الجديد.": "Please confirm your new password.",

  // Dashboard / Home View
  "لوحة المدير الذكية والمؤشرات الرقمية": "Smart Dashboard & Digital Indicators",
  "إحصائيات عامة": "General Statistics",
  "بريد وارد غير منجز": "Pending Incoming Mail",
  "إجمالي صادرات القسم": "Total Outgoing Mail",
  "الطلاب المتقدمين": "Applied Students",
  "ملاك الأكاديمي والنشط": "Active Faculty Members",
  "الكتب الصادرة النشطة": "Active Outgoing Mail",
  "الكتب الواردة غير المنجزة": "Pending Incoming Documents",
  "إجمالي الطلاب المسجلين": "Total Registered Students",
  "مرحباً بك": "Welcome",
  "عرض التفاصيل": "View Details",
  "أحدث الإعلانات والأخبار": "Latest News & Announcements",
  "المزيد من التفاصيل": "More Details",
  "الكتب الواردة وعمليات البريد": "Incoming Mail & Operations",
  "الكتب الصادرة الرسمية": "Official Outgoing Mail",
  "إحصائيات المعاملات المنجزة": "Completed Transaction Stats",
  "المشرفون": "Supervisors",
  "الاعتماد الأكاديمي": "Academic Accreditation",
  "سجل الموظفين": "Staff Register",
  "بوابة مدراء اللجنة الامتحانية وموظفي التسجيل": "Exam Committee Directors & Registration Staff Gate",
  "سفرائنا وخريجينا": "Our Alumni & Ambassadors",
  "الخدمات الإلكترونية": "E-Services",
  "الدليل التنظيمي لقسم تكنولوجيا المعلومات": "IT Department Organizational Guide",
  "الخدمات وأنظمة الطلبة": "Services & Student Systems",
  "بوابات الأنظمة الذاتية والتسهيلات الفنية المقدمة للطلاب والملاك.": "Self-service portals and technical facilities for students and faculty.",
  "فتح القسم": "Open Section",
  "الرؤية والرسالة الأكاديمية": "Academic Vision & Mission",
  "شرح مبادئ وقيم وأهداف واستراتيجيات قسمنا لتوطين المعرفة الرقمية.": "Explaining the principles, values, and strategies of our department for digital knowledge.",
  "البحث الشامل والذكي": "Comprehensive & Smart Search",
  "البحث الموحد والفلترة الفورية لجميع السجلات والوثائق الطلابية والأكاديمية.": "Unified search and instant filtering of all student and academic records.",
  "الاعتماد المؤسسي والجودة": "Institutional Accreditation & Quality",
  "متابعة نسب الإنجاز ومؤشرات ومستندات جودة التعليم البرامجي الوطني للاعتماد.": "Monitoring completion rates and national educational quality indicators for accreditation.",
  "تسجيل الطلبة الجدد": "New Student Registration",
  "بوابة تسجيل ومطابقة البيانات والوثائق الرسمية للطلاب الجدد والمقبولين بالقسم.": "Portal for registration and verification of official documents for new/accepted students.",
  "تواصل معنا الآن": "Contact Us Now",
  "وسائل الاتصال وحسابات التواصل الاجتماعي الرسمية وموقع الكلية الجغرافي والإلكتروني.": "Contact methods, official social media accounts, and college location.",
  "مهام ومسؤوليات الشعبة": "Division Tasks & Responsibilities",
  "الدليل الإجرائي واللوائح الحاكمة والمهام الإدارية لشعبة تكنولوجيا المعلومات.": "Procedural guide, governing regulations, and administrative tasks of the IT Division.",
  "وحدات وأقسام الشعبة": "Division Units & Sections",
  "التنظيم الهيكلي التفصيلي للوحدات الفنية والتأمينية التابعة للشعبة.": "Detailed organizational structure of the technical and security units.",
  "روابط مخصصة سريعة للوصول للكلية": "Quick Access Access Links",
  "أرقام كليتنا وإحصائيات النجاح": "Our College Numbers & Success Stats",
  "خريج متميز": "Outstanding Graduate",
  "مدرس وباحث": "Teacher & Researcher",
  "قسم فني وإداري": "Technical & Administrative Section",
  "طالب فعال": "Active Student",
  "تأصيل البناء المؤسسي الأكاديمي الرقمي": "Institutionalizing the Academic Digital Foundation",
  "مرحباً بك في واجهة إدارة وإعدادات بوابة الهدى الإلكترونية": "Welcome to the Al-Huda Portal Administration & Settings Dashboard",
  "أنت تتصفح البوابة كزائر. يرجى تسجيل الدخول لتتمكن من التعديل والمزامنة.": "You are browsing as a guest. Please log in to edit and sync.",
  "مرحباً بك، ": "Welcome, ",
  "لديك كلاً من": "You have both",
  "صلاحيات التحكم الإدارية كاملة": "Full Administrative Control Permissions",
  "مساعد بريد ووارد وصادر": "Mail & Post Assistant",
  "مشرف بمجلس الكلية": "College Council Supervisor",
  "مساعد تسجيل طلبة ومطابقة": "Student Registration Assistant",
  "مشرف جودة التعليم الأكاديمي": "Academic Education Quality Supervisor",

  // Student Registration View
  "بوابة تسجيل بيانات ومطابقة وثائق الطلبة المقبولين": "Registration & Verification Portal for Accepted Students",
  "استمارة تقديم جديدة": "New Registration Form",
  "تتبع حالة الطلب": "Track Application Status",
  "لوحة التحكم والمطابقة": "Verification Dashboard",
  "الاستمارات المعلقة وتدقيق الملفات": "Pending Applications & Document Audit",
  "اسم الطالب الرباعي واللقب": "Student Full Name",
  "المعدل في الدراسة الإعدادية": "High School GPA",
  "رقم الامتحان الوزاري": "Ministerial Exam Roll No",
  "نوع الفرع الدراسي الدراسي الإعدادي": "High School Branch",
  "علمي": "Scientific",
  "أدبي": "Literary",
  "أحيائي": "Biology",
  "تطبيقي": "Applied",
  "مهني": "Vocational",
  "الدراسة": "Shift/Study",
  "صباحي": "Morning Study",
  "مسائي": "Evening Study",
  "البريد الإلكتروني": "Email Address",
  "رقم هاتف الطالب الفعال": "Active Mobile Phone",
  "رقم هاتف ولي الأمر (ساخن ومثبت)": "Guardian Phone",
  "ملاحظات إضافية أو التزامات طبية": "Additional Notes / Medical Status",
  "كود تتبع الطلب التكنولوجي السري المفضل": "Secret Tracking Code Preference",
  "إرسال الاستمارة وتوليد كود التتبع والباركود": "Submit Application & Generate Barcode",
  "أدخل الرقم السري لتتبع حالة قبولك": "Enter Secret Tracking Password",
  "ابحث بكود التتبع أو الرقم الامتحاني": "Search by Tracking Code or Exam Code",
  "بحث وتدقيق": "Search & Audit",
  "حالة الاستمارة الحالية": "Current Application Status",
  "الاسم": "Name",
  "المعدل": "GPA",
  "الفرع": "Branch",
  "التاريخ": "Date",
  "رقم الهاتف": "Phone",
  "تصدير السجل الكامل على هيئة ملف إكسل منسق": "Export complete registry as formatted Excel",
  "تصدير Excel مرتب": "Export Excel",
  "طباعة التقرير": "Print Report",
  "معلومات وتفاصيل الطالب": "Student Details",
  "أكواد المرور والتتبع": "Passcodes & Tracking ID",
  "الاتصال والتواصل": "Contact & Socials",
  "تاريخ التقديم": "Submission Date",
  "حالة الملف والمطابقة والتحكم": "Document Status & Admin Controls",
  "معلق": "Pending",
  "مقبول": "Accepted",
  "مرفوض": "Rejected",
  "تعديل": "Edit",
  "حذف": "Delete",
  "تحديث": "Update",

  // Mail / Book Workflow view
  "منظومة الاتصالات وأرشفة الكتب الرسمية والبريد": "Official Books Communications & Archival Archiving",
  "تسجيل كتاب بريد وارد": "Register Incoming Mail Book",
  "تسجيل كتاب بريد صادر": "Register Outgoing Mail Book",
  "البحث والفلترة المتقدمة": "Advanced Search & Filtering",
  "تفاصيل وموضوع الكتاب": "Book Details & Subject",
  "تاريخ ورود البريد": "Received Date",
  "المعنون إليه والجهة الصادرة": "Addressed To / Issuing Body",
  "رقم كتاب التصدير": "Export Book No",
  "خيارات التحكم بالملف": "File Management Options",
  "منجز": "Completed",
  "قيد الإنجاز": "In Progress",
  "مسودة صادر": "Draft Outgoing",
  "بالانتظار للتدقيق": "Awaiting Verification",
  "صادر مرسل وموثق": "Dispatched & Documented Outgoing",
  "تعديل بيانات الكتاب": "Edit Book details",
  "حفظ التغييرات الإلكترونية": "Save Digital Changes",
  "تحميل المرفق الرسمي": "Download Attachment",
  "لا توجد مستندات مسجلة تطابق فلترك": "No registered documents match your filters",

  // Announcements View
  "لوحة الإعلانات الرسمية والتعميمات الحاكمة بالقسم": "Official IT Announcements & Division Directives",
  "أخبار الكلية والأقسام": "College & Department News",
  "تعميمات إدارية مهمة": "Important Administrative Directives",
  "إعلانات الأنشطة والتدريبات": "Activities & Training Announcements",
  "إضافة تعميم أو خبر جديد": "Create General Announcement / News",
  "عنوان الإعلان الرئيسي": "Announcement Title",
  "المحتوى التفصيلي للإعلان": "Detailed Content",
  "رابط فيسبوك": "Facebook URL Link",
  "رابط إنستغرام": "Instagram URL Link",
  "يرجى تحديد تصنيف الإعلان بدقة": "Please select the announcement category carefully",
  "نشر التعميم": "Post Directive",

  // Staff View
  "الهيكل الأكاديمي والتدريسي بالقسم": "Academic & Faculty Staff Directory",
  "إضافة عضو تدريسي للملاك": "Add Academic Faculty Member",
  "الاسم الكامل للأكاديمي": "Academic Staff Full Name",
  "اللقب العلمي والمنصب": "Scientific Title & Role",
  "التخصص الدقيق والبحثي": "Research Specialization",
  "البريد التكنولوجي المعتمد": "Registered Electronic Mail",
  "سجل المنشورات والبحوث العلمية": "Scientific Research & Publications",
  "الرتبة العلمية الأكاديمية": "Academic Scientific Rank",
  "أستاذ": "Professor",
  "أستاذ مساعد": "Assistant Professor",
  "مدرس": "Lecturer",
  "مدرس مساعد": "Assistant Lecturer",
  "إضافة التدريسي للمنظومة": "Add Staff Member to System",
  "تصفح بملفات الهيئة التدريسية": "Browse Academic Staff Profiles",
  "إجمالي البحوث المعتمدة": "Total Approved Research Papers",

  // Vision Page
  "الرؤية والرسالة والأهداف الاستراتيجية": "Vision, Mission, & Strategic Intent",
  "رؤية الكلية الأساسية": "Core College Vision",
  "رسالة الكلية وأهدافها": "Strategic Mission & Objectives",
  "مبادئنا الأساسية الأربعة": "Our 4 Core Values",
  "الريادة التقنية": "Technical Pioneering",
  "الجودة الأكاديمية": "Academic Quality",
  "بيئة تعليمية جاذبية": "Attractive Learning Environment",
  "المسؤولية الإنسانية": "Human Responsibility",

  // Accreditation / Quality Control View
  "منظومة ضمان جودة التعليم والاعتماد البرامجي": "Educational Quality Assurance & Accreditation System",
  "المعاير الإجرائية الثمانية للاعتماد الوطني": "Our 8 Quality Accreditation Standards",
  "تحديث نسب الإنجاز": "Update Quality Ratios",
  "إرفاق مستندات الجودة": "Upload QA Evidence Documentation",
  "تم استيفاء المعيار": "Standard Accomplished & Satisfied",
  "الاستيفاء جزئي للرتب": "Partially Accomplished & Satisfied",
  "غير مستوفٍ حتى الآن": "Not Yet Accomplished & Satisfied",

  // Services View
  "بوابة الخدمات والأنظمة الذاتية للطلبة والملاك الأكاديمي": "Self-Service Portals & Digital Systems for Students & Faculty",
  "الأنظمة النشطة": "Active Systems",
  "الدعم الفني والشكاوى البرمجية المباشرة": "Technical Support Tickets & Direct Inquiries",
  "تقديم تذكرة دعم مالي أو تقني أو إداري": "Open Support Ticket (Financial, Technical, or Admin)",
  "موضوع الشكوى المقترحة": "Support Subject / Category",
  "البريد للإبلاغ بأية مستجدات": "Email for updates",
  "إرسال تذكرة الدعم والملف": "Submit Ticket & Documents",
  "أحدث تذاكر الدعم الساخنة بالبوابة": "Active Support Tickets Portal Queue",

  // Login View
  "بوابة تسجيل الدخول المركزية": "Central Login Management Gate",
  "البريد الإلكتروني للإدارة": "Administrator Registered Email",
  "كلمة المرور": "Secret Password",
  "تسجيل الدخول الآمن": "Secure Admin Login",
  "خطأ بالدفع أو البيانات غير صحيحة": "Authentication error or incorrect credentials",

  // General buttons and fields
  "حفظ": "Save",
  "إرسال": "Submit",
  "الرجوع": "Back",
  "رجوع": "Back",
  "حفظ التغييرات": "Save Changes",
  "الرجوع للرئيسية": "Back to Home",
  "تأكيد": "Confirm",
  "إلغاء": "Cancel",
  "اسم المستخدم": "Username",
  "مرحباً بك: ": "Welcome: ",
  "مصادقة الدخول والولوج للوحة التدقيق": "Authenticate & Log In to Verification Board",
  "تسجيل الخروج الآمن": "Secure Logout",
  "بوابة المشرفين": "Supervisors Control Panel",
  "ترقية": "Upgrade",
  "تعديل الملف": "Edit File",
  "المحافظة": "Governorate",
  "الجنس": "Gender",
  "الميلاد": "Date of Birth",
  "القائمة الرئيسية": "Main Menu",
  "المستندات": "Documents",
  "الحساب": "Account",
  "العام الدراسي": "Academic Year",
  "العام الدراسي:": "Academic Year:",
  "التسجيل الإلكتروني مفعل": "Electronic Registration Active",
  "التسجيل الإلكتروني مغلق": "Electronic Registration Closed",
  "الادمن الرئيسي (المالك)": "Primary Admin (Owner)",
  "مشرف معتمد": "Authorized Supervisor",
  "مساعد إداري": "Administrative Assistant",
  "تسجيل الخروج الرسمي": "Official Logout",
  "زائر أكاديمي غير موثق": "Guest Visitor",
  "صلاحيات تصفح محدودة": "Limited read-only access",
  "تسجيل دخول الموظفين": "Staff Login",
  "نظام الهدى الأكاديمي الشامل v1.4": "Al-Huda Comprehensive Academic System v1.4",
  "بوابة الإدارة الإلكترونية": "Electronic Administration Portal",
  "تعديل هوية البوابة والشعار ✏️": "Edit Identity & Logo ✏️",
  "العنوان الرئيسي:": "Main Title:",
  "العنوان الفرعي:": "Sub Title:",
  "رابط صورة الشعار / إيموجي:": "Logo URL / Emoji:",
  "رابط مباشر أو إيموجي": "Direct URL or Emoji",
  "تحميل صورة": "Upload Image",
  "يرجى ارفاق ملف صورة (PNG, JPG, JPEG)": "Please attach an image file (PNG, JPG, JPEG)",
  "حدث خطأ تكنولوجي أثناء حفظ الإعدادات.": "A technical error occurred while saving settings.",
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('huda_lang') as Language;
    if (saved === 'en') {
      document.cookie = "googtrans=/ar/en; path=/";
      document.cookie = "googtrans=/ar/en; path=/; domain=" + window.location.hostname;
    }
    return saved || 'ar';
  });

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      localStorage.setItem('huda_lang', next);
      
      if (next === 'en') {
        document.cookie = "googtrans=/ar/en; path=/";
        document.cookie = "googtrans=/ar/en; path=/; domain=" + window.location.hostname;
      } else {
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=" + window.location.hostname;
      }

      window.location.reload();
      return next;
    });
  };

  const t = (key: string): string => {
    if (lang === 'ar') return key;
    // Exact match in dictionary
    if (translationDictionary[key]) {
      return translationDictionary[key];
    }
    // Deep fallback or look for substring replacements in long texts
    let processedText = key;
    for (const [ar, en] of Object.entries(translationDictionary)) {
      if (processedText === ar) {
        return en;
      }
    }
    return processedText;
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  // Apply visual styling/classes dynamically to the whole page
  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    if (lang === 'en') {
      document.body.classList.add('lang-en');
      document.body.classList.remove('lang-ar');
    } else {
      document.body.classList.add('lang-ar');
      document.body.classList.remove('lang-en');
    }
  }, [lang, dir]);

  // Handle Google Translate custom script injection and style adjustments
  useEffect(() => {
    const styleId = 'google-translate-custom-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.innerHTML = `
        /* Hide Google Translate top bar and popups */
        .skiptranslate, .goog-te-banner-frame, #goog-gt-tt, .goog-te-balloon-frame, .goog-te-menu-value {
          display: none !important;
        }
        body {
          top: 0px !important;
        }
        /* Custom translations overrides if any */
        font-family: inherit !important;
      `;
      document.head.appendChild(style);
    }

    if (lang === 'en') {
      // Ensure the container exists
      let translateCont = document.getElementById('google_translate_element');
      if (!translateCont) {
        translateCont = document.createElement('div');
        translateCont.id = 'google_translate_element';
        translateCont.style.display = 'none';
        document.body.appendChild(translateCont);
      }

      // Prepare Google Translate callback
      (window as any).googleTranslateElementInit = () => {
        new (window as any).google.translate.TranslateElement({
          pageLanguage: 'ar',
          includedLanguages: 'en',
          layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
          autoDisplay: false
        }, 'google_translate_element');
      };

      // Add Translate Library
      if (!document.getElementById('google-translate-script')) {
        const script = document.createElement('script');
        script.id = 'google-translate-script';
        script.type = 'text/javascript';
        script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        document.body.appendChild(script);
      }
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, setLang, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
