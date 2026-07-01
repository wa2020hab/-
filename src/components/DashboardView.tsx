import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  ArrowUpRight,
  Activity,
  Megaphone,
  GraduationCap,
  Users,
  Award,
  FileInput,
  FileOutput,
  Eye,
  Layers,
  Settings,
  Flame,
  Calendar,
  Sparkles,
  Globe,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  MessageSquare,
  Search,
  Phone,
  ChevronRight,
  ChevronLeft,
  Edit2,
  Check,
  X,
  Lock,
  RefreshCw,
  ClipboardList,
  LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  IncomingDocument, 
  OutgoingDocument, 
  StudentRegistration, 
  AccreditationStandard, 
  StaffMember, 
  Announcement,
  SiteSettings
} from '../types';
import { AnnouncementsCarousel } from './AnnouncementsCarousel';
import { getAllPages } from '../utils/routeManager';

interface DashboardViewProps {
  incomingDocs: IncomingDocument[];
  outgoingDocs: OutgoingDocument[];
  students: StudentRegistration[];
  standards: AccreditationStandard[];
  staff: StaffMember[];
  announcements: Announcement[];
  onNavigate: (page: string) => void;
  onQuickAction: (actionType: string) => void;
  settings: SiteSettings;
  onSelectAnnouncement: (ann: Announcement) => void;
  onSaveSettings?: (settings: SiteSettings) => Promise<void> | void;
  isVisitor?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  incomingDocs,
  outgoingDocs,
  students,
  standards,
  staff,
  announcements,
  onNavigate,
  onQuickAction,
  settings,
  onSelectAnnouncement,
  onSaveSettings,
  isVisitor = false
}) => {

  const DEFAULT_MAP: Record<string, { title: string; desc: string; tag: string; btn: string; order: number; enabled: boolean }> = {
    'services': {
      title: 'الخدمات وأنظمة الطلبة',
      desc: 'بوابات الأنظمة الذاتية والتسهيلات الفنية المقدمة للطلاب والملاك.',
      tag: 'الخدمات الكلية',
      btn: 'فتح القسم',
      order: 1,
      enabled: true
    },
    'vision': {
      title: 'الرؤية والرسالة الأكاديمية',
      desc: 'شرح مبادئ وقيم وأهداف واستراتيجيات قسمنا لتوطين المعرفة الرقمية.',
      tag: 'الهوية والقيم',
      btn: 'فتح القسم',
      order: 2,
      enabled: true
    },
    'search': {
      title: 'البحث الشامل والذكي',
      desc: 'البحث الموحد والفلترة الفورية لجميع السجلات والوثائق الطلابية والأكاديمية.',
      tag: 'البحث الكلي',
      btn: 'فتح القسم',
      order: 3,
      enabled: true
    },
    'accreditation': {
      title: 'الاعتماد المؤسسي والجودة',
      desc: 'متابعة نسب الإنجاز ومؤشرات ومستندات جودة التعليم البرامجي الوطني للاعتماد.',
      tag: 'الجودة والاعتماد',
      btn: 'فتح القسم',
      order: 4,
      enabled: true
    },
    'student-registration': {
      title: 'تسجيل الطلبة الجدد',
      desc: 'بوابة تسجيل ومطابقة البيانات والوثائق الرسمية للطلاب الجدد والمقبولين بالقسم.',
      tag: 'التسجيل الإلكتروني',
      btn: 'فتح القسم',
      order: 5,
      enabled: true
    },
    'contact-us': {
      title: 'تواصل معنا الآن',
      desc: 'وسائل الاتصال وحسابات التواصل الاجتماعي الرسمية وموقع الكلية الجغرافي والإلكتروني.',
      tag: 'التواصل المباشر',
      btn: 'فتح القسم',
      order: 6,
      enabled: true
    },
    'division-tasks': {
      title: 'مهام ومسؤوليات الشعبة',
      desc: 'الدليل الإجرائي واللوائح الحاكمة والمهام الإدارية لشعبة تكنولوجيا المعلومات.',
      tag: 'اللوائح التنظيمية',
      btn: 'فتح القسم',
      order: 7,
      enabled: false
    },
    'division-units': {
      title: 'وحدات وأقسام الشعبة',
      desc: 'التنظيم الهيكلي التفصيلي للوحدات الفنية والتأمينية التابعة للشعبة.',
      tag: 'الأنظمة الهيكلية',
      btn: 'فتح القسم',
      order: 8,
      enabled: false
    },
    'staff': {
      title: 'الملاك الوظيفي والتدريسي',
      desc: 'سجل الكوادر الأكاديمية والموظفين المشرفين على إدارة وتشغيل الشعبة.',
      tag: 'الهيئة الإدارية',
      btn: 'فتح القسم',
      order: 9,
      enabled: false
    },
    'incoming': {
      title: 'سجلات صادر ووارد الكتب',
      desc: 'ديوان إدارة ومتابعة الكتب والمعاملات الرسمية الواردة والصادرة إلكترونياً.',
      tag: 'الأرشيف الإلكتروني',
      btn: 'فتح القسم',
      order: 10,
      enabled: false
    },
    'outgoing': {
      title: 'كتب صادر وقرارات القسم',
      desc: 'سجل الأوامر الإدارية والقرارات والكتب الرسمية الصادرة من شعبتنا.',
      tag: 'القرارات الصادرة',
      btn: 'فتح القسم',
      order: 11,
      enabled: false
    }
  };

  const getPageIcon = (id: string) => {
    const iconsMap: Record<string, any> = {
      'services': Layers,
      'vision': Eye,
      'search': Search,
      'accreditation': Award,
      'student-registration': GraduationCap,
      'contact-us': Phone,
      'division-tasks': ClipboardList,
      'division-units': LayoutGrid,
      'staff': Users,
      'incoming': FileInput,
      'outgoing': FileOutput
    };
    return iconsMap[id] || Sparkles;
  };

  const getPageColor = (id: string, i: number) => {
    const colors = [
      'border-indigo-500/20 text-indigo-400 group-hover:border-indigo-500/60 bg-indigo-950/20',
      'border-teal-500/20 text-teal-400 group-hover:border-teal-500/60 bg-teal-950/20',
      'border-sky-500/20 text-sky-400 group-hover:border-sky-500/60 bg-sky-950/20',
      'border-amber-500/20 text-amber-400 group-hover:border-amber-500/60 bg-amber-950/20',
      'border-blue-500/20 text-blue-400 group-hover:border-blue-500/60 bg-blue-950/20',
      'border-rose-500/20 text-rose-400 group-hover:border-rose-500/60 bg-rose-950/20',
      'border-purple-500/20 text-purple-400 group-hover:border-purple-500/60 bg-purple-950/20',
      'border-emerald-500/20 text-emerald-400 group-hover:border-emerald-500/60 bg-emerald-950/20'
    ];
    return colors[i % colors.length];
  };

  const [isEditingQuickLinks, setIsEditingQuickLinks] = useState(false);
  const [tempLinks, setTempLinks] = useState<any[]>([]);

  // Statistics editing states
  const [isEditingStats, setIsEditingStats] = useState(false);
  const [statsCurrentStudents, setStatsCurrentStudents] = useState(settings.statsCurrentStudents ?? 852);
  const [statsGraduates, setStatsGraduates] = useState(settings.statsGraduates ?? 1420);
  const [statsTechAdmin, setStatsTechAdmin] = useState(settings.statsTechAdmin ?? 45);
  const [statsTeachers, setStatsTeachers] = useState(settings.statsTeachers ?? 112);

  // States for labels and titles
  const [statsSectionTitle, setStatsSectionTitle] = useState(settings.statsSectionTitle || "الإحصائيات العامة للقسم");
  const [statsSectionSubtitle, setStatsSectionSubtitle] = useState(settings.statsSectionSubtitle || "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة");
  
  const [statsCurrentStudentsLabel, setStatsCurrentStudentsLabel] = useState(settings.statsCurrentStudentsLabel || "الالتحاق والطلبة الحاليين");
  const [statsCurrentStudentsDesc, setStatsCurrentStudentsDesc] = useState(settings.statsCurrentStudentsDesc || "دراسات المرحلة المسرّعة والمسائية");
  
  const [statsGraduatesLabel, setStatsGraduatesLabel] = useState(settings.statsGraduatesLabel || "سجل الخريجين");
  const [statsGraduatesDesc, setStatsGraduatesDesc] = useState(settings.statsGraduatesDesc || "سجل الدفعات الحاصلة على البكالوريوس");
  
  const [statsTechAdminLabel, setStatsTechAdminLabel] = useState(settings.statsTechAdminLabel || "الفنيين والاداريين");
  const [statsTechAdminDesc, setStatsTechAdminDesc] = useState(settings.statsTechAdminDesc || "الكوادر التقنية ووحدة الصيانة والادارة");
  
  const [statsTeachersLabel, setStatsTeachersLabel] = useState(settings.statsTeachersLabel || "التدريسيين والملاك الأكاديمي");
  const [statsTeachersDesc, setStatsTeachersDesc] = useState(settings.statsTeachersDesc || "أعضاء الهيئة والأساتذة والمحاضرين");

  // Sync statistics with settings when they change
  useEffect(() => {
    setStatsCurrentStudents(settings.statsCurrentStudents ?? 852);
    setStatsGraduates(settings.statsGraduates ?? 1420);
    setStatsTechAdmin(settings.statsTechAdmin ?? 45);
    setStatsTeachers(settings.statsTeachers ?? 112);
    
    setStatsSectionTitle(settings.statsSectionTitle || "الإحصائيات العامة للقسم");
    setStatsSectionSubtitle(settings.statsSectionSubtitle || "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة");
    setStatsCurrentStudentsLabel(settings.statsCurrentStudentsLabel || "الالتحاق والطلبة الحاليين");
    setStatsCurrentStudentsDesc(settings.statsCurrentStudentsDesc || "دراسات المرحلة المسرّعة والمسائية");
    setStatsGraduatesLabel(settings.statsGraduatesLabel || "سجل الخريجين");
    setStatsGraduatesDesc(settings.statsGraduatesDesc || "سجل الدفعات الحاصلة على البكالوريوس");
    setStatsTechAdminLabel(settings.statsTechAdminLabel || "الفنيين والاداريين");
    setStatsTechAdminDesc(settings.statsTechAdminDesc || "الكوادر التقنية ووحدة الصيانة والادارة");
    setStatsTeachersLabel(settings.statsTeachersLabel || "التدريسيين والملاك الأكاديمي");
    setStatsTeachersDesc(settings.statsTeachersDesc || "أعضاء الهيئة والأساتذة والمحاضرين");
  }, [settings]);

  const handleSaveStats = async () => {
    if (!onSaveSettings) return;
    try {
      await onSaveSettings({
        ...settings,
        statsCurrentStudents: Number(statsCurrentStudents),
        statsGraduates: Number(statsGraduates),
        statsTechAdmin: Number(statsTechAdmin),
        statsTeachers: Number(statsTeachers),
        statsSectionTitle,
        statsSectionSubtitle,
        statsCurrentStudentsLabel,
        statsCurrentStudentsDesc,
        statsGraduatesLabel,
        statsGraduatesDesc,
        statsTechAdminLabel,
        statsTechAdminDesc,
        statsTeachersLabel,
        statsTeachersDesc
      });
      setIsEditingStats(false);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ التعديلات.');
    }
  };

  // Banner text editing states
  const [isEditingBannerText, setIsEditingBannerText] = useState(false);
  const [bannerDeptName, setBannerDeptName] = useState(settings.deptName || "شعبة تكنولوجيا المعلومات");
  const [bannerPortalTitle, setBannerPortalTitle] = useState(settings.portalTitle || "الأكاديمية والرقمنة الشاملة");
  const [bannerDeanName, setBannerDeanName] = useState(settings.deanName || "عميد الكلية");
  const [bannerAcademicYear, setBannerAcademicYear] = useState(settings.academicYear || "2025 - 2026");

  // Sync banner text with settings when they change
  useEffect(() => {
    setBannerDeptName(settings.deptName || "شعبة تكنولوجيا المعلومات");
    setBannerPortalTitle(settings.portalTitle || "الأكاديمية والرقمنة الشاملة");
    setBannerDeanName(settings.deanName || "عميد الكلية");
    setBannerAcademicYear(settings.academicYear || "2025 - 2026");
  }, [settings]);

  const handleSaveBannerText = async () => {
    if (!onSaveSettings) return;
    try {
      await onSaveSettings({
        ...settings,
        deptName: bannerDeptName,
        portalTitle: bannerPortalTitle,
        deanName: bannerDeanName,
        academicYear: bannerAcademicYear
      });
      setIsEditingBannerText(false);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ التعديلات.');
    }
  };

  // Construct temp state based on all available core and user-added pages
  useEffect(() => {
    const pool = getAllPages().filter(p => !['dashboard', 'login', 'settings', 'announcement-detail', 'supervisors'].includes(p.id));
    
    const mapped = pool.map(p => {
      const saved = settings.quickLinksData?.find((x: any) => x.id === p.id);
      
      const defaults = DEFAULT_MAP[p.id] || {
        title: p.name,
        desc: 'استكشاف تفاصيل ومحتوى هذه الصفحة ومرفقاتها الرقمية الخاصة بشعبة التكنولوجيا.',
        tag: p.isCustom ? 'بوابة إضافية' : 'بوابة مخصصة',
        btn: 'فتح القسم',
        enabled: false
      };
      
      return {
        id: p.id,
        name: p.name,
        title: saved?.title !== undefined ? saved.title : defaults.title,
        description: saved?.description !== undefined ? saved.description : defaults.desc,
        tag: saved?.tag !== undefined ? saved.tag : defaults.tag,
        buttonText: saved?.buttonText !== undefined ? saved.buttonText : defaults.btn,
        isEnabled: saved?.isEnabled !== undefined ? saved.isEnabled : defaults.enabled
      };
    });

    // Sort so enabled links come first matching order or defaults
    mapped.sort((a, b) => {
      const orderA = DEFAULT_MAP[a.id]?.order ?? 100;
      const orderB = DEFAULT_MAP[b.id]?.order ?? 100;
      return orderA - orderB;
    });
    
    setTempLinks(mapped);
  }, [settings, isEditingQuickLinks]);

  const updateTempLinkField = (id: string, field: string, value: any) => {
    setTempLinks(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleSaveQuickLinks = async () => {
    if (!onSaveSettings) return;
    try {
      await onSaveSettings({
        ...settings,
        quickLinksData: tempLinks
      });
      setIsEditingQuickLinks(false);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ التعديلات.');
    }
  };

  const displayedQuickLinks = tempLinks.filter(l => l.isEnabled);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="space-y-8 text-right font-sans" 
      dir="rtl"
    >
      
      {/* High-Performance Custom Greetings and Branding Banner with custom logo and opacity */}
      <div className="bg-indigo-950/50 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border border-indigo-500/15 glow-blue min-h-[240px] flex items-center">
        {/* Dynamic customized background image with custom opacity */}
        {settings.bannerUrl && (
          settings.isBannerAnimated !== false ? (
            <motion.img 
              src={settings.bannerUrl} 
              alt="Department Workspace Banner" 
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
              style={{ 
                opacity: (settings.bannerOpacity ?? 40) / 100,
                willChange: "transform"
              }}
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ) : (
            <img 
              src={settings.bannerUrl} 
              alt="Department Workspace Banner" 
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-all duration-300"
              style={{ opacity: (settings.bannerOpacity ?? 40) / 100 }}
            />
          )
        )}
        
        {/* Floating Edit Button for the Banner texts */}
        {!isVisitor && onSaveSettings && (
          <button
            type="button"
            onClick={() => {
              if (isEditingBannerText) {
                // Cancel/Reset temp state
                setBannerDeptName(settings.deptName || "شعبة تكنولوجيا المعلومات");
                setBannerPortalTitle(settings.portalTitle || "الأكاديمية والرقمنة الشاملة");
                setBannerDeanName(settings.deanName || "عميد الكلية");
                setBannerAcademicYear(settings.academicYear || "2025 - 2026");
              }
              setIsEditingBannerText(!isEditingBannerText);
            }}
            className={`absolute top-4 left-4 z-30 text-[10px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-all border shadow-sm ${
              isEditingBannerText 
                ? 'bg-rose-600/90 border-rose-500/30 hover:bg-rose-505 text-white animate-pulse' 
                : 'bg-slate-900/80 hover:bg-slate-800 border-indigo-500/20 text-cyan-300 hover:text-cyan-200'
            }`}
          >
            {isEditingBannerText ? (
              <>
                <span>إلغاء ✕</span>
              </>
            ) : (
              <>
                <Edit2 className="w-3 h-3 text-cyan-400" />
                <span>تعديل نصوص البنر ✏️</span>
              </>
            )}
          </button>
        )}
        
        {/* Sleek cyber-shrub gradient cover to ensure high contrast */}
        <div className="absolute inset-0 bg-gradient-to-l from-indigo-950/95 via-indigo-950/75 to-transparent pointer-events-none" />
        
        <div className="relative z-10 w-full flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Dynamic customized logo frame */}
            {settings.logoUrl ? (
              <motion.div 
                className={settings.hideLogoBackgrounds !== false ? "flex items-center justify-center bg-transparent border-0 p-0 shadow-none shrink-0" : "w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-white/10 p-2 border border-white/20 shadow-lg backdrop-blur-xs shrink-0 flex items-center justify-center overflow-hidden"} 
                style={{
                  width: settings.dashboardLogoSize ? `${settings.dashboardLogoSize}px` : '80px',
                  height: settings.dashboardLogoSize ? `${settings.dashboardLogoSize}px` : '80px',
                }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <img 
                  src={settings.logoUrl} 
                  alt="Logo" 
                  referrerPolicy="no-referrer"
                  className={settings.hideLogoBackgrounds !== false ? "w-full h-full object-contain shrink-0 mix-blend-screen" : "w-full h-full object-contain shrink-0"} 
                  style={{
                    mixBlendMode: settings.hideLogoBackgrounds !== false ? 'screen' : undefined
                  }}
                />
              </motion.div>
            ) : (
              <div 
                className="bg-gradient-to-br from-blue-600/20 to-cyan-500/10 border border-blue-500/20 p-2 rounded-2xl flex items-center justify-center text-cyan-400 shrink-0"
                style={{
                  width: settings.dashboardLogoSize ? `${settings.dashboardLogoSize}px` : '80px',
                  height: settings.dashboardLogoSize ? `${settings.dashboardLogoSize}px` : '80px',
                }}
              >
                <Activity className="w-8 h-8 animate-pulse" />
              </div>
            )}
            
            {isEditingBannerText ? (
              <div className="space-y-3 bg-slate-950/95 p-4 sm:p-5 rounded-2xl border border-indigo-500/40 backdrop-blur-md w-full max-w-lg shadow-2xl animate-fadeIn text-right relative z-30">
                <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 mb-2 text-cyan-400">
                  <Settings className="w-3.5 h-3.5 animate-spin-slow" />
                  <span className="text-xs font-black">تعديل نصوص واجهة القسم والتعريف</span>
                </div>
                
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2 space-y-1 text-right">
                      <label className="text-[10px] text-slate-400 font-bold block">اسم الهيئة / القسم / الشعبة</label>
                      <input 
                        type="text"
                        value={bannerDeptName}
                        onChange={(e) => setBannerDeptName(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-sans focus:border-cyan-500 focus:outline-none"
                        placeholder="شعبة تكنولوجيا المعلومات"
                      />
                    </div>
                    <div className="sm:col-span-1 space-y-1 text-right">
                      <label className="text-[10px] text-slate-400 font-bold block">العام الأكاديمي</label>
                      <input 
                        type="text"
                        value={bannerAcademicYear}
                        onChange={(e) => setBannerAcademicYear(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono focus:border-cyan-500 focus:outline-none"
                        placeholder="2025 - 2026"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-right">
                    <label className="text-[10px] text-slate-400 font-bold block">نص تعريف البوابة</label>
                    <input 
                      type="text"
                      value={bannerPortalTitle}
                      onChange={(e) => setBannerPortalTitle(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-sans focus:border-cyan-500 focus:outline-none"
                      placeholder="الأكاديمية والرقمنة الشاملة"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-1.5 pt-2.5 border-t border-slate-800 mt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setBannerDeptName(settings.deptName || "شعبة تكنولوجيا المعلومات");
                      setBannerPortalTitle(settings.portalTitle || "الأكاديمية والرقمنة الشاملة");
                      setBannerDeanName(settings.deanName || "عميد الكلية");
                      setBannerAcademicYear(settings.academicYear || "2025 - 2026");
                      setIsEditingBannerText(false);
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 text-[11px] font-bold rounded-lg cursor-pointer transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="button"
                    onClick={handleSaveBannerText}
                    className="px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-[11px] font-extrabold rounded-lg cursor-pointer flex items-center gap-1 shadow-md transition-all active:scale-95"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>حفظ التعديلات 💾</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-right">
                <span className="text-[10px] sm:text-xs font-black bg-blue-500/20 text-blue-300 px-3 py-0.5 rounded-full border border-blue-500/25 inline-block font-mono">
                  العام الأكاديمي {settings.academicYear || "2025 - 2026"}
                </span>
                
                {/* Dynamic Division & Section Name Written Dynamically on Image Overlay */}
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-sans leading-tight text-white drop-shadow-lg">
                  {settings.deptName || "شعبة تكنولوجيا المعلومات"}
                </h2>
                
                <p className="text-xs sm:text-sm text-slate-300 font-semibold leading-relaxed max-w-2xl font-sans text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400">
                  {settings.portalTitle || "الأكاديمية والرقمنة الشاملة"}
                </p>
              </div>
            )}
          </div>
          
          {/* Social Media & Contact Links */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 relative z-20">
            {/* Website */}
            <a 
              href={settings.socialWebsite || "https://huda-univ.edu.iq"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="الموقع الإلكتروني"
            >
              <Globe className="w-5 h-5 text-white" />
            </a>

            {/* Facebook */}
            <a 
              href={settings.socialFacebook || "https://facebook.com/hudauniversity"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="فيسبوك"
            >
              <Facebook className="w-5 h-5 text-blue-400 fill-current" />
            </a>

            {/* Instagram */}
            <a 
              href={settings.socialInstagram || "https://instagram.com/hudauniversity"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-pink-600/20 hover:bg-pink-600/40 border border-pink-500/30 text-pink-400 flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="انستجرام"
            >
              <Instagram className="w-5 h-5 text-pink-400" />
            </a>

            {/* LinkedIn */}
            <a 
              href={settings.socialLinkedin || "https://linkedin.com"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-blue-700/20 hover:bg-blue-700/40 border border-blue-650/30 text-blue-300 flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="لينكدإن"
            >
              <Linkedin className="w-5 h-5 text-blue-300" />
            </a>

            {/* WhatsApp */}
            <a 
              href={settings.socialWhatsapp || "https://wa.me/964000000000"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/30 text-emerald-400 flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="واتساب"
            >
              <MessageSquare className="w-5 h-5 text-emerald-400" />
            </a>

            {/* YouTube */}
            <a 
              href={settings.socialYoutube || "https://youtube.com"} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 text-red-500 flex items-center justify-center transition-all hover:scale-110 shadow-md cursor-pointer"
              title="يوتيوب"
            >
              <Youtube className="w-5 h-5 text-red-500" />
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 1: روابط الوصول السريعة (Quick Access Links) with dynamic customized boxes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-6 bg-blue-500 rounded-sm shadow-xs shadow-blue-500/20" />
            <h3 className="font-black text-base sm:text-lg text-slate-100">روابط الوصول السريعة</h3>
          </div>
          
          <div className="flex items-center gap-2.5">
            {!isVisitor && onSaveSettings && (
              <button
                type="button"
                onClick={() => setIsEditingQuickLinks(!isEditingQuickLinks)}
                className={`text-[11px] px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all border shadow-sm ${
                  isEditingQuickLinks 
                    ? 'bg-amber-600 border-amber-500/30 hover:bg-amber-500 text-white' 
                    : 'bg-slate-900/60 border-slate-800/80 text-cyan-400 hover:text-cyan-300 hover:bg-slate-800'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>{isEditingQuickLinks ? 'إنهاء التعديل ✕' : 'تعديل نصوص البوابات ✏️'}</span>
              </button>
            )}
            {!isEditingQuickLinks && (
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">اختر أي قسم للانتقال الفوري إليه</span>
            )}
          </div>
        </div>

        {isEditingQuickLinks ? (
          <div className="space-y-6">
            {/* Quick interactive editing banner */}
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-amber-500/10 flex flex-col md:flex-row items-center justify-between gap-4 font-sans text-right">
              <div>
                <h4 className="text-xs font-black text-[#f59e0b] flex items-center gap-1.5">
                  <Settings className="w-4 h-4 animate-spin-slow" />
                  <span>لوحة تعديل وتخصيص البوكسات الحالية والمضافة</span>
                </h4>
                <p className="text-[10px] text-slate-350 mt-1 leading-relaxed">
                  بإمكانك كتابة نصوص مخصصة وتحديد حالة الظهور لكل قسم وبوابة تمت إضافتها مسبقاً أو مستقبلاً لتتناسب مع الرؤية البصرية.
                </p>
              </div>
              
              <div className="flex gap-2 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleSaveQuickLinks}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black px-4 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ وتثبيت التغييرات 💾</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingQuickLinks(false)}
                  className="bg-slate-800 hover:bg-slate-705 text-slate-300 text-[11px] font-bold px-3 py-2 rounded-xl transition-all cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              </div>
            </div>

            {/* Editing grid list of all boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tempLinks.map((link, idx) => {
                const Icon = getPageIcon(link.id);
                const colorClass = getPageColor(link.id, idx);
                return (
                  <div 
                    key={link.id}
                    className={`bg-slate-950/60 rounded-2xl border p-5 relative transition-all ${
                      link.isEnabled 
                        ? 'border-indigo-500/30 bg-slate-900/20 ring-1 ring-indigo-500/5' 
                        : 'border-slate-800/40 opacity-45 grayscale-[20%]'
                    }`}
                  >
                    {/* Header item */}
                    <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border text-xs ${colorClass}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-black text-slate-200">{link.name || link.id}</span>
                          <span className="text-[9px] text-slate-500 block font-mono">ID: {link.id}</span>
                        </div>
                      </div>
                      
                      <label className="flex items-center gap-1.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={link.isEnabled}
                          onChange={(e) => updateTempLinkField(link.id, 'isEnabled', e.target.checked)}
                          className="rounded bg-slate-950 border-slate-800 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-slate-950 h-4 w-4"
                        />
                        <span className="text-[10px] sm:text-xs font-bold text-slate-350">ظهور البوكس</span>
                      </label>
                    </div>

                    {/* Editor Inputs */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold block">العنوان المكتوب:</span>
                        <input 
                          type="text"
                          value={link.title}
                          disabled={!link.isEnabled}
                          onChange={(e) => updateTempLinkField(link.id, 'title', e.target.value)}
                          placeholder="تعديل عنوان البوكس..."
                          className="w-full text-xs font-bold bg-slate-950/80 border border-slate-850 rounded-xl px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-40"
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold block">نص الوصف بالكامل:</span>
                        <textarea 
                          rows={2}
                          value={link.description}
                          disabled={!link.isEnabled}
                          onChange={(e) => updateTempLinkField(link.id, 'description', e.target.value)}
                          placeholder="نص الوصف التفصيلي..."
                          className="w-full text-xs bg-slate-950/80 border border-slate-850 rounded-xl px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-40 resize-none leading-relaxed"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold block">ملصق التبويب (Tag):</span>
                          <input 
                            type="text"
                            value={link.tag}
                            disabled={!link.isEnabled}
                            onChange={(e) => updateTempLinkField(link.id, 'tag', e.target.value)}
                            placeholder="مثال: الخدمات الكلية"
                            className="w-full text-xs bg-slate-950/80 border border-slate-850 rounded-xl px-2.5 py-1.5 text-slate-150 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-40"
                          />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold block">نص زر التوجيه / الفتح:</span>
                          <input 
                            type="text"
                            value={link.buttonText}
                            disabled={!link.isEnabled}
                            onChange={(e) => updateTempLinkField(link.id, 'buttonText', e.target.value)}
                            placeholder="مثال: فتح القسم"
                            className="w-full text-xs bg-slate-950/80 border border-slate-850 rounded-xl px-2.5 py-1.5 text-slate-150 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-40"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-4">
              <button
                type="button"
                onClick={() => setIsEditingQuickLinks(false)}
                className="bg-slate-800 hover:bg-slate-705 text-slate-350 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveQuickLinks}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-extrabold px-6 py-2 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                تثبيت التغييرات الحالية وحفظها 💾
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedQuickLinks.map((link, idx) => {
              const Icon = getPageIcon(link.id);
              const colorClass = getPageColor(link.id, idx);
              return (
                <motion.div 
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  whileHover={{ y: -5, scale: 1.01 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className="group relative bg-indigo-950/25 backdrop-blur-xl rounded-2xl p-5 border border-indigo-500/15 hover:bg-indigo-950/45 hover:border-blue-500/40 cursor-pointer shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between min-h-[145px]"
                >
                  {/* Visual hover corner glow */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-600/5 to-transparent rounded-bl-full pointer-events-none transition-all duration-500 group-hover:scale-150" />
                  
                  <div className="space-y-2 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border font-semibold ${colorClass} transition-transform duration-300 group-hover:scale-105`}>
                        <Icon className="w-5 h-5 pointer-events-none" />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#070b1e]/90 text-slate-400 border border-indigo-500/20">
                        {link.tag}
                      </span>
                    </div>
                    
                    <h4 className="font-extrabold text-[15px] text-slate-100 group-hover:text-cyan-400 transition-colors">
                      {link.title}
                    </h4>
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-sans">
                      {link.description}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-end text-cyan-400/80 group-hover:text-cyan-300 text-2xs font-extrabold gap-1 transition-all">
                    <span>{link.buttonText || 'فتح القسم'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: لوحة الأخبار والإعلانات (Announcements & News) directly underneath */}
      <AnnouncementsCarousel 
        announcements={announcements} 
        onSelectAnnouncement={onSelectAnnouncement} 
        onNavigate={onNavigate} 
      />

      {/* SECTION 3: بنر الإحصائيات (Statistics Banner) */}
      <div className="space-y-4 pt-4 border-t border-slate-900 animate-fadeIn">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2 text-right">
            <div className="w-2.5 h-6 bg-cyan-500 rounded-sm shadow-xs shadow-cyan-500/20" />
            <div>
              <h3 className="font-black text-base sm:text-lg text-slate-100">{settings.statsSectionTitle || "الإحصائيات العامة للقسم"}</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">{settings.statsSectionSubtitle || "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة"}</p>
            </div>
          </div>
          
          {!isVisitor && onSaveSettings && (
            <button
              type="button"
              onClick={() => {
                if (isEditingStats) {
                  // Reset states to current settings
                  setStatsCurrentStudents(settings.statsCurrentStudents ?? 852);
                  setStatsGraduates(settings.statsGraduates ?? 1420);
                  setStatsTechAdmin(settings.statsTechAdmin ?? 45);
                  setStatsTeachers(settings.statsTeachers ?? 112);
                  setStatsSectionTitle(settings.statsSectionTitle || "الإحصائيات العامة للقسم");
                  setStatsSectionSubtitle(settings.statsSectionSubtitle || "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة");
                  setStatsCurrentStudentsLabel(settings.statsCurrentStudentsLabel || "الالتحاق والطلبة الحاليين");
                  setStatsCurrentStudentsDesc(settings.statsCurrentStudentsDesc || "دراسات المرحلة المسرّعة والمسائية");
                  setStatsGraduatesLabel(settings.statsGraduatesLabel || "سجل الخريجين");
                  setStatsGraduatesDesc(settings.statsGraduatesDesc || "سجل الدفعات الحاصلة على البكالوريوس");
                  setStatsTechAdminLabel(settings.statsTechAdminLabel || "الفنيين والاداريين");
                  setStatsTechAdminDesc(settings.statsTechAdminDesc || "الكوادر التقنية ووحدة الصيانة والادارة");
                  setStatsTeachersLabel(settings.statsTeachersLabel || "التدريسيين والملاك الأكاديمي");
                  setStatsTeachersDesc(settings.statsTeachersDesc || "أعضاء الهيئة والأساتذة والمحاضرين");
                }
                setIsEditingStats(!isEditingStats);
              }}
              className={`text-[11px] px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all border shadow-sm ${
                isEditingStats 
                  ? 'bg-rose-600 border-rose-500/30 hover:bg-rose-500 text-white' 
                  : 'bg-slate-900/60 border-slate-800/80 text-cyan-400 hover:text-cyan-300 hover:bg-slate-800'
              }`}
            >
              {isEditingStats ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>إلغاء التعديل ✕</span>
                </>
              ) : (
                <>
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>تعديل الإحصائيات والنصوص ✏️</span>
                </>
              )}
            </button>
          )}
        </div>

        {isEditingStats ? (
          <div className="bg-slate-900/40 p-5 rounded-2xl border border-indigo-500/25 space-y-6 text-right">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
              <Settings className="w-4 h-4 text-cyan-400 animate-spin-slow" />
              <h4 className="text-xs sm:text-sm font-black text-cyan-400">تحديث نصوص وإحصائيات القسم المباشرة</h4>
            </div>

            {/* Title and Subtitle inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-2xs font-extrabold text-slate-300 block">العنوان الرئيسي للبنر</label>
                <input 
                  type="text" 
                  value={statsSectionTitle}
                  onChange={(e) => setStatsSectionTitle(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-cyan-500 focus:outline-none text-white"
                  placeholder="الإحصائيات العامة للقسم"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-2xs font-extrabold text-slate-300 block">الوصف أو العنوان الفرعي</label>
                <input 
                  type="text" 
                  value={statsSectionSubtitle}
                  onChange={(e) => setStatsSectionSubtitle(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-cyan-500 focus:outline-none text-white"
                  placeholder="مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة"
                />
              </div>
            </div>

            {/* Individual boxes setup */}
            <div className="space-y-4 pt-2">
              <h5 className="text-[11px] font-black text-cyan-500 border-r-2 border-cyan-500 pr-2">تأثيث وتعديل محتوى البطاقات الأربعة</h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Card 1: Students */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-blue-500/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                    <span className="text-xs font-bold text-blue-400">البطاقة الأولى (مثال: الطلاب)</span>
                    <GraduationCap className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">العدد المحدد</label>
                        <input 
                          type="number" 
                          value={statsCurrentStudents}
                          onChange={(e) => setStatsCurrentStudents(e.target.value === '' ? '' as any : Number(e.target.value))}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                          placeholder="852"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">تسمية البطاقة (النص)</label>
                        <input 
                          type="text" 
                          value={statsCurrentStudentsLabel}
                          onChange={(e) => setStatsCurrentStudentsLabel(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                          placeholder="الالتحاق والطلبة الحاليين"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">الوصف المساعد / التفصيلي</label>
                      <input 
                        type="text" 
                        value={statsCurrentStudentsDesc}
                        onChange={(e) => setStatsCurrentStudentsDesc(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                        placeholder="دراسات المرحلة المسرّعة والمسائية"
                      />
                    </div>
                  </div>
                </div>

                {/* Card 2: Graduates */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-indigo-500/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                    <span className="text-xs font-bold text-indigo-400">البطاقة الثانية (مثال: الخريجين)</span>
                    <Award className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">العدد المحدد</label>
                        <input 
                          type="number" 
                          value={statsGraduates}
                          onChange={(e) => setStatsGraduates(e.target.value === '' ? '' as any : Number(e.target.value))}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                          placeholder="1420"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">تسمية البطاقة (النص)</label>
                        <input 
                          type="text" 
                          value={statsGraduatesLabel}
                          onChange={(e) => setStatsGraduatesLabel(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                          placeholder="سجل الخريجين"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">الوصف المساعد / التفصيلي</label>
                      <input 
                        type="text" 
                        value={statsGraduatesDesc}
                        onChange={(e) => setStatsGraduatesDesc(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                        placeholder="سجل الدفعات الحاصلة على البكالوريوس"
                      />
                    </div>
                  </div>
                </div>

                {/* Card 3: Technical */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-amber-500/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                    <span className="text-xs font-bold text-amber-400">البطاقة الثالثة (مثال: الموظفين المساعدين)</span>
                    <Settings className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">العدد المحدد</label>
                        <input 
                          type="number" 
                          value={statsTechAdmin}
                          onChange={(e) => setStatsTechAdmin(e.target.value === '' ? '' as any : Number(e.target.value))}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                          placeholder="45"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">تسمية البطاقة (النص)</label>
                        <input 
                          type="text" 
                          value={statsTechAdminLabel}
                          onChange={(e) => setStatsTechAdminLabel(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                          placeholder="الفنيين والاداريين"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">الوصف المساعد / التفصيلي</label>
                      <input 
                        type="text" 
                        value={statsTechAdminDesc}
                        onChange={(e) => setStatsTechAdminDesc(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                        placeholder="الكوادر التقنية ووحدة الصيانة والادارة"
                      />
                    </div>
                  </div>
                </div>

                {/* Card 4: Teachers */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-teal-500/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                    <span className="text-xs font-bold text-teal-400">البطاقة الرابعة (مثال: الكادر التدريسي)</span>
                    <Users className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">العدد المحدد</label>
                        <input 
                          type="number" 
                          value={statsTeachers}
                          onChange={(e) => setStatsTeachers(e.target.value === '' ? '' as any : Number(e.target.value))}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                          placeholder="112"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">تسمية البطاقة (النص)</label>
                        <input 
                          type="text" 
                          value={statsTeachersLabel}
                          onChange={(e) => setStatsTeachersLabel(e.target.value)}
                          className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                          placeholder="التدريسيين والملاك الأكاديمي"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">الوصف المساعد / التفصيلي</label>
                      <input 
                        type="text" 
                        value={statsTeachersDesc}
                        onChange={(e) => setStatsTeachersDesc(e.target.value)}
                        className="w-full text-xs px-2.5 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white"
                        placeholder="أعضاء الهيئة والأساتذة والمحاضرين"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => {
                  setStatsCurrentStudents(settings.statsCurrentStudents ?? 852);
                  setStatsGraduates(settings.statsGraduates ?? 1420);
                  setStatsTechAdmin(settings.statsTechAdmin ?? 45);
                  setStatsTeachers(settings.statsTeachers ?? 112);
                  setStatsSectionTitle(settings.statsSectionTitle || "الإحصائيات العامة للقسم");
                  setStatsSectionSubtitle(settings.statsSectionSubtitle || "مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة");
                  setStatsCurrentStudentsLabel(settings.statsCurrentStudentsLabel || "الالتحاق والطلبة الحاليين");
                  setStatsCurrentStudentsDesc(settings.statsCurrentStudentsDesc || "دراسات المرحلة المسرّعة والمسائية");
                  setStatsGraduatesLabel(settings.statsGraduatesLabel || "سجل الخريجين");
                  setStatsGraduatesDesc(settings.statsGraduatesDesc || "سجل الدفعات الحاصلة على البكالوريوس");
                  setStatsTechAdminLabel(settings.statsTechAdminLabel || "الفنيين والاداريين");
                  setStatsTechAdminDesc(settings.statsTechAdminDesc || "الكوادر التقنية ووحدة الصيانة والادارة");
                  setStatsTeachersLabel(settings.statsTeachersLabel || "التدريسيين والملاك الأكاديمي");
                  setStatsTeachersDesc(settings.statsTeachersDesc || "أعضاء الهيئة والأساتذة والمحاضرين");
                  setIsEditingStats(false);
                }}
                className="bg-slate-850 hover:bg-slate-800 text-slate-400 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveStats}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-extrabold px-6 py-2 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>حفظ الأعداد والبيانات الجديدة 💾</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Box 1: Current Students */}
            <motion.div 
              whileHover={{ y: -3, scale: 1.01 }}
              className="bg-gradient-to-br from-blue-950/40 to-blue-900/10 rounded-2xl p-4 sm:p-5 border border-blue-500/20 flex flex-col justify-between min-h-[110px] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-blue-400 font-bold">{settings.statsCurrentStudentsLabel || "الطلبة الحاليين"}</span>
                <div className="w-7 h-7 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400">
                  <GraduationCap className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-0.5 text-right">
                <h4 className="text-xl sm:text-2xl font-black text-white font-mono leading-none flex items-center justify-end gap-1" dir="ltr">
                  <span className="text-blue-400 font-bold">+</span>
                  <span>{settings.statsCurrentStudents ?? 852}</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium font-sans">{settings.statsCurrentStudentsDesc || "دراسات المرحلة المسرّعة والمسائية"}</p>
              </div>
            </motion.div>

            {/* Box 2: Graduates */}
            <motion.div 
              whileHover={{ y: -3, scale: 1.01 }}
              className="bg-gradient-to-br from-indigo-950/40 to-indigo-900/10 rounded-2xl p-4 sm:p-5 border border-indigo-500/20 flex flex-col justify-between min-h-[110px] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-indigo-400 font-bold">{settings.statsGraduatesLabel || "الخريجين"}</span>
                <div className="w-7 h-7 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-0.5 text-right">
                <h4 className="text-xl sm:text-2xl font-black text-white font-mono leading-none flex items-center justify-end gap-1" dir="ltr">
                  <span className="text-indigo-400 font-bold">+</span>
                  <span>{settings.statsGraduates ?? 1420}</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium font-sans">{settings.statsGraduatesDesc || "سجل الدفعات الحاصلة على البكالوريوس"}</p>
              </div>
            </motion.div>

            {/* Box 3: Technical & Administrative */}
            <motion.div 
              whileHover={{ y: -3, scale: 1.01 }}
              className="bg-gradient-to-br from-amber-950/40 to-amber-900/10 rounded-2xl p-4 sm:p-5 border border-amber-500/20 flex flex-col justify-between min-h-[110px] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-amber-400 font-bold">{settings.statsTechAdminLabel || "الفنيين والاداريين"}</span>
                <div className="w-7 h-7 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-400">
                  <Settings className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-0.5 text-right">
                <h4 className="text-xl sm:text-2xl font-black text-white font-mono leading-none flex items-center justify-end gap-1" dir="ltr">
                  <span className="text-amber-400 font-bold">+</span>
                  <span>{settings.statsTechAdmin ?? 45}</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium font-sans">{settings.statsTechAdminDesc || "الكوادر التقنية ووحدة الصيانة والادارة"}</p>
              </div>
            </motion.div>

            {/* Box 4: Teachers */}
            <motion.div 
              whileHover={{ y: -3, scale: 1.01 }}
              className="bg-gradient-to-br from-teal-950/40 to-teal-900/10 rounded-2xl p-4 sm:p-5 border border-teal-500/20 flex flex-col justify-between min-h-[110px] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-bl-full pointer-events-none" />
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-teal-400 font-bold">{settings.statsTeachersLabel || "التدريسيين"}</span>
                <div className="w-7 h-7 bg-teal-500/10 rounded-lg flex items-center justify-center text-teal-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-0.5 text-right">
                <h4 className="text-xl sm:text-2xl font-black text-white font-mono leading-none flex items-center justify-end gap-1" dir="ltr">
                  <span className="text-teal-400 font-bold">+</span>
                  <span>{settings.statsTeachers ?? 112}</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-medium font-sans">{settings.statsTeachersDesc || "أعضاء الهيئة والأساتذة والمحاضرين"}</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>

    </motion.div>
  );
};
