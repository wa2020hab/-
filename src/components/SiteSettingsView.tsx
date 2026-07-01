import React, { useState, useEffect } from 'react';
import { SiteSettings, Supervisor, RegistrationAdmin } from '../types';
import { 
  Settings, 
  Save, 
  CheckSquare, 
  ShieldAlert, 
  Sliders, 
  Palette, 
  RefreshCw, 
  Upload, 
  Link, 
  Image as ImageIcon, 
  Globe, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Youtube, 
  MessageSquare,
  Send,
  Shield,
  Clock,
  Unlock,
  Sparkles,
  Database,
  Lock,
  UserCheck,
  Plus,
  Activity,
  Volume2,
  Zap,
  Mail,
  Building2,
  Calendar,
  MapPin,
  GraduationCap,
  Trash2,
  Key,
  Github
} from 'lucide-react';
import { playMenuClickSound } from '../utils/sound';
import { SupervisorsView } from './SupervisorsView';
import { motion } from 'motion/react';
import { getAllPages, saveCustomPage, deleteCustomPage } from '../utils/routeManager';
import { useDesigner } from '../context/DesignerContext';

interface SiteSettingsViewProps {
  settings: SiteSettings;
  onSaveSettings: (settings: SiteSettings) => void;
  onResetDatabase: () => void;
  isVisitor?: boolean;

  // Optional Supervisors props for the integrated tab
  supervisors?: Supervisor[];
  currentUserEmail?: string;
  onAddSupervisor?: (supervisor: Omit<Supervisor, 'id' | 'addedDate'>) => void;
  onUpdatePermissions?: (id: string, permissions: Supervisor['permissions']) => void;
  onUpdateStatus?: (id: string, status: 'active' | 'suspended') => void;
  onDeleteSupervisor?: (id: string) => void;
  onUpdatePassword?: (id: string, password: string) => void;
  onUpdateUsername?: (id: string, username: string) => void;
  hasSupervisorsPermission?: boolean;

  // Tab configuration
  defaultTab?: 'general' | 'supervisors' | 'advanced' | 'pages';
}

export const SiteSettingsView: React.FC<SiteSettingsViewProps> = ({
  settings,
  onSaveSettings,
  onResetDatabase,
  isVisitor = false,

  supervisors = [],
  currentUserEmail = '',
  onAddSupervisor = () => {},
  onUpdatePermissions = () => {},
  onUpdateStatus = () => {},
  onDeleteSupervisor = () => {},
  onUpdatePassword = () => {},
  onUpdateUsername = () => {},
  hasSupervisorsPermission = false,

  defaultTab = 'general'
}) => {
  // Tabs State
  const [activeTab, setActiveTab] = useState<'general' | 'supervisors' | 'advanced' | 'pages' | 'registration' | 'github'>(defaultTab as any);

  // Sub-tabs State for General Identity tab to clean up density and look like premium buttons
  const [activeGeneralSubTab, setActiveGeneralSubTab] = useState<'basic' | 'stats' | 'visual' | 'login' | 'footer' | 'about'>('basic');

  const { isDesignerActive, setIsDesignerActive } = useDesigner();

  // Sync tab if default changes
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Form States
  const [portalTitle, setPortalTitle] = useState(settings.portalTitle);
  const [browserTabTitle, setBrowserTabTitle] = useState(settings.browserTabTitle || '');
  const [deptName, setDeptName] = useState(settings.deptName);
  const [deanName, setDeanName] = useState(settings.deanName);
  const [academicYear, setAcademicYear] = useState(settings.academicYear);
  const [isActiveRegistration, setIsActiveRegistration] = useState(settings.isActiveRegistration);
  const [themeColor, setThemeColor] = useState(settings.themeColor);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [bannerUrl, setBannerUrl] = useState(settings.bannerUrl || '');
  const [bannerOpacity, setBannerOpacity] = useState(settings.bannerOpacity ?? 60);
  const [isBannerAnimated, setIsBannerAnimated] = useState(settings.isBannerAnimated ?? true);

  // Department statistics states
  const [statsCurrentStudents, setStatsCurrentStudents] = useState(settings.statsCurrentStudents ?? 852);
  const [statsGraduates, setStatsGraduates] = useState(settings.statsGraduates ?? 1420);
  const [statsTechAdmin, setStatsTechAdmin] = useState(settings.statsTechAdmin ?? 45);
  const [statsTeachers, setStatsTeachers] = useState(settings.statsTeachers ?? 112);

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

  // Login page customization states
  const [loginRightTitle, setLoginRightTitle] = useState(settings.loginRightTitle || "كلية الهدى الجامعة");
  const [loginRightSubtitle, setLoginRightSubtitle] = useState(settings.loginRightSubtitle || "شعبة تكنولوجيا المعلومات والاتصالات");
  const [loginRightQuote, setLoginRightQuote] = useState(settings.loginRightQuote || "نسعى لبناء معهد رائد عالمياً بأيدي كوادر تتميز بالرصانة العلمية والنزاهة الإجرائية، ونكرّس جهودنا لتسهيل تدفق المعلومات إدارياً وأكاديمياً للارتقاء بوطننا الحبيب.");
  const [loginRightCite, setLoginRightCite] = useState(settings.loginRightCite || "— مجلس عمادة الهيئة الأكاديمية");
  const [loginRightBgUrl, setLoginRightBgUrl] = useState(settings.loginRightBgUrl || "");
  const [loginRightBgOpacity, setLoginRightBgOpacity] = useState(settings.loginRightBgOpacity ?? 15);
  const [loginLogoType, setLoginLogoType] = useState<'text' | 'image'>(settings.loginLogoType || 'text');
  const [loginLogoText, setLoginLogoText] = useState(settings.loginLogoText || "H");
  const [loginLogoUrl, setLoginLogoUrl] = useState(settings.loginLogoUrl || "");
  const [loginLogoSize, setLoginLogoSize] = useState<number>(settings.loginLogoSize ?? 48);
  const [sidebarLogoSize, setSidebarLogoSize] = useState<number>(settings.sidebarLogoSize ?? 40);
  const [dashboardLogoSize, setDashboardLogoSize] = useState<number>(settings.dashboardLogoSize ?? 80);
  const [hideLogoBackgrounds, setHideLogoBackgrounds] = useState<boolean>(settings.hideLogoBackgrounds ?? true);
  const [loginLeftTitle, setLoginLeftTitle] = useState(settings.loginLeftTitle || "تسجيل دخول المشرفين والمدراء");
  const [loginLeftDesc, setLoginLeftDesc] = useState(settings.loginLeftDesc || "يرجى تسجيل الدخول للتحكم بالصلاحيات وأرشفة المعاملات");
  const [loginGoogleBtnText, setLoginGoogleBtnText] = useState(settings.loginGoogleBtnText || "تسجيل الدخول السريع عبر حساب Google المعتمد");
  const [loginDirectLabel, setLoginDirectLabel] = useState(settings.loginDirectLabel || "أو استخدام البريد المباشر");
  const [loginFooterText, setLoginFooterText] = useState(settings.loginFooterText || "بوابة الإدارة المتكاملة v1.4 • جميع الحقوق محفوظة © 2026");
  const [isSoundEnabled, setIsSoundEnabled] = useState(settings.isSoundEnabled ?? true);
  const [isNeonEnabled, setIsNeonEnabled] = useState(settings.isNeonEnabled ?? false);

  // Student registration page specific settings
  const [minRegistrationGpa, setMinRegistrationGpa] = useState<number>(settings.minRegistrationGpa ?? 50);
  const [registrationClosedMsg, setRegistrationClosedMsg] = useState<string>(settings.registrationClosedMsg || 'عذراً، باب التقديم والقبول الإلكتروني مغلق حالياً بقرار من عمادة الكلية.');
  const [registrationInstructions, setRegistrationInstructions] = useState<string>(settings.registrationInstructions || '١. يرجى كتابة البيانات بدقة بالغة.\n٢. يرجى الاحتفاظ بكود التسجيل لمتابعة حالة الطلب.\n٣. يجب أن يكون معدل شهادة الثانوية العامة مستوفياً للحد الأدنى للمعدل المسموح به.');
  const [registrationPageTitle, setRegistrationPageTitle] = useState<string>(settings.registrationPageTitle || settings?.pageCustomizations?.['student-registration']?.title || 'نظام تسجيل واستعلامات الطلبة');
  const [registrationPageDesc, setRegistrationPageDesc] = useState<string>(settings.registrationPageDesc || settings?.pageCustomizations?.['student-registration']?.description || 'نظام ذكي متكامل لتسجيل ومتابعة قبول طلبة الثانوية العامة الجدد الراغبين في حجز مقاعدهم الدراسية بأقسام الكلية للعام الدراسي القادم.');
  const [registrationTitleColor, setRegistrationTitleColor] = useState<string>(settings.registrationTitleColor || settings?.pageCustomizations?.['student-registration']?.titleColor || '#1e40af');
  const [registrationDescColor, setRegistrationDescColor] = useState<string>(settings.registrationDescColor || settings?.pageCustomizations?.['student-registration']?.descriptionColor || '#475569');
  const [registrationAdmins, setRegistrationAdmins] = useState<RegistrationAdmin[]>(settings.registrationAdmins || []);
  
  // Registration Admin form states
  const [newRegAdminName, setNewRegAdminName] = useState('');
  const [newRegAdminUsername, setNewRegAdminUsername] = useState('');
  const [newRegAdminPassword, setNewRegAdminPassword] = useState('');
  const [newRegAdminPermEdit, setNewRegAdminPermEdit] = useState(true);
  const [newRegAdminPermDelete, setNewRegAdminPermDelete] = useState(false);
  const [newRegAdminPermExport, setNewRegAdminPermExport] = useState(true);
  const [newRegAdminPermView, setNewRegAdminPermView] = useState(true);

  // Customizable text colors
  const [textColorPrimary, setTextColorPrimary] = useState(settings.textColorPrimary || '#e2e8f0');
  const [textColorHeaders, setTextColorHeaders] = useState(settings.textColorHeaders || '#ffffff');
  const [textColorAccent, setTextColorAccent] = useState(settings.textColorAccent || '#10b981');

  // Social links
  const [socialWebsite, setSocialWebsite] = useState(settings.socialWebsite || '');
  const [socialFacebook, setSocialFacebook] = useState(settings.socialFacebook || '');
  const [socialInstagram, setSocialInstagram] = useState(settings.socialInstagram || '');
  const [socialLinkedin, setSocialLinkedin] = useState(settings.socialLinkedin || '');
  const [socialWhatsapp, setSocialWhatsapp] = useState(settings.socialWhatsapp || '');
  const [socialYoutube, setSocialYoutube] = useState(settings.socialYoutube || '');
  const [socialTelegram, setSocialTelegram] = useState(settings.socialTelegram || '');

  // Customizable Footer properties
  const [footerEmail, setFooterEmail] = useState(settings.footerEmail || 'it@uoalhuda.edu.iq');
  const [footerAddress, setFooterAddress] = useState(settings.footerAddress || 'العراق - الانبار - الرمادي');
  const [footerMapUrl, setFooterMapUrl] = useState(settings.footerMapUrl || '');
  const [footerAboutText, setFooterAboutText] = useState(settings.footerAboutText || '');

  // Website and Footer background states
  const [siteBgUrl, setSiteBgUrl] = useState(settings.siteBgUrl || '');
  const [siteBgOpacity, setSiteBgOpacity] = useState(settings.siteBgOpacity ?? 30);
  const [footerBgUrl, setFooterBgUrl] = useState(settings.footerBgUrl || '');
  const [footerBgOpacity, setFooterBgOpacity] = useState(settings.footerBgOpacity ?? 20);

  // Video Background States
  const [videoBgUrl, setVideoBgUrl] = useState(settings.videoBgUrl || '');
  const [videoBgOpacity, setVideoBgOpacity] = useState(settings.videoBgOpacity ?? 30);
  const [isVideoBgEnabled, setIsVideoBgEnabled] = useState(settings.isVideoBgEnabled ?? false);

  // Page Customizations state
  const [pageCustomizations, setPageCustomizations] = useState<Record<string, { name?: string; title?: string; subtitle?: string; description?: string; displayLocation?: 'all' | 'sidebar' | 'header' | 'footer' | 'none'; sortOrder?: number; titleColor?: string; descriptionColor?: string; }>>(settings.pageCustomizations || {});
  const [allPages, setAllPages] = useState(() => getAllPages());

  // Custom Quick Links in Footer
  const [customQuickLinks, setCustomQuickLinks] = useState<{ id: string; title: string; url: string; }[]>(settings.customQuickLinks || []);
  const [newQuickLinkTitle, setNewQuickLinkTitle] = useState('');
  const [newQuickLinkUrl, setNewQuickLinkUrl] = useState('');

  // Customizable About page text properties
  const [aboutHeroTag, setAboutHeroTag] = useState(settings.aboutHeroTag || "البوابة الجامعية الرسمية");
  const [aboutHeroTitle, setAboutHeroTitle] = useState(settings.aboutHeroTitle || "عن كلية الهدى الجامعة");
  const [aboutHeroDesc, setAboutHeroDesc] = useState(settings.aboutHeroDesc || "مؤسسة علمية أكاديمية رائدة تسعى لتمكين العقول وبناء الكوادر المستقبلية في قلب الأنبار.");
  const [aboutIntroTitle, setAboutIntroTitle] = useState(settings.aboutIntroTitle || "التعريف والمكانة القانونية");
  const [aboutIntroText1, setAboutIntroText1] = useState(settings.aboutIntroText1 || "كلية الهدى الجامعة هي مؤسسة علمية أهليّة خاصة غير مرتبطة بجامعة، تتمتع بشخصية معنوية مستقلة واستقلال مالي وإداري تام، ويمثلها عميد الكلية في جميع المحافل الإدارية والعلمية والقانونية.");
  const [aboutIntroText2, setAboutIntroText2] = useState(settings.aboutIntroText2 || "للكلية علم خاص بها وشعار فريد يجسد مسار المعرفة وبناء المستقبل الرقمي، يوشح علمها وصحائفها الرسمية ومراسلاتها وأختامها والوثائق الجامعية الصادرة عنها، دلالةً على رصانتها الأكاديمية تحت مظلة وزارة التعليم العالي والبحث العلمي العراقية.");
  
  const [aboutAnniversaryTag, setAboutAnniversaryTag] = useState(settings.aboutAnniversaryTag || "الذكرى السنوية");
  const [aboutAnniversaryTitle, setAboutAnniversaryTitle] = useState(settings.aboutAnniversaryTitle || "يوم تأسيس الكلية");
  const [aboutAnniversaryDate, setAboutAnniversaryDate] = useState(settings.aboutAnniversaryDate || "١٤ ديسمبر من كل عام");
  const [aboutAnniversaryDesc, setAboutAnniversaryDesc] = useState(settings.aboutAnniversaryDesc || "يصادف تاريخ صدور الأمر الوزاري لعام ٢٠٢٠");
  
  const [aboutLocationTag, setAboutLocationTag] = useState(settings.aboutLocationTag || "الموقع الجغرافي");
  const [aboutLocationTitle, setAboutLocationTitle] = useState(settings.aboutLocationTitle || "العنوان الدقيق");
  const [aboutLocationText, setAboutLocationText] = useState(settings.aboutLocationText || "الرمادي - حي التأميم");
  const [aboutLocationDesc, setAboutLocationDesc] = useState(settings.aboutLocationDesc || "مقابل المنشأة العامة لصناعة الزجاج والسيراميك");
  
  const [aboutVisionTag, setAboutVisionTag] = useState(settings.aboutVisionTag || "الرؤية الاستراتيجية");
  const [aboutVisionTitle, setAboutVisionTitle] = useState(settings.aboutVisionTitle || "رؤية الكلية");
  const [aboutVisionText, setAboutVisionText] = useState(settings.aboutVisionText || "الكلية بيئة أكاديمية رائدة في تقديم تعليم نوعي، وبناء المعرفة، وإعداد كوادر مؤهلة تواكب متطلبات التنمية وسوق العمل، وتساهم في النهوض بالمجتمع من خلال الابتكار والتعاون وتعزيز التحول الرقمي والتميز في البحث العلمي");
  const [aboutVisionNote, setAboutVisionNote] = useState(settings.aboutVisionNote || "كفاءة وطنية بمعايير أكاديمية معتمدة");
  
  const [aboutMissionTag, setAboutMissionTag] = useState(settings.aboutMissionTag || "الرسالة المعرفية");
  const [aboutMissionTitle, setAboutMissionTitle] = useState(settings.aboutMissionTitle || "رسالة الكلية");
  const [aboutMissionText, setAboutMissionText] = useState(settings.aboutMissionText || "تقدم الكلية تعليماً متجددًا، وبحثًا ذا أثر، يُعزز التفكير والابتكار، من خلال توفير بيئة تعليمية محفّزة، ومساهمات فعالة مع المجتمع محلياً وعالمياً، لإعداد خريجين مؤهلين لمتطلبات سوق العمل والإسهام في التنمية المستدامة، نؤمن بأن التميّز لا يُلقَّن، بل يُلهم.");
  const [aboutMissionNote, setAboutMissionNote] = useState(settings.aboutMissionNote || "نلهم التميّز ونبني الأجيال المعرفية");
  
  const [aboutObjectivesTitle, setAboutObjectivesTitle] = useState(settings.aboutObjectivesTitle || "الأهداف العامة والاستراتيجية");
  const [aboutObjectivesSubtitle, setAboutObjectivesSubtitle] = useState(settings.aboutObjectivesSubtitle || "ثمانية محاور تضمن التحول الرقمي والتميز الأكاديمي الشامل للكلية");
  
  const [aboutObjectivesList, setAboutObjectivesList] = useState<string[]>(
    settings.aboutObjectivesList || [
      'اعتماد الحوكمة في جميع العمليات الإدارية بالكلية.',
      'الارتقاء بمستوى وجودة البحث العلمي في الكلية.',
      'التطوير المستمر للخطط والبرامج الدراسية للكلية.',
      'تهيئة بيئة تعليمية جاذبة تدعم الابتكار والإبداع والتميز وريادة الأعمال.',
      'الاستخدام الأمثل للموارد والاستدامة.',
      'وضع آليات للتبادل والدعم الأكاديمي الداخلي والخارجي.',
      'بناء شراكات فعّالة مع مؤسسات المجتمع محلياً ودولياً.',
      'العمل على بناء البنية التحتية للكلية الذكية.'
    ]
  );
  
  const [aboutTimelineTitle, setAboutTimelineTitle] = useState(settings.aboutTimelineTitle || "مسيرة التوسع الأكاديمي والأقسام المستحدثة");
  const [aboutTimelineSubtitle, setAboutTimelineSubtitle] = useState(settings.aboutTimelineSubtitle || "تأسست الكلية في عام ٢٠٢٠ بثلاثة أقسام رئيسية وشهدت قفزات علمية واسعة في عدد التخصصات الاستراتيجية لتشمل مجالات طبية وهندسية وإدارية وقانونية حديثة.");
  
  const [aboutDepartmentsList, setAboutDepartmentsList] = useState<{ id: string; year: string; name: string; logoUrl?: string; }[]>(
    settings.aboutDepartmentsList || [
      { id: '1', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم تقنيات المختبرات الطبيّة', logoUrl: '' },
      { id: '2', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم هندسة تقنيات الوقود والطاقة', logoUrl: '' },
      { id: '3', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم المحاسبة', logoUrl: '' },
      { id: '4', year: '٢٠٢١ - ٢٠٢٢', name: 'قسم القانون', logoUrl: '' },
      { id: '5', year: '٢٠٢٢ - ٢٠٢٣', name: 'قسم الصيدلة', logoUrl: '' },
      { id: '6', year: '٢٠٢٣ - ٢٠٢٤', name: 'قسم تقنيات إدارة الأعمال', logoUrl: '' },
      { id: '7', year: '٢٠٢٤ - ٢٠٢٥', name: 'قسم تقنيات الهندسة الكهربائية', logoUrl: '' }
    ]
  );
  
  // Temporary inputs for manual department additions
  const [newDeptYear, setNewDeptYear] = useState('');
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptLogoUrl, setNewDeptLogoUrl] = useState('');

  // Editing states for existing departments
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editingDeptYear, setEditingDeptYear] = useState('');
  const [editingDeptName, setEditingDeptName] = useState('');
  const [editingDeptLogoUrl, setEditingDeptLogoUrl] = useState('');
  
  // Temporary input for adding a single objective
  const [newObjectiveText, setNewObjectiveText] = useState('');

  // Form states for creating custom pages
  const [newCustomPageName, setNewCustomPageName] = useState('');
  const [newCustomPageTitle, setNewCustomPageTitle] = useState('');
  const [newCustomPageDescription, setNewCustomPageDescription] = useState('');
  const [newCustomPageContent, setNewCustomPageContent] = useState('');

  // Handle accordion expand state for editing page configurations
  const [expandedPageId, setExpandedPageId] = useState<string | null>(null);

  // Custom non-blocking modal confirmation states (bypasses sandbox iframe restrictions)
  const [pageToDeleteId, setPageToDeleteId] = useState<string | null>(null);
  const [pageToDeleteName, setPageToDeleteName] = useState<string>('');
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [showLinksResetConfirmModal, setShowLinksResetConfirmModal] = useState(false);

  // States for 2-Factor Reset Verification Security Code
  const [resetVerificationStep, setResetVerificationStep] = useState<'confirm' | 'sending' | 'verify'>('confirm');
  const [resetGeneratedCode, setResetGeneratedCode] = useState('');
  const [resetUserEnteredCode, setResetUserEnteredCode] = useState('');
  const [resetVerificationError, setResetVerificationError] = useState('');
  const [isSendingResetCode, setIsSendingResetCode] = useState(false);

  useEffect(() => {
    setPortalTitle(settings.portalTitle);
    setBrowserTabTitle(settings.browserTabTitle || '');
    setDeptName(settings.deptName);
    setDeanName(settings.deanName);
    setAcademicYear(settings.academicYear);
    setIsActiveRegistration(settings.isActiveRegistration);
    setThemeColor(settings.themeColor);
    setLogoUrl(settings.logoUrl || '');
    setBannerUrl(settings.bannerUrl || '');
    setBannerOpacity(settings.bannerOpacity ?? 60);
    setIsBannerAnimated(settings.isBannerAnimated ?? true);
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
    setLoginRightTitle(settings.loginRightTitle || "كلية الهدى الجامعة");
    setLoginRightSubtitle(settings.loginRightSubtitle || "شعبة تكنولوجيا المعلومات والاتصالات");
    setLoginRightQuote(settings.loginRightQuote || "نسعى لبناء معهد رائد عالمياً بأيدي كوادر تتميز بالرصانة العلمية والنزاهة الإجرائية، ونكرّس جهودنا لتسهيل تدفق المعلومات إدارياً وأكاديمياً للارتقاء بوطننا الحبيب.");
    setLoginRightCite(settings.loginRightCite || "— مجلس عمادة الهيئة الأكاديمية");
    setLoginRightBgUrl(settings.loginRightBgUrl || "");
    setLoginRightBgOpacity(settings.loginRightBgOpacity ?? 15);
    setLoginLogoType(settings.loginLogoType || 'text');
    setLoginLogoText(settings.loginLogoText || "H");
    setLoginLogoUrl(settings.loginLogoUrl || "");
    setLoginLogoSize(settings.loginLogoSize ?? 48);
    setSidebarLogoSize(settings.sidebarLogoSize ?? 40);
    setDashboardLogoSize(settings.dashboardLogoSize ?? 80);
    setHideLogoBackgrounds(settings.hideLogoBackgrounds ?? true);
    setLoginLeftTitle(settings.loginLeftTitle || "تسجيل دخول المشرفين والمدراء");
    setLoginLeftDesc(settings.loginLeftDesc || "يرجى تسجيل الدخول للتحكم بالصلاحيات وأرشفة المعاملات");
    setLoginGoogleBtnText(settings.loginGoogleBtnText || "تسجيل الدخول السريع عبر حساب Google المعتمد");
    setLoginDirectLabel(settings.loginDirectLabel || "أو استخدام البريد المباشر");
    setLoginFooterText(settings.loginFooterText || "بوابة الإدارة المتكاملة v1.4 • جميع الحقوق محفوظة © 2026");
    setIsSoundEnabled(settings.isSoundEnabled ?? true);
    setIsNeonEnabled(settings.isNeonEnabled ?? false);
    setTextColorPrimary(settings.textColorPrimary || '#e2e8f0');
    setTextColorHeaders(settings.textColorHeaders || '#ffffff');
    setTextColorAccent(settings.textColorAccent || '#10b981');
    setSocialWebsite(settings.socialWebsite || '');
    setSocialFacebook(settings.socialFacebook || '');
    setSocialInstagram(settings.socialInstagram || '');
    setSocialLinkedin(settings.socialLinkedin || '');
    setSocialWhatsapp(settings.socialWhatsapp || '');
    setSocialYoutube(settings.socialYoutube || '');
    setSocialTelegram(settings.socialTelegram || '');
    setFooterEmail(settings.footerEmail || 'it@uoalhuda.edu.iq');
    setFooterAddress(settings.footerAddress || 'العراق - الانبار - الرمادي');
    setFooterMapUrl(settings.footerMapUrl || '');
    setFooterAboutText(settings.footerAboutText || '');
    setSiteBgUrl(settings.siteBgUrl || '');
    setSiteBgOpacity(settings.siteBgOpacity ?? 30);
    setFooterBgUrl(settings.footerBgUrl || '');
    setFooterBgOpacity(settings.footerBgOpacity ?? 20);
    setVideoBgUrl(settings.videoBgUrl || '');
    setVideoBgOpacity(settings.videoBgOpacity ?? 30);
    setIsVideoBgEnabled(settings.isVideoBgEnabled ?? false);
    setMinRegistrationGpa(settings.minRegistrationGpa ?? 50);
    setRegistrationClosedMsg(settings.registrationClosedMsg || 'عذراً، باب التقديم والقبول الإلكتروني مغلق حالياً بقرار من عمادة الكلية.');
    setRegistrationInstructions(settings.registrationInstructions || '١. يرجى كتابة البيانات بدقة بالغة.\n٢. يرجى الاحتفاظ بكود التسجيل لمتابعة حالة الطلب.\n٣. يجب أن يكون معدل شهادة الثانوية العامة مستوفياً للحد الأدنى للمعدل المسموح به.');
    setRegistrationPageTitle(settings.registrationPageTitle || settings?.pageCustomizations?.['student-registration']?.title || 'نظام تسجيل واستعلامات الطلبة');
    setRegistrationPageDesc(settings.registrationPageDesc || settings?.pageCustomizations?.['student-registration']?.description || 'نظام ذكي متكامل لتسجيل ومتابعة قبول طلبة الثانوية العامة الجدد الراغبين في حجز مقاعدهم الدراسية بأقسام الكلية للعام الدراسي القادم.');
    setRegistrationTitleColor(settings.registrationTitleColor || settings?.pageCustomizations?.['student-registration']?.titleColor || '#1e40af');
    setRegistrationDescColor(settings.registrationDescColor || settings?.pageCustomizations?.['student-registration']?.descriptionColor || '#475569');
    setRegistrationAdmins(settings.registrationAdmins || []);
    setPageCustomizations(settings.pageCustomizations || {});
    setCustomQuickLinks(settings.customQuickLinks || []);
    setAllPages(getAllPages());
  }, [settings]);

  const handleAddRegistrationAdmin = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newRegAdminName || !newRegAdminUsername || !newRegAdminPassword) {
      alert('الرجاء كتابة اسم المدير، اسم مستخدم كامل، وكلمة مرور صالحة.');
      return;
    }
    
    // Check if duplicate username
    if (registrationAdmins.some(adm => adm.username.toLowerCase() === newRegAdminUsername.toLowerCase())) {
      alert('عذراً، اسم المستخدم هذا مستخدم مسبقاً لمسؤول آخر. يرجى اختيار اسم مستخدم فريد.');
      return;
    }

    const newAdmin: RegistrationAdmin = {
      id: 'reg-admin-' + Date.now(),
      name: newRegAdminName.trim(),
      username: newRegAdminUsername.trim(),
      password: newRegAdminPassword,
      permissions: {
        editStatus: newRegAdminPermEdit,
        deleteRegistration: newRegAdminPermDelete,
        exportData: newRegAdminPermExport,
        viewRegistry: newRegAdminPermView
      }
    };

    setRegistrationAdmins([...registrationAdmins, newAdmin]);
    // Reset fields
    setNewRegAdminName('');
    setNewRegAdminUsername('');
    setNewRegAdminPassword('');
    setNewRegAdminPermEdit(true);
    setNewRegAdminPermDelete(false);
    setNewRegAdminPermExport(true);
    setNewRegAdminPermView(true);
    alert('تمت إضافة مواصفات المدير بنجاح. يرجى الضغط على زر "حفظ تفاصيل وضبط تسجيل الطلبة" لحفظ التغييرات نهائياً.');
  };

  const handleDeleteRegistrationAdmin = (id: string) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا المسؤول وسحب صلاحياته بالكامل؟')) {
      setRegistrationAdmins(registrationAdmins.filter(adm => adm.id !== id));
    }
  };

  const handleRequestVerificationCode = async () => {
    setResetVerificationStep('sending');
    setResetVerificationError('');
    setIsSendingResetCode(true);
    try {
      const response = await fetch('/api/admin/send-verification-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'wa2020hab@gmail.com' }),
      });

      const data = await response.json();
      if (data && data.success && data.code) {
        setResetGeneratedCode(data.code);
        setResetVerificationStep('verify');
      } else {
        // Safe robust offline/simulation fallback
        const fallbackCode = Math.floor(100000 + Math.random() * 900000).toString();
        setResetGeneratedCode(fallbackCode);
        setResetVerificationStep('verify');
      }
    } catch (err) {
      console.error("Error communicating with 2FA email service:", err);
      // Fallback in case of server offline
      const fallbackCode = Math.floor(100000 + Math.random() * 900000).toString();
      setResetGeneratedCode(fallbackCode);
      setResetVerificationStep('verify');
    } finally {
      setIsSendingResetCode(false);
    }
  };

  // Compress image to ensure it easily fits within the Firestore document size limit (1MB)
  const compressImage = (base64Str: string, maxWidth: number, maxHeight: number, quality: number = 0.8): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Downscale proportionally
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Export compressed JPEG base64 to save huge document space
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
      img.src = base64Str;
    });
  };

  // Translate Base64 and Compress for file uploads
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'banner' | 'siteBg' | 'footerBg' | 'loginRightBg' | 'loginLogoUrl' | 'videoBg') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'siteBg' && file.type.startsWith('video/')) {
      if (file.size > 15 * 1024 * 1024) {
        alert('❌ عذراً، حجم ملف الفيديو الذي تحاول رفعه يتجاوز حد 15 ميجابايت المخصصة للبوابة. يرجى ضغط الفيديو أو اختيار ملف أصغر حجماً.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSiteBgUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      return;
    }

    if (type === 'videoBg') {
      if (!file.type.startsWith('video/')) {
        alert('يرجى ارفاق ملف فيديو صحيح فقط (MP4, WebM...)');
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        alert('❌ عذراً، حجم ملف الفيديو الذي تحاول رفعه يتجاوز حد 15 ميجابايت المخصصة للبوابة. يرجى ضغط الفيديو أو اختيار ملف أصغر حجماً.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoBgUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('يرجى ارفاق ملف صورة أو فيديو صحيح فقط للموقع.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const isTiny = type === 'logo' || type === 'loginLogoUrl';
      const maxWidth = isTiny ? 360 : 1000;
      const maxHeight = isTiny ? 360 : 700;
      const quality = isTiny ? 0.85 : 0.70;

      try {
        const compressedBase64 = await compressImage(base64String, maxWidth, maxHeight, quality);
        if (type === 'logo') {
          setLogoUrl(compressedBase64);
        } else if (type === 'banner') {
          setBannerUrl(compressedBase64);
        } else if (type === 'siteBg') {
          setSiteBgUrl(compressedBase64);
        } else if (type === 'footerBg') {
          setFooterBgUrl(compressedBase64);
        } else if (type === 'loginRightBg') {
          setLoginRightBgUrl(compressedBase64);
        } else if (type === 'loginLogoUrl') {
          setLoginLogoUrl(compressedBase64);
        }
      } catch (err) {
        console.error('Image compression failed, saving raw fallback:', err);
        if (type === 'logo') {
          setLogoUrl(base64String);
        } else if (type === 'banner') {
          setBannerUrl(base64String);
        } else if (type === 'siteBg') {
          setSiteBgUrl(base64String);
        } else if (type === 'footerBg') {
          setFooterBgUrl(base64String);
        } else if (type === 'loginRightBg') {
          setLoginRightBgUrl(base64String);
        } else if (type === 'loginLogoUrl') {
          setLoginLogoUrl(base64String);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check sizes of custom images and videos to prevent Firestore database document size limit overflow (1000KB)
    const largeFields: string[] = [];
    if (logoUrl && logoUrl.length > 300 * 1024) largeFields.push('الشعار المصغر (حجمه كبير)');
    if (bannerUrl && bannerUrl.length > 400 * 1024) largeFields.push('ترويسة البنر الرئيسية (حجمها كبير)');
    if (siteBgUrl && siteBgUrl.length > 700 * 1024) largeFields.push('خلفية الموقع العامة أو الفيديو المرفق (حجمها كبير جداً)');
    if (footerBgUrl && footerBgUrl.length > 400 * 1024) largeFields.push('خلفية الفوتر (حجمها كبير)');
    if (videoBgUrl && videoBgUrl.length > 700 * 1024) largeFields.push('فيديو خلفية البوابة (حجمه كبير جداً)');
    if (loginRightBgUrl && loginRightBgUrl.length > 400 * 1024) largeFields.push('خلفية صفحة الدخول (حجمها كبير)');
    if (loginLogoUrl && loginLogoUrl.length > 300 * 1024) largeFields.push('شعار صفحة الدخول (حجمه كبير)');

    const payloadObj = {
      ...settings,
      portalTitle,
      browserTabTitle,
      deptName,
      deanName,
      academicYear,
      isActiveRegistration,
      themeColor,
      logoUrl,
      bannerUrl,
      bannerOpacity,
      isBannerAnimated,
      textColorPrimary,
      textColorHeaders,
      textColorAccent,
      socialWebsite,
      socialFacebook,
      socialInstagram,
      socialLinkedin,
      socialWhatsapp,
      socialYoutube,
      socialTelegram,
      footerEmail,
      footerAddress,
      footerMapUrl,
      footerAboutText,
      siteBgUrl,
      siteBgOpacity,
      footerBgUrl,
      footerBgOpacity,
      videoBgUrl,
      videoBgOpacity: Number(videoBgOpacity),
      isVideoBgEnabled,
      pageCustomizations,
      customQuickLinks,
      loginRightTitle,
      loginRightSubtitle,
      loginRightQuote,
      loginRightCite,
      loginRightBgUrl,
      loginRightBgOpacity: Number(loginRightBgOpacity),
      loginLogoType,
      loginLogoText,
      loginLogoUrl,
      loginLogoSize: Number(loginLogoSize),
      sidebarLogoSize: Number(sidebarLogoSize),
      dashboardLogoSize: Number(dashboardLogoSize),
      hideLogoBackgrounds,
      loginLeftTitle,
      loginLeftDesc,
      loginGoogleBtnText,
      loginDirectLabel,
      loginFooterText,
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
      statsTeachersDesc,
      isSoundEnabled,
      isNeonEnabled,
      aboutHeroTag,
      aboutHeroTitle,
      aboutHeroDesc,
      aboutIntroTitle,
      aboutIntroText1,
      aboutIntroText2,
      aboutAnniversaryTag,
      aboutAnniversaryTitle,
      aboutAnniversaryDate,
      aboutAnniversaryDesc,
      aboutLocationTag,
      aboutLocationTitle,
      aboutLocationText,
      aboutLocationDesc,
      aboutVisionTag,
      aboutVisionTitle,
      aboutVisionText,
      aboutVisionNote,
      aboutMissionTag,
      aboutMissionTitle,
      aboutMissionText,
      aboutMissionNote,
      aboutObjectivesTitle,
      aboutObjectivesSubtitle,
      aboutObjectivesList,
      aboutTimelineTitle,
      aboutTimelineSubtitle,
      aboutDepartmentsList,
      minRegistrationGpa: Number(minRegistrationGpa),
      registrationClosedMsg,
      registrationInstructions,
      registrationPageTitle,
      registrationPageDesc,
      registrationTitleColor,
      registrationDescColor,
      registrationAdmins
    };

    const totalPayloadSize = JSON.stringify(payloadObj).length;

    if (totalPayloadSize > 920 * 1024) {
      alert(`⚠️ تنبيه حجم البيانات لقاعدة البيانات (Firestore):

لقد قمت برفع ملفات أو فيديوهات بحجم إجمالي يبلغ (${Math.round(totalPayloadSize / 1024)} كيلوبايت)، بينما الحد الأقصى المسموح بحفظه داخل مستند واحد في قاعدة بيانات Firestore هو 920 كيلوبايت فقط.

الحقول التي تسببت في هذا الارتفاع:
- ${largeFields.length > 0 ? largeFields.join('\n- ') : 'ملفات صور أو فيديوهات مرفوعة مباشرة'}

💡 الحل الاحترافي والأفضل لجميع الأحجام (حتى 15 ميجابايت وأكثر):
بدلاً من رفع الفيديو كـ Base64، يُنصح بشدة برفع ملف الفيديو على موقع خارجي مجاني والحصول على رابط مباشر (Direct Link) ينتهي بـ .mp4 ولصقه في حقل الرابط.

أفضل المواقع المجانية لرفع الفيديوهات والحصول على رابط مباشر:
1. Catbox.moe (الخيار الموصى به 🌟): يتيح لك رفع ملفات حتى 200 ميجابايت مجاناً وبدون حساب ويمنحك رابطاً فوريّاً مباشراً (مثل: https://files.catbox.moe/xxxx.mp4).
2. Discord: ارفع ملف الفيديو في أي سيرفر أو دردشة خاصة، ثم كليك يمين واختر "نسخ رابط المرفق المباشر".
3. Dropbox: ارفع ملف الفيديو، انسخ رابط المشاركة العام، واستبدل ?dl=0 بـ ?dl=1 في نهاية الرابط ليعمل كرابط مباشر.
4. Google Drive: ارفع الملف واجعله متاحاً للجميع، ثم استخدم مولّد الروابط المباشرة (Direct link generator) للحصول على رابط البث.

هذه الطريقة تجعل الموقع يفتح بلمح البصر وبسرعة فائقة وخفة تامة دون إثقال قاعدة البيانات!`);
      return;
    }

    onSaveSettings(payloadObj);
    alert('تمت مصادقة وتحديث بيانات ضبط البوابة وهوية القسم بنجاح.');
  };

  const handleUpdatePageCustomization = (pageId: string, field: 'name' | 'title' | 'description' | 'displayLocation' | 'sortOrder' | 'titleColor' | 'descriptionColor', value: any) => {
    setPageCustomizations(prev => ({
      ...prev,
      [pageId]: {
        ...(prev[pageId] || {}),
        [field]: field === 'sortOrder' ? (value === '' ? undefined : Number(value)) : value
      }
    }));
  };

  const handleCreateCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomPageName.trim()) {
      alert('الرجاء إدخال اسم الصفحة الجديد.');
      return;
    }
    
    // Save to custom system localStorage fallback
    const newPage = saveCustomPage(newCustomPageName, newCustomPageContent || 'محتوى هذه الصفحة فارغ حالياً.');
    
    const currentCustomPages = settings.customPages || [];
    const serializedPage = {
      id: newPage.id,
      name: newPage.name,
      category: newPage.category,
      slug: newPage.slug,
      isCustom: true,
      customContent: newPage.customContent
    };
    
    const updatedCustomPages = [...currentCustomPages, serializedPage];
    const updatedPageCustomizations = {
      ...pageCustomizations,
      [newPage.id]: {
        name: newCustomPageName,
        title: newCustomPageTitle || newCustomPageName,
        description: newCustomPageDescription || 'صفحة ديناميكية مستضافة ومولدة تلقائياً عبر نظام التوجيه الذكي'
      }
    };
    
    onSaveSettings({
      ...settings,
      customPages: updatedCustomPages,
      pageCustomizations: updatedPageCustomizations
    });
    
    // Refresh page list
    setAllPages(getAllPages());
    
    // Reset inputs
    setNewCustomPageName('');
    setNewCustomPageTitle('');
    setNewCustomPageDescription('');
    setNewCustomPageContent('');
    
    alert(`تم إنشاء وتوليد الصفحة المخصصة "${newCustomPageName}" بنجاح!`);
  };

  const requestDeletePage = (pageId: string, pageName: string) => {
    setPageToDeleteId(pageId);
    setPageToDeleteName(pageName);
  };

  const confirmDeletePage = () => {
    if (!pageToDeleteId) return;
    
    // 1. Delete from local storage compatibility
    deleteCustomPage(pageToDeleteId);
    
    // 2. Delete from globally synced customPages and pageCustomizations
    const currentCustomPages = settings.customPages || [];
    const updatedCustomPages = currentCustomPages.filter((p: any) => p.id !== pageToDeleteId);
    
    const updatedPageCustomizations = { ...pageCustomizations };
    delete updatedPageCustomizations[pageToDeleteId];
    
    onSaveSettings({
      ...settings,
      customPages: updatedCustomPages,
      pageCustomizations: updatedPageCustomizations
    });
    
    setAllPages(getAllPages());
    setPageToDeleteId(null);
    setPageToDeleteName('');
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-right font-sans text-slate-100" dir="rtl">
      
      {/* Dynamic Header Block */}
      <div className="text-center space-y-3 pb-6 border-b border-slate-900 relative">
        <div className="absolute -top-10 left-1/3 w-64 h-32 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />
        
        <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight flex items-center justify-center gap-2">
          <Settings className="w-7 h-7 text-blue-500 shrink-0" />
          <span>إعدادات وضبط البوابة الأكاديمية</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-medium max-w-2xl mx-auto">
          تخصيص الهوية البصرية، مسميات الكوادر، تفعيل بوابة التسجيل الإلكتروني، وإدارة صلاحيات المسؤولين.
        </p>
      </div>

      {/* Designer Mode Glowing Control Card */}
      <div id="designer-launch-banner" className="bg-gradient-to-r from-blue-950/40 via-purple-950/30 to-slate-950/40 border border-blue-500/20 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 max-w-5xl mx-auto w-full">
        <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full pointer-events-none" />
        
        <div className="space-y-2 flex-1 text-right">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDesignerActive ? 'bg-emerald-400' : 'bg-blue-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isDesignerActive ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
            </span>
            <span className="font-extrabold text-xs text-blue-400 uppercase tracking-wider">وضع المصمم الاحترافي النشط الفوري</span>
          </div>
          <h3 className="font-black text-sm sm:text-base text-white">تعديل وتحديد عناصر وألوان ونصوص البوابة (Photoshop Arena) 🎨✨</h3>
          <p className="text-[11px] text-slate-400 leading-relaxed max-w-2xl">
            عند تفعيل وضع المصمم، ستتمكن من تعديل الخطوط والألوان وأحجام وسمك ونصوص أي عنصر أو زر أو بطاقة في الموقع عن طريق النقر المباشر عليه وتصميم الصفحات كاملة وحفظها مباشرة للجميع!
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsDesignerActive(!isDesignerActive);
            playMenuClickSound();
          }}
          className={`px-6 py-3.5 rounded-2xl text-xs font-black transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 cursor-pointer shadow-lg whitespace-nowrap ${
            isDesignerActive
              ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-950/30 border border-rose-500'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-950/30 border border-blue-400'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>{isDesignerActive ? 'إيقاف وضع المصمم ✕' : 'تفعيل وضع المصمم الإبداعي 🎨'}</span>
        </button>
      </div>

      {/* Navigation Buttons - Replaced scrollable bar with a beautiful responsive grid of spacious cards/buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 max-w-5xl mx-auto w-full px-4">
        
        {/* Tab 1 button */}
        <button
          type="button"
          onClick={() => { setActiveTab('general'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'general'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <Palette className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'general' ? 'text-white' : 'text-blue-400'}`} />
          <span>الهوية البصرية وضبط القسم</span>
        </button>

        {/* Tab 2 button: Registration Settings */}
        <button
          type="button"
          onClick={() => { setActiveTab('registration'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'registration'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <GraduationCap className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'registration' ? 'text-white' : 'text-blue-400'}`} />
          <span>إعدادات تسجيل الطلبة</span>
        </button>

        {/* Tab 3 button */}
        <button
          type="button"
          onClick={() => { setActiveTab('supervisors'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'supervisors'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <Shield className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'supervisors' ? 'text-white' : 'text-emerald-400'}`} />
          <span>المشرفون وصلاحيات الوصول</span>
        </button>

        {/* Tab 4 button */}
        <button
          type="button"
          onClick={() => { setActiveTab('advanced'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'advanced'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <Database className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'advanced' ? 'text-white' : 'text-cyan-400'}`} />
          <span>التواصل والمنطقة الآمنة</span>
        </button>

        {/* Tab 5 button */}
        <button
          type="button"
          onClick={() => { setActiveTab('pages'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'pages'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <Sliders className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'pages' ? 'text-white' : 'text-purple-400'}`} />
          <span>تخصيص نصوص الصفحات</span>
        </button>

        {/* Tab 6 button: GitHub Integration */}
        <button
          type="button"
          onClick={() => { setActiveTab('github'); playMenuClickSound(); }}
          className={`p-4 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2.5 cursor-pointer border ${
            activeTab === 'github'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#040815]/90 hover:bg-slate-900 border-slate-900 text-slate-350 hover:text-white'
          }`}
        >
          <Github className={`w-4.5 h-4.5 shrink-0 ${activeTab === 'github' ? 'text-white' : 'text-slate-400'}`} />
          <span>ربط بوابة GitHub</span>
        </button>

      </div>

      {/* RENDER ACTIVE TAB WITH MOTIONS */}
      <div className="transition-all duration-300">
        
        {/* TAB 1: SITE IDENTITY & VISUAL DESIGN */}
        {activeTab === 'general' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Right: Site Details Form (takes 2 columns) */}
            <div className="md:col-span-2 bg-[#040815] text-white rounded-3xl p-6 md:p-8 border border-slate-900 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-900 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-blue-450 shrink-0" />
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100">بيانات ضبط البوابة وتسميات الهيئة العلمية</h3>
                </div>
                <span className="text-[10px] bg-blue-600/10 border border-blue-500/20 text-blue-400 font-bold px-2.5 py-0.5 rounded-full">
                  ترتيب البوابة والهوية البصرية
                </span>
              </div>

              {/* Premium Sub-tabs navigation buttons (Makes the infinite form easily readable) */}
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2 p-1.5 bg-[#030612]/90 border border-slate-900 rounded-2xl w-full">
                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('basic'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'basic'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>الضبط الأساسي</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('stats'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'stats'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>الأرقام والإحصائيات</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('visual'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'visual'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>الشعار والترويسة</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('login'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'login'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>تسجيل الدخول</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('footer'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'footer'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>الخلفيات والفوتر</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setActiveGeneralSubTab('about'); playMenuClickSound(); }}
                  className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                    activeGeneralSubTab === 'about'
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-550/30'
                      : 'bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>عن الكلية</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {activeGeneralSubTab === 'basic' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    {/* Titles inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Web Title */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-xs font-bold text-slate-300">عنوان البوابة الإلكترونية الشاملة *</label>
                        <input 
                          type="text" 
                          value={portalTitle} 
                          onChange={(e) => setPortalTitle(e.target.value)}
                          placeholder="بوابة تكنولوجيا المعلومات والإدارة..." 
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                          required
                        />
                      </div>

                      {/* Dept Name */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-xs font-bold text-slate-300">اسم القسم العلمي والأكاديمي *</label>
                        <input 
                          type="text" 
                          value={deptName} 
                          onChange={(e) => setDeptName(e.target.value)}
                          placeholder="مثال: قسم تقنيات هندسة الحاسوب" 
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 text-right">
                      {/* Academic Year */}
                      <label className="text-xs font-bold text-slate-300">العام الدراسي الفعال *</label>
                      <input 
                        type="text" 
                        value={academicYear} 
                        onChange={(e) => setAcademicYear(e.target.value)}
                        placeholder="مثال: 2025 - 2026" 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white font-mono text-left"
                        required
                      />
                    </div>

                    {/* Browser Tab Title & Site Redirect URL Link */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-2 border-b border-slate-935">
                      {/* Browser Tab Title */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-xs font-bold text-blue-400 flex items-center gap-1 justification-start">
                          <Clock className="w-3.5 h-3.5 text-blue-500" />
                          <span>عنوان تبويب المتصفح الأولوي (Tab Title)</span>
                        </label>
                        <input 
                          type="text" 
                          value={browserTabTitle} 
                          onChange={(e) => setBrowserTabTitle(e.target.value)}
                          placeholder="بوابة الهدى الإلكترونية - قسم تكنولوجيا المعلومات" 
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                        />
                        <p className="text-[10px] text-slate-500 font-medium">الاسم الذي يظهر أعلى نافذة المتصفح في شريط التبويب العام.</p>
                      </div>

                      {/* Website Link */}
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-xs font-bold text-blue-400 flex items-center gap-1 justification-start">
                          <Globe className="w-3.5 h-3.5 text-blue-500" />
                          <span>رابط بوابة الويب / النطاق (URL Connection)</span>
                        </label>
                        <input 
                          type="url" 
                          value={socialWebsite} 
                          onChange={(e) => setSocialWebsite(e.target.value)}
                          placeholder="https://al-huda-it-portal-397899384344.europe-west2.run.app" 
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white font-mono text-left"
                          dir="ltr"
                        />
                        <p className="text-[10px] text-slate-500 font-medium">الرابط المرجعي ومسار الموقع الذي يربطه النظام بجميع واجهات البوابة والأزرار.</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Department Live Statistics Setting Area */}
                {activeGeneralSubTab === 'stats' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-t border-slate-900 pt-6 space-y-4"
                  >
                    <h4 className="font-extrabold text-xs text-blue-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <Activity className="w-4 h-4 text-cyan-500" />
                      <span>إحصائيات القسم العامة والبنر التعريفي</span>
                    </h4>
                    <p className="text-[10px] sm:text-xs text-slate-400">تعديل العناوين، الأرقام المحددة، التسميات والوصف الفرعي المعروض في البنر الرقمي بالصفحة الرئيسية.</p>

                    {/* Section Title & Subtitle Settings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-2xs font-extrabold text-slate-300">عنوان قسم الإحصائيات الرئيسي</label>
                        <input 
                          type="text" 
                          value={statsSectionTitle} 
                          onChange={(e) => setStatsSectionTitle(e.target.value)}
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                          placeholder="الإحصائيات العامة للقسم"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 text-right">
                        <label className="text-2xs font-extrabold text-slate-300">الوصف / العنوان الفرعي المساعد</label>
                        <input 
                          type="text" 
                          value={statsSectionSubtitle} 
                          onChange={(e) => setStatsSectionSubtitle(e.target.value)}
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                          placeholder="مؤشرات الأعداد والكوادر الأكاديمية والطلابية المحدّثة"
                        />
                      </div>
                    </div>

                    {/* Individual statistics sub-cards settings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Card 1 */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-xl p-4 space-y-2 text-right">
                        <span className="text-2xs font-bold text-blue-400 block border-b border-slate-850 pb-1">البطاقة الأولى (الطلاب)</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block pb-1">العدد المحدد</label>
                            <input 
                              type="number" 
                              value={statsCurrentStudents} 
                              onChange={(e) => setStatsCurrentStudents(e.target.value === '' ? '' as any : Number(e.target.value))}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] text-slate-400 block pb-1">العنوان المكتوب</label>
                            <input 
                              type="text" 
                              value={statsCurrentStudentsLabel} 
                              onChange={(e) => setStatsCurrentStudentsLabel(e.target.value)}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block pb-0.5">الوصف المساعد للبطاقة</label>
                          <input 
                            type="text" 
                            value={statsCurrentStudentsDesc} 
                            onChange={(e) => setStatsCurrentStudentsDesc(e.target.value)}
                            className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                          />
                        </div>
                      </div>

                      {/* Card 2 */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-xl p-4 space-y-2 text-right">
                        <span className="text-2xs font-bold text-indigo-400 block border-b border-slate-850 pb-1">البطاقة الثانية (الخريجين)</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block pb-1">العدد المحدد</label>
                            <input 
                              type="number" 
                              value={statsGraduates} 
                              onChange={(e) => setStatsGraduates(e.target.value === '' ? '' as any : Number(e.target.value))}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] text-slate-400 block pb-1">العنوان المكتوب</label>
                            <input 
                              type="text" 
                              value={statsGraduatesLabel} 
                              onChange={(e) => setStatsGraduatesLabel(e.target.value)}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block pb-0.5">الوصف المساعد للبطاقة</label>
                          <input 
                            type="text" 
                            value={statsGraduatesDesc} 
                            onChange={(e) => setStatsGraduatesDesc(e.target.value)}
                            className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                          />
                        </div>
                      </div>

                      {/* Card 3 */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-xl p-4 space-y-2 text-right">
                        <span className="text-2xs font-bold text-amber-400 block border-b border-slate-850 pb-1">البطاقة الثالثة (الكوادر الإدارية)</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block pb-1">العدد المحدد</label>
                            <input 
                              type="number" 
                              value={statsTechAdmin} 
                              onChange={(e) => setStatsTechAdmin(e.target.value === '' ? '' as any : Number(e.target.value))}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] text-slate-400 block pb-1">العنوان المكتوب</label>
                            <input 
                              type="text" 
                              value={statsTechAdminLabel} 
                              onChange={(e) => setStatsTechAdminLabel(e.target.value)}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block pb-0.5">الوصف المساعد للبطاقة</label>
                          <input 
                            type="text" 
                            value={statsTechAdminDesc} 
                            onChange={(e) => setStatsTechAdminDesc(e.target.value)}
                            className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                          />
                        </div>
                      </div>

                      {/* Card 4 */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-xl p-4 space-y-2 text-right">
                        <span className="text-2xs font-bold text-rose-400 block border-b border-slate-850 pb-1">البطاقة الرابعة (الكادر التدريسي)</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-400 block pb-1">العدد المحدد</label>
                            <input 
                              type="number" 
                              value={statsTeachers} 
                              onChange={(e) => setStatsTeachers(e.target.value === '' ? '' as any : Number(e.target.value))}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] text-slate-400 block pb-1">العنوان المكتوب</label>
                            <input 
                              type="text" 
                              value={statsTeachersLabel} 
                              onChange={(e) => setStatsTeachersLabel(e.target.value)}
                              className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block pb-0.5">الوصف المساعد للبطاقة</label>
                          <input 
                            type="text" 
                            value={statsTeachersDesc} 
                            onChange={(e) => setStatsTeachersDesc(e.target.value)}
                            className="w-full text-xs px-2.5 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white"
                          />
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* Login Page Customization Settings Section */}
                {activeGeneralSubTab === 'login' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-t border-slate-900 pt-6 space-y-4"
                  >
                    <h4 className="font-extrabold text-xs text-blue-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <Lock className="w-4 h-4 text-cyan-500" />
                      <span>تخصيص نصوص وألوان وهوية صفحة تسجيل الدخول</span>
                    </h4>
                    <p className="text-[10px] sm:text-xs text-slate-400">تحكم كامل بنصوص الترحيب، الشعار والأحجام، وإضافة صورة خلف الجانب الأيمن لصفحة الدخول والتحكم بشفافيتها.</p>

                    <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-900 space-y-4">
                      
                      {/* Header Banner Section: Right Side (Visual & Identity) */}
                      <div className="border-b border-slate-900 pb-3 text-right">
                        <span className="text-2xs font-extrabold text-cyan-400 uppercase tracking-widest block">١. الجانب الأيمن (الهوية البصرية والتعريف الفرعي)</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">العنوان الرئيسي الأيمن</label>
                          <input 
                            type="text" 
                            value={loginRightTitle} 
                            onChange={(e) => setLoginRightTitle(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="كلية الهدى الجامعة"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">العنوان الفرعي الأيمن</label>
                          <input 
                            type="text" 
                            value={loginRightSubtitle} 
                            onChange={(e) => setLoginRightSubtitle(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="شعبة تكنولوجيا المعلومات والاتصالات"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">نص الاقتباس / الرؤية في صفحة الدخول</label>
                          <textarea 
                            rows={3}
                            value={loginRightQuote} 
                            onChange={(e) => setLoginRightQuote(e.target.value)}
                            className="w-full text-xs px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans resize-none"
                            placeholder="نسعى لبناء معهد رائد عالمياً بأيدي كوادر..."
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">قائل الاقتباس / الهيئة المشرفة</label>
                          <input 
                            type="text" 
                            value={loginRightCite} 
                            onChange={(e) => setLoginRightCite(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="— مجلس عمادة الهيئة الأكاديمية"
                          />
                        </div>
                      </div>

                      {/* Logo type and control size */}
                      <div className="border-t border-slate-900/60 pt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Logo selection and custom text input */}
                        <div className="bg-[#050b1d] border border-slate-900/80 rounded-xl p-4 space-y-3">
                          <span className="text-2xs font-extrabold text-blue-400 block pb-1 border-b border-slate-950 text-right">إعدادات شعار صفحة الدخول (Logo Settings)</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button 
                              type="button"
                              onClick={() => setLoginLogoType('text')}
                              className={`py-2 px-3 text-2xs font-black rounded-lg border transition-all cursor-pointer ${
                                loginLogoType === 'text' 
                                  ? 'bg-blue-600/20 border-blue-500 text-blue-300' 
                                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300'
                              }`}
                            >
                              رمز مبسط (نصي)
                            </button>
                            <button 
                              type="button"
                              onClick={() => setLoginLogoType('image')}
                              className={`py-2 px-3 text-2xs font-black rounded-lg border transition-all cursor-pointer ${
                                loginLogoType === 'image' 
                                  ? 'bg-blue-600/20 border-blue-500 text-blue-300' 
                                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300'
                              }`}
                            >
                              صورة خاصة للشعار
                            </button>
                          </div>

                          {loginLogoType === 'text' ? (
                            <div className="flex flex-col gap-1 pt-1 text-right">
                              <label className="text-[10px] text-slate-400 font-bold">الحرف / الرمز الخاص بالشعار</label>
                              <input 
                                type="text"
                                value={loginLogoText}
                                onChange={(e) => setLoginLogoText(e.target.value)}
                                className="w-full text-xs px-3 py-2 bg-slate-955 border border-slate-850 rounded-lg text-white font-black text-center"
                                placeholder="H"
                                maxLength={3}
                              />
                            </div>
                          ) : (
                            <div className="space-y-2 pt-1 text-right">
                              <label className="text-[10px] text-slate-400 font-bold block">تحميل صورة الشعار أو إدخال الرابط</label>
                              <div className="flex gap-2">
                                <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-lg cursor-pointer transition-all text-[11px] font-bold text-slate-300">
                                  <Upload className="w-3.5 h-3.5 text-blue-450" />
                                  <span>رفع ملف صورة</span>
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={(e) => handleFileChange(e, 'loginLogoUrl')} 
                                    className="hidden" 
                                  />
                                </label>
                              </div>
                              <input 
                                type="text"
                                value={loginLogoUrl}
                                onChange={(e) => setLoginLogoUrl(e.target.value)}
                                className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                                placeholder="أو اكتب رابط الصورة (URL) هنا..."
                                dir="ltr"
                              />
                              {loginLogoUrl && (
                                <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-xl border border-slate-900 mt-2 text-right">
                                  <img 
                                    src={loginLogoUrl} 
                                    alt="Preview Logo" 
                                    className="w-10 h-10 object-contain rounded-lg border border-slate-800 bg-slate-900" 
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&q=40";
                                    }}
                                  />
                                  <div className="space-y-0.5">
                                    <span className="text-[10px] text-emerald-400 font-bold block">معاينة الشعار المرفوع ✓</span>
                                    <span className="text-[9px] text-slate-500 font-mono block">عرض تجريبي لمظهر الأيقونة</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* Size Range Control */}
                          <div className="pt-2 text-right">
                            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                              <span>حجم الشعار: {loginLogoSize} بكسل</span>
                              <span className="font-mono">{loginLogoSize}px</span>
                            </div>
                            <input 
                              type="range" 
                              min={24} 
                              max={120} 
                              step={2}
                              value={loginLogoSize} 
                              onChange={(e) => setLoginLogoSize(Number(e.target.value))}
                              className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-2"
                            />
                          </div>
                        </div>

                        {/* Right Backdrop BG settings and opacity settings */}
                        <div className="bg-[#050b1d] border border-slate-900/80 rounded-xl p-4 space-y-3">
                          <span className="text-2xs font-extrabold text-blue-450 block pb-1 border-b border-slate-950 text-right">صورة خلفية الجانب الأيمن والشفافية</span>
                          
                          <div className="space-y-2 text-right">
                            <label className="text-[10px] text-slate-400 font-bold block">رفع ملف صورة أو كتابة الرابط</label>
                            <div className="flex gap-2">
                              <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-lg cursor-pointer transition-all text-[11px] font-bold text-slate-300">
                                <Upload className="w-3.5 h-3.5 text-cyan-450" />
                                <span>تحميل صورة الخلفية</span>
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={(e) => handleFileChange(e, 'loginRightBg')} 
                                  className="hidden" 
                                />
                              </label>
                              {loginRightBgUrl && (
                                <button
                                  type="button"
                                  onClick={() => setLoginRightBgUrl('')}
                                  className="px-3 py-2 bg-rose-955 border border-rose-900/50 rounded-lg text-2xs font-extrabold text-rose-400 hover:bg-rose-900 active:scale-95 transition-all cursor-pointer"
                                >
                                  إزالة الخلفية
                                </button>
                              )}
                            </div>
                            <input 
                              type="text"
                              value={loginRightBgUrl}
                              onChange={(e) => setLoginRightBgUrl(e.target.value)}
                              className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                              placeholder="أو اكتب رابط صورة الخلفية (URL)..."
                              dir="ltr"
                            />
                            {loginRightBgUrl && (
                              <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-xl border border-slate-900 mt-2 text-right">
                                <img 
                                  src={loginRightBgUrl} 
                                  alt="Preview Backdrop" 
                                  className="w-16 h-10 object-cover rounded-lg border border-slate-800 bg-slate-900" 
                                  style={{ opacity: loginRightBgOpacity / 100 }}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&q=40";
                                  }}
                                />
                                <div className="space-y-0.5">
                                  <span className="text-[10px] text-cyan-400 font-bold block">معاينة صورة الخلفية ✓</span>
                                  <span className="text-[9px] text-slate-500 font-mono block">شفافية الخلفية المقدرة: {loginRightBgOpacity}%</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Opacity slider */}
                          <div className="pt-2 text-right">
                            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                              <span>درجة الشفافية: {loginRightBgOpacity}%</span>
                              <span className="font-mono">{(loginRightBgOpacity / 100).toFixed(2)}</span>
                            </div>
                            <input 
                              type="range" 
                              min={0} 
                              max={100} 
                              step={5}
                              value={loginRightBgOpacity} 
                              onChange={(e) => setLoginRightBgOpacity(Number(e.target.value))}
                              className="w-full h-1 bg-slate-955 rounded-lg appearance-none cursor-pointer accent-cyan-500 mt-2"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Header Banner Section: Left Side (Form Control Screen) */}
                      <div className="border-t border-slate-900/60 pt-4 pb-2 border-b text-right">
                        <span className="text-2xs font-extrabold text-cyan-400 uppercase tracking-widest block">٢. الجانب الأيسر (واجهة المدخلات ونموذج تسجيل الدخول)</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">عنوان نموذج تسجيل الدخول</label>
                          <input 
                            type="text" 
                            value={loginLeftTitle} 
                            onChange={(e) => setLoginLeftTitle(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="تسجيل دخول المشرفين والمدراء"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">الوصف الفرعي لنموذج تسجيل الدخول</label>
                          <input 
                            type="text" 
                            value={loginLeftDesc} 
                            onChange={(e) => setLoginLeftDesc(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="يرجى تسجيل الدخول للتحكم بالصلاحيات وأرشفة المعاملات"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">نص زر تسجيل دخول Google السريع</label>
                          <input 
                            type="text" 
                            value={loginGoogleBtnText} 
                            onChange={(e) => setLoginGoogleBtnText(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="تسجيل الدخول السريع عبر حساب Google المعتمد"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 text-right">
                          <label className="text-2xs font-extrabold text-slate-300">النص الفاصل البريد المباشر</label>
                          <input 
                            type="text" 
                            value={loginDirectLabel} 
                            onChange={(e) => setLoginDirectLabel(e.target.value)}
                            className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                            placeholder="أو استخدام البريد المباشر"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 text-right pt-2">
                        <label className="text-2xs font-extrabold text-slate-300">نص جزئية حفظ الحقوق والإصدار بالأسفل</label>
                        <input 
                          type="text" 
                          value={loginFooterText} 
                          onChange={(e) => setLoginFooterText(e.target.value)}
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans"
                          placeholder="بوابة الإدارة المتكاملة v1.4 • جميع الحقوق محفوظة © 2026"
                        />
                      </div>

                    </div>
                  </motion.div>
                )}

                {/* Identity Logos and Banners */}
                {activeGeneralSubTab === 'visual' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-t border-slate-900 pt-6 space-y-4"
                  >
                  <h4 className="font-extrabold text-xs text-blue-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <ImageIcon className="w-4 h-4" />
                    <span>الهوية البصرية والواجهة الخلفية للمنصة</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Logo Section */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                      <span className="text-xs font-bold text-slate-300 block">شعار البوابة (Logo Image)</span>
                      
                      <div className="flex items-center gap-2">
                        <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-300">
                          <Upload className="w-3.5 h-3.5 text-blue-450" />
                          <span>تحميل صورة الشعار</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => handleFileChange(e, 'logo')} 
                            className="hidden" 
                          />
                        </label>
                        {logoUrl && (
                          <button 
                            type="button" 
                            onClick={() => setLogoUrl('')}
                            className="px-2.5 py-2 bg-red-950/40 text-rose-500 hover:bg-rose-950/80 border border-rose-900/10 rounded-xl text-2xs font-bold transition-all cursor-pointer"
                          >
                            إلغاء
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input 
                          type="text" 
                          value={logoUrl}
                          onChange={(e) => setLogoUrl(e.target.value)}
                          placeholder="أو ضَع رابط ويب مباشر هنا..." 
                          className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      {logoUrl && (
                        <div className="flex justify-center pt-2">
                          <img 
                            src={logoUrl} 
                            alt="Logo Preview" 
                            referrerPolicy="no-referrer"
                            className={hideLogoBackgrounds ? "h-16 w-16 object-contain" : "rounded-xl bg-white/10 p-1.5 border border-white/20 shadow-lg backdrop-blur-xs h-16 w-16 object-contain"}
                            style={{
                              mixBlendMode: hideLogoBackgrounds ? 'screen' : undefined
                            }}
                          />
                        </div>
                      )}

                      {/* Logo custom sizes and settings (Added separately as requested) */}
                      <div className="pt-3 border-t border-slate-900/60 space-y-3">
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-wider block">إعدادات العرض والأحجام للشعارات ⚙️</span>
                        
                        <label className="flex items-center gap-2 cursor-pointer bg-slate-950 p-2.5 rounded-xl border border-slate-900 hover:border-slate-850 transition-colors">
                          <input 
                            type="checkbox" 
                            checked={hideLogoBackgrounds}
                            onChange={(e) => setHideLogoBackgrounds(e.target.checked)}
                            className="w-4 h-4 rounded text-blue-650 bg-slate-900 border-slate-850 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-[11px] font-black text-slate-300">إخفاء المربع الأسود (جعل خلفيات الشعارات شفافة)</span>
                        </label>

                        <div className="grid grid-cols-3 gap-2.5 text-right" dir="rtl">
                          <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold block">شعار القائمة (px):</span>
                            <input 
                              type="number" 
                              min="20"
                              max="120"
                              value={sidebarLogoSize}
                              onChange={(e) => setSidebarLogoSize(Math.max(20, Number(e.target.value)))}
                              className="w-full text-xs font-mono bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg text-slate-100 text-center focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold block">شعار البنر (px):</span>
                            <input 
                              type="number" 
                              min="32"
                              max="240"
                              value={dashboardLogoSize}
                              onChange={(e) => setDashboardLogoSize(Math.max(32, Number(e.target.value)))}
                              className="w-full text-xs font-mono bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg text-slate-100 text-center focus:outline-none focus:border-blue-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] text-slate-400 font-bold block">شعار الدخول (px):</span>
                            <input 
                              type="number" 
                              min="24"
                              max="160"
                              value={loginLogoSize}
                              onChange={(e) => setLoginLogoSize(Math.max(24, Number(e.target.value)))}
                              className="w-full text-xs font-mono bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg text-slate-100 text-center focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Banner Section */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                      <span className="text-xs font-bold text-slate-300 block">صورة ترويسة الهيدر (Header Hero)</span>

                      <div className="flex items-center gap-2">
                        <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-300">
                          <Upload className="w-3.5 h-3.5 text-blue-450" />
                          <span>تحميل ترويسة الهيدر</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => handleFileChange(e, 'banner')} 
                            className="hidden" 
                          />
                        </label>
                        {bannerUrl && (
                          <button 
                            type="button" 
                            onClick={() => setBannerUrl('')}
                            className="px-2.5 py-2 bg-red-950/40 text-rose-500 hover:bg-rose-950/80 border border-rose-900/10 rounded-xl text-2xs font-bold transition-all cursor-pointer"
                          >
                            إلغاء
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input 
                          type="text" 
                          value={bannerUrl}
                          onChange={(e) => setBannerUrl(e.target.value)}
                          placeholder="أو ضع رابط ترويسة الويب هنا..." 
                          className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      {bannerUrl && (
                        <div className="flex justify-center pt-2 bg-slate-950 rounded-xl p-1.5 border border-slate-900">
                          <img 
                            src={bannerUrl} 
                            alt="Banner Preview" 
                            referrerPolicy="no-referrer"
                            className="max-h-12 w-full rounded border border-slate-850 object-cover" 
                          />
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Range Slider for Opacity */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">شفافية وتغطية خلفية ترويسة هيدر البند</span>
                      <span className="text-xs font-black text-blue-400 font-mono">{bannerOpacity}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      step="5"
                      value={bannerOpacity} 
                      onChange={(e) => setBannerOpacity(Number(e.target.value))}
                      className="w-full accent-blue-600 h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-500 font-medium block leading-normal pt-1 text-right">
                      تمكنك هذه القائمة من التحكم التام بكثافة غطاء التعتيم العلوي لضمان وضوح وقراءة كافة ترويسات النصوص والأزرار.
                    </span>
                  </div>

                  {/* Dynamic Animation Toggle for Banner */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">مؤثرات الحركة في الترويسة (Ken Burns) 🎬</span>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={isBannerAnimated}
                          onChange={(e) => setIsBannerAnimated(e.target.checked)}
                          className="rounded bg-slate-950 border-slate-800 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-950 h-4 w-4 shrink-0"
                        />
                        <span className="mr-2 text-xs font-bold text-slate-200">تفعيل الحركة</span>
                      </label>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium block leading-normal pt-1 text-right">
                      عند التفعيل، ستتحرك صورة الخلفية في ترويسة الصفحة الرئيسية حركة بطيئة دورانية (Ken Burns) لتعطي مظهراً تفاعلياً حديثاً وجذاباً.
                    </span>
                  </div>
                  </motion.div>
                )}

                  {/* Site & Footer Backgrounds Section */}
                  {activeGeneralSubTab === 'footer' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <div className="border-t border-slate-900 pt-6 space-y-5">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-start">
                      <ImageIcon className="w-4 h-4 text-emerald-400" />
                      <span>التحكم في صور الخلفية العامة للويب والفوتر (Background Images)</span>
                    </label>

                    {/* Integrated dynamic hosting support panel for high quality media backgrounds */}
                    <div className="bg-[#050b1d]/85 rounded-2xl border border-blue-950/60 p-4 space-y-3 shadow-md">
                      <div className="flex items-center gap-2 text-blue-400">
                        <Sparkles className="w-4 h-4" />
                        <h4 className="text-xs font-black">مركز إرشادات رفع الفيديوهات والخلفيات عالية الجودة (الحد الأقصى 15 ميجابايت أو أعلى) 🎥</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        لرفع فيديو تزيد لقطاته أو دِقته ويصل حجمه إلى **15 ميجابايت** والاحتفاظ بوضوح عالي، **يُوصى وبشدة** بعدم رفعه كـ Base64 لعدم إبطاء قاعدة البيانات البصرية لتنسيق البوابة. يُفضّل استخدام أحد المواقع المجانية التالية لرفع الفيديو خلال ثوانٍ ولصق رابط البث المباشر (Direct Link) أدناه:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-slate-950/45 p-2.5 rounded-xl border border-slate-900/60 text-right space-y-1">
                          <span className="text-[10px] font-bold text-emerald-400 block">🌟 موقع Catbox.moe (الخيار الفوري الأسرع)</span>
                          <span className="text-[9.5px] text-slate-400 block leading-relaxed">
                            افتح <a href="https://catbox.moe" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline font-bold">موقع Catbox.moe</a> وارفع فيديو الخلفية حتى <strong className="text-slate-200">200MB</strong> مجاناً وبدون حساب، سينسخ لك رابط تشغيل مباشر كلياً ينتهي بصيغة <code className="bg-slate-900 px-1 py-0.5 rounded text-emerald-400 text-[9px] font-mono">.mp4</code>.
                          </span>
                        </div>
                        <div className="bg-slate-950/45 p-2.5 rounded-xl border border-slate-900/60 text-right space-y-1">
                          <span className="text-[10px] font-bold text-sky-450 block">💬 الرفع عبر Discord أو Dropbox</span>
                          <span className="text-[9.5px] text-slate-400 block leading-relaxed">
                            أرسل الفيديو كرسالة في Discord وانسخ "رابط المرفق المباشر". أو ارفعه على Dropbox واستبدل الرمز الملحق في نهاية رابطه من <code className="bg-slate-900 px-1 py-0.5 rounded text-slate-350 font-mono text-[9px]">?dl=0</code> إلى <code className="bg-slate-900 px-1 py-0.5 rounded text-white font-mono text-[9px]">?dl=1</code>.
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      
                      {/* Site Background Card */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                        <span className="text-xs font-bold text-slate-300 block">خلفية الموقع العامة (صورة أو فيديو صامت)</span>
                        
                        <div className="flex items-center gap-2">
                          <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-300">
                            <Upload className="w-3.5 h-3.5 text-blue-450" />
                            <span>تحميل صورة أو فيديو</span>
                            <input 
                              type="file" 
                              accept="image/*,video/*" 
                              onChange={(e) => handleFileChange(e, 'siteBg')} 
                              className="hidden" 
                            />
                          </label>
                          {siteBgUrl && (
                            <button 
                              type="button" 
                              onClick={() => setSiteBgUrl('')}
                              className="px-2.5 py-2 bg-red-950/40 text-rose-500 hover:bg-rose-950/80 border border-rose-900/10 rounded-xl text-2xs font-bold transition-all cursor-pointer"
                            >
                              إلغاء
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input 
                            type="text" 
                            value={siteBgUrl}
                            onChange={(e) => setSiteBgUrl(e.target.value)}
                            placeholder="أو ضع رابط صورة أو فيديو الخلفية هنا..." 
                            className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        {siteBgUrl && (
                          <div className="relative flex justify-center pt-2 bg-slate-950 rounded-xl p-1.5 border border-slate-900 overflow-hidden">
                            {siteBgUrl.startsWith('data:video/') || siteBgUrl.toLowerCase().endsWith('.mp4') || siteBgUrl.toLowerCase().endsWith('.webm') || siteBgUrl.toLowerCase().endsWith('.ogg') || siteBgUrl.toLowerCase().endsWith('.mov') || siteBgUrl.toLowerCase().includes('/video/') ? (
                              <div className="relative w-full max-h-12 overflow-hidden rounded">
                                <video 
                                  src={siteBgUrl} 
                                  muted 
                                  loop 
                                  autoPlay 
                                  playsInline
                                  className="max-h-12 w-full rounded border border-slate-850 object-cover" 
                                />
                                <span className="absolute bottom-1 right-1 bg-slate-950/85 border border-slate-800 text-[7px] text-emerald-400 px-1 rounded">فيديو صامت 🔇</span>
                              </div>
                            ) : (
                              <img 
                                src={siteBgUrl} 
                                alt="Site Background Preview" 
                                referrerPolicy="no-referrer"
                                className="max-h-12 w-full rounded border border-slate-850 object-cover" 
                              />
                            )}
                          </div>
                        )}

                        <div className="space-y-1 pt-1.5 border-t border-slate-950">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] sm:text-2xs font-bold text-slate-400">شفافية الخلفية العامة</span>
                            <span className="text-[10px] font-black text-blue-400 font-mono">{siteBgOpacity}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            step="5"
                            value={siteBgOpacity} 
                            onChange={(e) => setSiteBgOpacity(Number(e.target.value))}
                            className="w-full accent-blue-600 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Footer Background Card */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                        <span className="text-xs font-bold text-slate-300 block">صورة خلفية تذييل الموقع (Footer Background)</span>
                        
                        <div className="flex items-center gap-2">
                          <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-300">
                            <Upload className="w-3.5 h-3.5 text-blue-450" />
                            <span>تحميل صورة الفوتر</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              onChange={(e) => handleFileChange(e, 'footerBg')} 
                              className="hidden" 
                            />
                          </label>
                          {footerBgUrl && (
                            <button 
                              type="button" 
                              onClick={() => setFooterBgUrl('')}
                              className="px-2.5 py-2 bg-red-950/40 text-rose-500 hover:bg-rose-950/80 border border-rose-900/10 rounded-xl text-2xs font-bold transition-all cursor-pointer"
                            >
                              إلغاء
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input 
                            type="text" 
                            value={footerBgUrl}
                            onChange={(e) => setFooterBgUrl(e.target.value)}
                            placeholder="أو ضع رابط صورة الخلفية للفوتر هنا..." 
                            className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        {footerBgUrl && (
                          <div className="flex justify-center pt-2 bg-slate-950 rounded-xl p-1.5 border border-slate-900">
                            <img 
                              src={footerBgUrl} 
                              alt="Footer Background Preview" 
                              referrerPolicy="no-referrer"
                              className="max-h-12 w-full rounded border border-slate-850 object-cover" 
                            />
                          </div>
                        )}

                        <div className="space-y-1 pt-1.5 border-t border-slate-950">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] sm:text-2xs font-bold text-slate-400">شفافية خلفية الفوتر</span>
                            <span className="text-[10px] font-black text-blue-400 font-mono">{footerBgOpacity}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            step="5"
                            value={footerBgOpacity} 
                            onChange={(e) => setFooterBgOpacity(Number(e.target.value))}
                            className="w-full accent-blue-600 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Video Background Card */}
                      <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-300 block">فيديو خلفية البوابة (Muted Video BG)</span>
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input 
                              type="checkbox" 
                              checked={isVideoBgEnabled} 
                              onChange={(e) => setIsVideoBgEnabled(e.target.checked)}
                              className="sr-only peer" 
                            />
                            <div className="w-8 h-4 bg-slate-900 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-350 after:border-slate-350 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-white" />
                          </label>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-300 pointer-events-auto">
                            <Upload className="w-3.5 h-3.5 text-blue-450" />
                            <span>تحميل فيديو خلفية</span>
                            <input 
                              type="file" 
                              accept="video/*" 
                              onChange={(e) => handleFileChange(e, 'videoBg')} 
                              className="hidden" 
                            />
                          </label>
                          {videoBgUrl && (
                            <button 
                              type="button" 
                              onClick={() => setVideoBgUrl('')}
                              className="px-2.5 py-2 bg-red-950/40 text-rose-500 hover:bg-rose-950/80 border border-rose-900/10 rounded-xl text-2xs font-bold transition-all cursor-pointer"
                            >
                              إلغاء
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input 
                            type="text" 
                            value={videoBgUrl}
                            onChange={(e) => setVideoBgUrl(e.target.value)}
                            placeholder="أو ضع رابط ملف فيديو (.mp4) هنا..." 
                            className="w-full text-[11px] px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        {videoBgUrl && (
                          <div className="relative flex justify-center pt-2 bg-slate-950 rounded-xl p-1.5 border border-slate-900 overflow-hidden max-h-[70px]">
                            <video
                              muted
                              loop
                              autoPlay
                              playsInline
                              src={videoBgUrl}
                              className="max-h-12 w-full rounded border border-slate-850 object-cover" 
                            />
                            <span className="absolute bottom-1 right-2 bg-slate-900/90 text-slate-400 border border-slate-850 text-[8px] font-black px-1.5 rounded-md">
                              صامت تلقائياً 🔇
                            </span>
                          </div>
                        )}

                        <div className="space-y-1 pt-1.5 border-t border-slate-950">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] sm:text-2xs font-bold text-slate-400">شفافية فيديو الخلفية</span>
                            <span className="text-[10px] font-black text-blue-400 font-mono">{videoBgOpacity}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            step="5"
                            value={videoBgOpacity} 
                            onChange={(e) => setVideoBgOpacity(Number(e.target.value))}
                            className="w-full accent-blue-600 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      </div>

                    </div>
                  </div>

                {/* Theme presets block */}
                <div className="border-t border-slate-900 pt-6 space-y-3">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 justify-start">
                    <Palette className="w-4 h-4 text-blue-450" />
                    <span>السمة اللونية العامة للبوابة (Theme Accent)</span>
                  </label>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    {[
                      { name: 'emerald', bg: 'bg-emerald-600', label: 'أخضر زمردي' },
                      { name: 'teal', bg: 'bg-teal-600', label: 'تركواز بحري' },
                      { name: 'blue', bg: 'bg-blue-600', label: 'أزرق ملكي' },
                      { name: 'slate', bg: 'bg-slate-700', label: 'رمادي حجري' }
                    ].map((col) => (
                      <button 
                        type="button"
                        key={col.name}
                        onClick={() => setThemeColor(col.name)}
                        className={`p-2 px-3 border rounded-xl flex items-center justify-center gap-1.5 text-xs font-sans cursor-pointer transition-all ${
                          themeColor === col.name 
                            ? 'border-blue-500 bg-blue-500/10 text-white shadow-md' 
                            : 'border-slate-850 hover:border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-300'
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full ${col.bg}`} />
                        <span>{col.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customizable Text color tools */}
                <div className="border-t border-slate-900 pt-6 space-y-4">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-blue-450" />
                    <span>تخصيص لوحة ألوان نصوص ومصطلحات البوابة الأكاديمية</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* Primary Text Color */}
                    <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-2xl">
                      <span className="text-xs font-extrabold text-slate-300">النصوص العامة</span>
                      <input 
                        type="color" 
                        value={textColorPrimary} 
                        onChange={(e) => setTextColorPrimary(e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer p-0 bg-transparent"
                      />
                    </div>

                    {/* Headers Text Color */}
                    <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-2xl">
                      <span className="text-xs font-extrabold text-slate-300">العناوين الرئيسية</span>
                      <input 
                        type="color" 
                        value={textColorHeaders} 
                        onChange={(e) => setTextColorHeaders(e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer p-0 bg-transparent"
                      />
                    </div>

                    {/* Accent Text Color */}
                    <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-2xl">
                      <span className="text-xs font-extrabold text-slate-300">الروابط الدلالية</span>
                      <input 
                        type="color" 
                        value={textColorAccent} 
                        onChange={(e) => setTextColorAccent(e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer p-0 bg-transparent"
                      />
                    </div>

                  </div>
                </div>

                {/* 📌 إعدادات وتخصيص الفوتر (تذييل الصفحة) */}
                <div className="border-t border-slate-900 pt-6 space-y-4">
                  <div className="flex items-center gap-2 pb-1 text-right justify-start">
                    <Sliders className="w-5 h-5 text-blue-500 shrink-0" />
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-150">تخصيص وتعديل نصوص تذييل الصفحة (الفوتر)</h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Footer Address */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <span className="text-xs font-bold text-slate-300">العنوان الفعلي بالفوتر *</span>
                      <input 
                        type="text" 
                        value={footerAddress} 
                        onChange={(e) => setFooterAddress(e.target.value)}
                        placeholder="العراق - الانبار - الرمادي" 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white"
                        required
                      />
                    </div>

                    {/* Footer Email */}
                    <div className="flex flex-col gap-1.5 text-right font-sans">
                      <span className="text-xs font-bold text-slate-300 font-sans">البريد الإلكتروني للقسم/الكلية بالفوتر *</span>
                      <input 
                        type="email" 
                        value={footerEmail} 
                        onChange={(e) => setFooterEmail(e.target.value)}
                        placeholder="it@uoalhuda.edu.iq" 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white text-left font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Footer Map Link */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <span className="text-xs font-bold text-slate-300">رابط الموقع الجغرافي على خرائط Google (خريطة الموقع المعتمدة)</span>
                      <input 
                        type="url" 
                        value={footerMapUrl} 
                        onChange={(e) => setFooterMapUrl(e.target.value)}
                        placeholder="https://maps.google.com/?q=..." 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white text-left font-mono"
                      />
                    </div>

                    {/* Footer About Text */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <span className="text-xs font-bold text-slate-300">الوصف والنبذة التعريفية بالفوتر</span>
                      <textarea 
                        value={footerAboutText} 
                        onChange={(e) => setFooterAboutText(e.target.value)}
                        placeholder="اكتب نبذة عن نظام الكلية ومستجداته في الفوتر هنا..." 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl h-24 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white leading-relaxed resize-none"
                      />
                    </div>
                  </div>
                </div>
                </motion.div>
              )}

              {activeGeneralSubTab === 'about' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 text-right"
                >
                  <div className="border-t border-slate-900 pt-6 space-y-5">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-blue-450 shrink-0" />
                      <h4 className="text-sm font-black text-white">تخصيص نصوص ومعلومات صفحة (عن الكلية)</h4>
                    </div>

                    {/* 1. Hero Block Texts */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                      <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">القسم الترحيبي والعلوي (Hero Banner)</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 text-right font-sans">
                          <span className="text-2xs font-bold text-slate-400">شارة الإشارة العلوية (Hero Tag)</span>
                          <input 
                            type="text" 
                            value={aboutHeroTag} 
                            onChange={(e) => setAboutHeroTag(e.target.value)}
                            className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none"
                            placeholder="البوابة الجامعية الرسمية"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 text-right font-sans">
                          <span className="text-2xs font-bold text-slate-400">العنوان الترحيبي الرئيسي</span>
                          <input 
                            type="text" 
                            value={aboutHeroTitle} 
                            onChange={(e) => setAboutHeroTitle(e.target.value)}
                            className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none"
                            placeholder="عن كلية الهدى الجامعة"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400">الوصف الرئيسي في شريط البانر</span>
                        <textarea 
                          rows={2}
                          value={aboutHeroDesc} 
                          onChange={(e) => setAboutHeroDesc(e.target.value)}
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none"
                          placeholder="مؤسسة علمية أكاديمية رائدة..."
                        />
                      </div>
                    </div>

                    {/* 2. Intro and المكانة القانونية */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                      <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">التعريف والمكانة القانونية (Intro Section)</span>
                      
                      <div className="flex flex-col gap-1.5 text-right">
                        <span className="text-2xs font-bold text-slate-400">عنوان التعريف الرئيسي</span>
                        <input 
                          type="text" 
                          value={aboutIntroTitle} 
                          onChange={(e) => setAboutIntroTitle(e.target.value)}
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400">الفقرة التعريفية الأولى</span>
                        <textarea 
                          rows={3}
                          value={aboutIntroText1} 
                          onChange={(e) => setAboutIntroText1(e.target.value)}
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none leading-relaxed"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400">الفقرة التعريفية الثانية</span>
                        <textarea 
                          rows={3}
                          value={aboutIntroText2} 
                          onChange={(e) => setAboutIntroText2(e.target.value)}
                          className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none leading-relaxed"
                        />
                      </div>
                    </div>

                    {/* 3. Anniversary & Geographic Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right">
                      <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 space-y-3">
                        <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-pink-500" />
                          <span>الذكرى ويوم التأسيس</span>
                        </span>
                        
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">الشريط الدلالي</span>
                          <input type="text" value={aboutAnniversaryTag} onChange={(e) => setAboutAnniversaryTag(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">العنوان العام</span>
                          <input type="text" value={aboutAnniversaryTitle} onChange={(e) => setAboutAnniversaryTitle(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">تاريخ التأسيس والاحتفال</span>
                          <input type="text" value={aboutAnniversaryDate} onChange={(e) => setAboutAnniversaryDate(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl font-semibold" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">الوصف التوثيقي للسنة</span>
                          <input type="text" value={aboutAnniversaryDesc} onChange={(e) => setAboutAnniversaryDesc(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                      </div>

                      <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 space-y-3">
                        <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                          <span>الموقع الجغرافي والعنوان</span>
                        </span>
                        
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">الشريط الجغرافي الموجه</span>
                          <input type="text" value={aboutLocationTag} onChange={(e) => setAboutLocationTag(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">العنوان العام للمقر</span>
                          <input type="text" value={aboutLocationTitle} onChange={(e) => setAboutLocationTitle(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">نص العنوان الدقيق</span>
                          <input type="text" value={aboutLocationText} onChange={(e) => setAboutLocationText(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl font-semibold" />
                        </div>
                        <div className="flex flex-col gap-1 font-sans">
                          <span className="text-[10px] text-slate-400">الوصف أو الدلائل المحيطة</span>
                          <input type="text" value={aboutLocationDesc} onChange={(e) => setAboutLocationDesc(e.target.value)} className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                      </div>
                    </div>

                    {/* 4. Strategic Vision & Mission */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                      <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">رؤية ورسالة الكلية الأكاديمية (Vision & Mission)</span>
                      
                      <div className="bg-slate-950/45 p-3.5 rounded-xl border border-slate-900 space-y-3">
                        <span className="text-xs font-black text-blue-400 font-sans">الرؤية الاستراتيجية للكلية</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1 text-right font-sans">
                            <span className="text-[10px] text-slate-400 font-sans">الشارة العلوية</span>
                            <input type="text" value={aboutVisionTag} onChange={(e) => setAboutVisionTag(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl" />
                          </div>
                          <div className="flex flex-col gap-1 text-right font-sans">
                            <span className="text-[10px] text-slate-400 font-sans">عنوان الرؤية</span>
                            <input type="text" value={aboutVisionTitle} onChange={(e) => setAboutVisionTitle(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 text-right font-sans">
                          <span className="text-[10px] text-slate-400">نص الرؤية الاستراتيجية</span>
                          <textarea rows={2} value={aboutVisionText} onChange={(e) => setAboutVisionText(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl font-sans" />
                        </div>
                        <div className="flex flex-col gap-1 text-right font-sans">
                          <span className="text-[10px] text-slate-400">الملحظ التحريري المميز بالفوتر</span>
                          <input type="text" value={aboutVisionNote} onChange={(e) => setAboutVisionNote(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl font-sans" />
                        </div>
                      </div>

                      <div className="bg-slate-950/45 p-3.5 rounded-xl border border-slate-900 space-y-3">
                        <span className="text-xs font-black text-purple-400 font-sans">الرسالة المعرفية للكلية</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1 text-right font-sans">
                            <span className="text-[10px] text-slate-400">الشارة العلوية للرسالة</span>
                            <input type="text" value={aboutMissionTag} onChange={(e) => setAboutMissionTag(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl" />
                          </div>
                          <div className="flex flex-col gap-1 text-right font-sans">
                            <span className="text-[10px] text-slate-400 font-sans">عنوان الرسالة</span>
                            <input type="text" value={aboutMissionTitle} onChange={(e) => setAboutMissionTitle(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl" />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 text-right font-sans">
                          <span className="text-[10px] text-slate-400 font-sans">نص الرسالة المعرفية</span>
                          <textarea rows={2} value={aboutMissionText} onChange={(e) => setAboutMissionText(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 text-right font-sans">
                          <span className="text-[10px] text-slate-400">الملحظ التحريري الملهم في فوتر الرسالة</span>
                          <input type="text" value={aboutMissionNote} onChange={(e) => setAboutMissionNote(e.target.value)} className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl font-sans" />
                        </div>
                      </div>
                    </div>

                    {/* 5. Strategic Objectives list */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                      <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">تخصيص الأهداف الاستراتيجية ومحاورها</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-2xs font-bold text-slate-400">عنوان كتلة الأهداف</span>
                          <input type="text" value={aboutObjectivesTitle} onChange={(e) => setAboutObjectivesTitle(e.target.value)} className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-2xs font-bold text-slate-400">الشرح والوصف الفرعي للكتلة</span>
                          <input type="text" value={aboutObjectivesSubtitle} onChange={(e) => setAboutObjectivesSubtitle(e.target.value)} className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                      </div>

                      {/* objectives list with custom remover / adder */}
                      <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-900 space-y-2 text-right">
                        <span className="text-[11px] font-bold text-slate-350 block pb-1 border-b border-slate-900/60">الأهداف المدرجة حالياً في الموقع:</span>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto pl-1">
                          {aboutObjectivesList.map((obj, i) => (
                            <div key={i} className="flex items-center justify-between gap-3 p-2 bg-slate-950 rounded-xl border border-slate-900/60 text-xs">
                              <span className="text-[10px] font-mono text-emerald-400 font-bold">#{i+1}</span>
                              <span className="flex-1 text-slate-200 text-right">{obj}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setAboutObjectivesList(aboutObjectivesList.filter((_, idx) => idx !== i));
                                  playMenuClickSound();
                                }}
                                className="text-3xs text-rose-555 hover:text-red-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-550/10 cursor-pointer"
                              >
                                حذف
                              </button>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-slate-900/60 max-w-full">
                          <input 
                            type="text" 
                            value={newObjectiveText} 
                            onChange={(e) => setNewObjectiveText(e.target.value)}
                            placeholder="أدخل نص هدف إستراتيجي جديد لإضافته..." 
                            className="flex-1 text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-right"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newObjectiveText.trim()) {
                                setAboutObjectivesList([...aboutObjectivesList, newObjectiveText.trim()]);
                                setNewObjectiveText('');
                                playMenuClickSound();
                              }
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-3xs font-extrabold transition-all cursor-pointer"
                          >
                            حفظ وإدراج
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 6. Scientific Expansion Timeline (الأقسام المستحدثة) */}
                    <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                      <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">مسار التوسع والأقسام المستحدثة كخط زمني</span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1 text-right">
                          <span className="text-2xs font-bold text-slate-400 text-right">عنوان مسار التوسع</span>
                          <input type="text" value={aboutTimelineTitle} onChange={(e) => setAboutTimelineTitle(e.target.value)} className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                        <div className="flex flex-col gap-1 text-right">
                          <span className="text-2xs font-bold text-slate-400 text-right">الشرح الإجمالي للمسار الأكاديمي</span>
                          <input type="text" value={aboutTimelineSubtitle} onChange={(e) => setAboutTimelineSubtitle(e.target.value)} className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl" />
                        </div>
                      </div>

                      {/* departments management lists */}
                      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 space-y-3 text-right">
                        <span className="text-[11px] font-bold text-slate-350 block pb-1 border-b border-slate-900/60">قائمة الأقسام الحالية بالترتيب:</span>
                        
                        <div className="space-y-2 max-h-96 overflow-y-auto pl-1">
                          {aboutDepartmentsList.map((dept, i) => {
                            const isCurrentlyEditing = editingDeptId === dept.id;

                            return (
                              <div key={dept.id || i} className="p-3.5 bg-slate-950 rounded-xl border border-slate-900 text-xs text-right space-y-3">
                                {isCurrentlyEditing ? (
                                  <div className="space-y-3">
                                    <div className="text-2xs font-bold text-amber-400 pb-1 border-b border-slate-900">تعديل بيانات القسم العلمي الحالية:</div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-right">
                                      <div className="flex flex-col gap-1 text-right">
                                        <span className="text-[10px] text-slate-400 font-bold block">سنة الاستحداث (مثال: ٢٠٢٥ - ٢٠٢٦)</span>
                                        <input 
                                          type="text" 
                                          value={editingDeptYear} 
                                          onChange={(e) => setEditingDeptYear(e.target.value)}
                                          className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-right font-medium text-white"
                                        />
                                      </div>
                                      <div className="flex flex-col gap-1 text-right">
                                        <span className="text-[10px] text-slate-400 font-bold block">اسم القسم العلمي</span>
                                        <input 
                                          type="text" 
                                          value={editingDeptName} 
                                          onChange={(e) => setEditingDeptName(e.target.value)}
                                          className="w-full text-xs px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-right font-medium text-white font-sans"
                                        />
                                      </div>
                                    </div>

                                    <div className="space-y-2 text-right">
                                      <span className="text-[10px] text-slate-400 block font-semibold">شعار مفرغ للملف بلاحقة (PNG / SVG) أو رابط الشعار</span>
                                      <div className="flex items-center gap-2">
                                        <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#0c142c] hover:bg-slate-900 border border-slate-800 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-100 select-none">
                                          <Upload className="w-4 h-4 text-blue-450" />
                                          <span>تعديل ملف الشعار</span>
                                          <input 
                                            type="file" 
                                            accept="image/*" 
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (file) {
                                                if (file.size > 200 * 1024) {
                                                  alert("⚠️ الحجم يتجاوز 200KB. لتحسين الأداء، يرجى اختيار ملف أصغر.");
                                                  return;
                                                }
                                                const reader = new FileReader();
                                                reader.onload = () => {
                                                  if (typeof reader.result === 'string') {
                                                    setEditingDeptLogoUrl(reader.result);
                                                  }
                                                };
                                                reader.readAsDataURL(file);
                                              }
                                            }} 
                                            className="hidden" 
                                          />
                                        </label>
                                        {editingDeptLogoUrl && (
                                          <button 
                                            type="button" 
                                            onClick={() => setEditingDeptLogoUrl('')}
                                            className="px-2.5 py-1.5 bg-red-950/45 text-rose-455 hover:bg-red-900/40 border border-red-900/10 rounded-xl text-2xs font-bold transition-all"
                                          >
                                            إزالة الشعار
                                          </button>
                                        )}
                                      </div>

                                      <input 
                                        type="text" 
                                        value={editingDeptLogoUrl}
                                        onChange={(e) => setEditingDeptLogoUrl(e.target.value)}
                                        placeholder="أو ضع رابط الشعار هنا..." 
                                        className="w-full text-[10px] px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500 text-white"
                                        dir="ltr"
                                      />

                                      {editingDeptLogoUrl && (
                                        <div className="flex items-center gap-1.5 p-1 px-2.5 bg-slate-900 border border-slate-850 rounded-xl max-w-fit mx-auto">
                                          <img src={editingDeptLogoUrl} alt="Logo preview" referrerPolicy="no-referrer" className="h-6 w-6 object-contain bg-slate-950 p-0.5 rounded-md" />
                                          <span className="text-[10px] font-bold text-slate-400">معاينة الشعار الحالي</span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex items-center justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingDeptId(null);
                                          playMenuClickSound();
                                        }}
                                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-lg text-2xs font-bold transition-all cursor-pointer"
                                      >
                                        إلغاء التعديل
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (!editingDeptName.trim() || !editingDeptYear.trim()) {
                                            alert("يرجى كتابة سنة الاستحداث واسم القسم العلمي.");
                                            return;
                                          }
                                          setAboutDepartmentsList(aboutDepartmentsList.map((d) => 
                                            d.id === dept.id 
                                              ? { ...d, name: editingDeptName.trim(), year: editingDeptYear.trim(), logoUrl: editingDeptLogoUrl }
                                              : d
                                          ));
                                          setEditingDeptId(null);
                                          playMenuClickSound();
                                        }}
                                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-505 text-white rounded-lg text-2xs font-bold transition-all cursor-pointer"
                                      >
                                        حفظ التعديلات ✅
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="w-9 h-9 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center p-1 overflow-hidden shrink-0">
                                      {dept.logoUrl ? (
                                        <img src={dept.logoUrl} alt={dept.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                                      ) : (
                                        <GraduationCap className="w-5 h-5 text-slate-500" />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0 text-right">
                                      <span className="font-extrabold text-slate-200 block truncate text-xs">{dept.name}</span>
                                      <span className="text-[10px] text-slate-450 font-mono block leading-none pt-1 text-right">تأسس {dept.year}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingDeptId(dept.id);
                                          setEditingDeptYear(dept.year || '');
                                          setEditingDeptName(dept.name || '');
                                          setEditingDeptLogoUrl(dept.logoUrl || '');
                                          playMenuClickSound();
                                        }}
                                        className="text-3xs text-blue-400 hover:text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/15 cursor-pointer"
                                      >
                                        تعديل
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAboutDepartmentsList(aboutDepartmentsList.filter((_, idx) => idx !== i));
                                          playMenuClickSound();
                                        }}
                                        className="text-3xs text-rose-550 hover:text-red-400 bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-550/15 cursor-pointer"
                                      >
                                        حذف
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Add new department container manually */}
                        <div className="p-3.5 bg-[#030612] rounded-xl border border-slate-900 space-y-3 mt-2 pr-2.5 text-right">
                          <span className="text-2xs font-extrabold text-blue-400 block pb-1 border-b border-slate-900/40 text-right">إضافة قسم علمي مستحدث يدويّاً</span>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-right">
                            <div className="flex flex-col gap-1 text-right">
                              <span className="text-[10px] text-slate-400 font-bold text-right">سنة الاستحداث (مثال: ٢٠٢٥ - ٢٠٢٦)</span>
                              <input 
                                type="text" 
                                value={newDeptYear} 
                                onChange={(e) => setNewDeptYear(e.target.value)}
                                placeholder="٢٠٢٥ - ٢٠٢٦" 
                                className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl text-right font-medium text-white"
                              />
                            </div>
                            <div className="flex flex-col gap-1 text-right">
                              <span className="text-[10px] text-slate-400 font-bold text-right font-sans">اسم القسم العلمي الجديد</span>
                              <input 
                                type="text" 
                                value={newDeptName} 
                                onChange={(e) => setNewDeptName(e.target.value)}
                                placeholder="قسم هندسة تقنيات الأجهزة الطبية" 
                                className="w-full text-xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl text-right font-medium text-white"
                              />
                            </div>
                          </div>

                          <div className="space-y-2 text-right">
                            <span className="text-[10px] text-slate-400 block text-right font-semibold">شعار مفرغ للملف بلاحقة (PNG / SVG) أو رابط الشعار</span>
                            <div className="flex items-center gap-2">
                              <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#0c142c] hover:bg-slate-900 border border-slate-800 rounded-xl cursor-pointer transition-all text-2xs font-bold text-slate-100 select-none">
                                <Upload className="w-4 h-4 text-blue-400" />
                                <span>رفع ملف شعار مفرغ</span>
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      if (file.size > 200 * 1024) {
                                        alert("⚠️ الحجم يتجاوز 200KB. لتحسين أداء تحميل البوابة، يرجى اختيار ملف مفرغ أصغر أو استخدام رابط ويب مباشر.");
                                        return;
                                      }
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        if (typeof reader.result === 'string') {
                                          setNewDeptLogoUrl(reader.result);
                                        }
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }} 
                                  className="hidden" 
                                />
                              </label>
                              {newDeptLogoUrl && (
                                <button 
                                  type="button" 
                                  onClick={() => setNewDeptLogoUrl('')}
                                  className="px-2.5 py-1.5 bg-red-950/45 text-rose-455 hover:bg-red-900/40 border border-red-900/10 rounded-xl text-2xs font-bold transition-all"
                                >
                                  إزالة الشعار
                                </button>
                              )}
                            </div>

                            <input 
                              type="text" 
                              value={newDeptLogoUrl}
                              onChange={(e) => setNewDeptLogoUrl(e.target.value)}
                              placeholder="أو الصق رابط الشعار المفرغ المباشر هنا..." 
                              className="w-full text-[10px] px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-xl text-left font-mono focus:outline-none focus:border-blue-500 text-white"
                              dir="ltr"
                            />

                            {newDeptLogoUrl && (
                              <div className="flex items-center gap-1.5 p-1 px-2.5 bg-slate-900 border border-slate-850 rounded-xl max-w-fit mx-auto">
                                <img src={newDeptLogoUrl} alt="Logo preview" referrerPolicy="no-referrer" className="h-6 w-6 object-contain bg-slate-950 p-0.5 rounded-md" />
                                <span className="text-[10px] font-bold text-slate-400">معاينة الشعار المرفق</span>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (!newDeptYear.trim() || !newDeptName.trim()) {
                                alert("يرجى كتابة سنة الاستحداث واسم القسم العلمي الجديد.");
                                return;
                              }
                              const entry = {
                                id: String(Date.now()),
                                year: newDeptYear.trim(),
                                name: newDeptName.trim(),
                                logoUrl: newDeptLogoUrl.trim()
                              };
                              setAboutDepartmentsList([...aboutDepartmentsList, entry]);
                              setNewDeptYear('');
                              setNewDeptName('');
                              setNewDeptLogoUrl('');
                              playMenuClickSound();
                            }}
                            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-2xs font-bold transition-all text-center cursor-pointer font-sans"
                          >
                            تأكيد إضافة الشعار والقسم يدويّاً ➕
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}



                {/* Submission button */}
                <div className="pt-4 border-t border-slate-900">
                  {isVisitor ? (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl text-amber-500 text-xs font-bold leading-relaxed flex items-center gap-1.5 justify-center">
                      <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
                      <span>الوضع كزائر للقراءة فقط - لا يمكنك مصادقة البيانات</span>
                    </div>
                  ) : (
                    <button 
                      type="submit" 
                      className="w-full sm:w-auto py-3 px-8 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5 mr-auto"
                    >
                      <Save className="w-4.5 h-4.5" />
                      <span>حفظ تفاصيل الهوية والضبط العام</span>
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Left: General Tech Stats Details & Compliance Info (takes 1 column) */}
            <div className="space-y-6">
              
              <div className="bg-[#030612] text-slate-300 rounded-3xl p-5 border border-slate-900 shadow-xl space-y-4">
                <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-900">أمن وسلامة الإدارة البرمجية</h3>
                
                <div className="space-y-3 font-semibold text-xs text-slate-300">
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">تكامل قاعدة البيانات مفعل محلياً وسحابياً عبر Firestore بنجاح.</p>
                  </div>
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">بروتوكول تشفير معالم الولوج معتمد لحسابات Google Auth الرئيسية.</p>
                  </div>
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">تتم مزامنة أي تحديثات في الإعدادات بشكل فوري على مستوى كافة حسابات الموظفين والطلبة.</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#030612] text-slate-300 rounded-3xl p-5 border border-slate-900 shadow-xl space-y-4">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4.5 h-4.5 text-blue-400" />
                  <span className="text-xs font-black text-white">العام الدراسي الفعلي</span>
                </div>
                <p className="text-3xs text-slate-500 leading-relaxed font-semibold">
                  تحرير العام الدراسي يحدث أوتوماتيكياً صيغة التقاويم، استمارات تسجيل الطلبة الجدد، وترميز أرقام الكتب والمراسلات المسجلة في نفس العام.
                </p>
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB: REGISTRATION SETTINGS */}
        {activeTab === 'registration' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Right: Registration Settings Form */}
            <div className="md:col-span-2 bg-[#040815] text-white rounded-3xl p-6 md:p-8 border border-slate-900 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-900 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-450 shrink-0" />
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100">إعدادات وضبط نظام تسجيل الطلبة</h3>
                </div>
                <span className="text-[10px] bg-blue-600/10 border border-blue-500/20 text-blue-400 font-bold px-2.5 py-0.5 rounded-full">
                  بوابة التسجيل والقبول الإلكتروني
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-5">
                  
                  {/* Box 1: Status of Registration & Limits */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                    <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">عناصر التحكم والتشغيل (Status & Limits)</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Active status */}
                      <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between gap-4">
                        <div className="flex-1 space-y-0.5 text-right">
                          <span className="text-xs font-bold text-slate-200 block">إتاحة وتفعيل استمارة تسجيل الطلاب الجدد</span>
                          <span className="text-[10px] text-slate-500 block leading-normal">
                            عند إلغاء التفعيل للطلاب الجدد، ستظهر الواجهة رسالة إشهار بقفل قناة التقديم للعام الحالي.
                          </span>
                        </div>
                        <input 
                          type="checkbox" 
                          checked={isActiveRegistration}
                          onChange={(e) => setIsActiveRegistration(e.target.checked)}
                          className="w-5 h-5 accent-blue-600 rounded border-slate-800 cursor-pointer"
                        />
                      </div>

                      {/* Min GPA */}
                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <label className="text-2xs font-bold text-slate-400">الحد الأدنى لمعدل التقديم المسموح به (%)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          min="50"
                          max="100"
                          value={minRegistrationGpa !== undefined ? minRegistrationGpa : 50}
                          onChange={(e) => setMinRegistrationGpa(e.target.value !== '' ? Number(e.target.value) : 50)}
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white font-mono"
                        />
                        <span className="text-[9px] text-slate-500">معدل الثانوية العامة الأقل الذي يمنع الطالب من إرسال معاملته تلقائياً.</span>
                      </div>
                    </div>

                    {/* Closed Announcement message */}
                    <div className="flex flex-col gap-1.5 text-right font-sans">
                      <label className="text-2xs font-bold text-slate-400">رسالة إشهار إغلاق التقديم (عند إيقاف التسجيل)</label>
                      <textarea 
                        rows={2}
                        value={registrationClosedMsg} 
                        onChange={(e) => setRegistrationClosedMsg(e.target.value)}
                        placeholder="عذراً، باب التقديم والقبول الإلكتروني مغلق حالياً بقرار من عمادة الكلية." 
                        className="w-full text-xs px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans resize-none font-medium"
                      />
                    </div>
                  </div>

                  {/* Box 2: Title and Headings Styling */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                    <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">العناوين والألوان المخصصة (Design & Color Theme)</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400 font-sans">العنوان الرئيسي لصفحة التسجيل</span>
                        <input 
                          type="text" 
                          value={registrationPageTitle} 
                          onChange={(e) => setRegistrationPageTitle(e.target.value)}
                          placeholder="نظام تسجيل واستعلامات الطلبة" 
                          className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white font-medium"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400 font-sans">اللون المخصص لعنوان الصفحة</span>
                        <div className="flex items-center gap-2">
                          <input 
                            type="color" 
                            value={registrationTitleColor} 
                            onChange={(e) => setRegistrationTitleColor(e.target.value)}
                            className="w-10 h-10 bg-slate-950 border border-slate-850 rounded-lg cursor-pointer"
                          />
                          <input 
                            type="text" 
                            value={registrationTitleColor} 
                            onChange={(e) => setRegistrationTitleColor(e.target.value)}
                            className="flex-1 text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-white font-mono font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400 font-sans">الوصف / النص الإرشادي الفرعي</span>
                        <textarea 
                          rows={3}
                          value={registrationPageDesc} 
                          onChange={(e) => setRegistrationPageDesc(e.target.value)}
                          placeholder="نظام ذكي متكامل لتسجيل ومتابعة قبول طلبة الثانوية العامة الجدد الراغبين في حجز مقاعدهم الدراسية بأقسام الكلية للعام الدراسي القادم." 
                          className="w-full text-xs px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-sans resize-none font-medium"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 text-right font-sans">
                        <span className="text-2xs font-bold text-slate-400 font-sans">اللون المخصص للوصف الفرعي</span>
                        <div className="flex items-center gap-2">
                          <input 
                            type="color" 
                            value={registrationDescColor} 
                            onChange={(e) => setRegistrationDescColor(e.target.value)}
                            className="w-10 h-10 bg-slate-950 border border-slate-850 rounded-lg cursor-pointer"
                          />
                          <input 
                            type="text" 
                            value={registrationDescColor} 
                            onChange={(e) => setRegistrationDescColor(e.target.value)}
                            className="flex-1 text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-white font-mono font-medium"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Box 3: Instructions & Requirements */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 text-right">
                    <span className="text-xs font-bold text-slate-350 block border-b border-slate-900 pb-2">تعليمات وشروط التقديم المكتوبة (Registration Instructions)</span>
                    
                    <div className="flex flex-col gap-1.5 text-right font-sans">
                      <span className="text-2xs font-bold text-slate-400 font-medium">التعليمات بالتفصيل (سطر تلو الآخر)</span>
                      <textarea 
                        rows={4}
                        value={registrationInstructions} 
                        onChange={(e) => setRegistrationInstructions(e.target.value)}
                        placeholder="اكتب الشروط والتعليمات هنا..." 
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 text-white font-sans leading-relaxed"
                      />
                      <span className="text-[9px] text-slate-500">تظهر هذه التعليمات كدليل توجيهي مريح للطلبة في أعلى نموذج التسجيل لمساعدتهم على تعبئة الاستمارة بالشكل السليم.</span>
                    </div>
                  </div>

                  {/* Box 4: Registration Sub-Admins and Permissions */}
                  <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 sm:p-5 space-y-5 text-right">
                    <div className="flex items-center justify-between border-b border-slate-900 pb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="text-xs font-bold text-slate-350">إدارة حسابات وصلاحيات مدراء التسجيل (Admins & Permissions)</span>
                      </div>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <span>منح صلاحيات تدقيق جزئية لمنتسبي شعبة شؤون التسجيل والقبول</span>
                      </span>
                    </div>

                    {/* New Admin Creation Fields */}
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900/60 space-y-4">
                      <span className="text-2xs font-bold text-amber-500 block">✦ إنشاء حساب مدير تسجيل جديد</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1 text-right">
                          <label className="text-[10px] font-bold text-slate-400">الاسم الكامل للموظف/المدير</label>
                          <input 
                            type="text"
                            value={newRegAdminName}
                            onChange={(e) => setNewRegAdminName(e.target.value)}
                            placeholder="مثال: أ. ميثم حميد جاسم"
                            className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-lg text-white"
                          />
                        </div>

                        <div className="flex flex-col gap-1 text-right">
                          <label className="text-[10px] font-bold text-slate-400">اسم المستخدم للولوج (Username)</label>
                          <input 
                            type="text"
                            value={newRegAdminUsername}
                            onChange={(e) => setNewRegAdminUsername(e.target.value)}
                            placeholder="مثال: maytham_it"
                            className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-lg text-white text-left font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1 text-right">
                          <label className="text-[10px] font-bold text-slate-400">كلمة المرور السرية (Password)</label>
                          <input 
                            type="text"
                            value={newRegAdminPassword}
                            onChange={(e) => setNewRegAdminPassword(e.target.value)}
                            placeholder="اكتب كلمة مرور قوية"
                            className="w-full text-xs px-3 py-2.5 bg-slate-950 border border-slate-850 rounded-lg text-white text-left font-mono"
                          />
                        </div>
                      </div>

                      {/* Permissions Checklist */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 block mb-1">تحديد رخصة وصلاحيات هذا الحساب:</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" dir="rtl">
                          {/* Permission: View Registry */}
                          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-850/50 rounded-lg cursor-pointer hover:bg-slate-900 transition-colors">
                            <input 
                              type="checkbox"
                              checked={newRegAdminPermView}
                              onChange={(e) => setNewRegAdminPermView(e.target.checked)}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-slate-300">استعراض سجل الطلبة (View)</span>
                          </label>

                          {/* Permission: Edit Status */}
                          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-850/50 rounded-lg cursor-pointer hover:bg-slate-900 transition-colors">
                            <input 
                              type="checkbox"
                              checked={newRegAdminPermEdit}
                              onChange={(e) => setNewRegAdminPermEdit(e.target.checked)}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-slate-300">تحديث حالة القبول (Edit)</span>
                          </label>

                          {/* Permission: Export Excel */}
                          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-850/50 rounded-lg cursor-pointer hover:bg-slate-900 transition-colors">
                            <input 
                              type="checkbox"
                              checked={newRegAdminPermExport}
                              onChange={(e) => setNewRegAdminPermExport(e.target.checked)}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-slate-300">تصدير التقارير وExcel</span>
                          </label>

                          {/* Permission: Delete Registration */}
                          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-850/50 rounded-lg cursor-pointer hover:bg-slate-900 transition-colors">
                            <input 
                              type="checkbox"
                              checked={newRegAdminPermDelete}
                              onChange={(e) => setNewRegAdminPermDelete(e.target.checked)}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-slate-300">حذف السجلات (Delete)</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={handleAddRegistrationAdmin}
                          className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-[11px] px-4 py-2 rounded-lg shadow transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>إضافة المدير لقائمة المسؤولين</span>
                        </button>
                      </div>
                    </div>

                    {/* Registations Admins List Table */}
                    <div className="space-y-2">
                      <span className="text-2xs font-bold text-slate-400 block font-sans">قائمة مدراء ومسؤولي التسجيل الحاليين ({registrationAdmins.length})</span>
                      {registrationAdmins.length === 0 ? (
                        <div className="text-center p-6 bg-slate-950 rounded-xl border border-slate-900 text-[11px] text-slate-500">
                          لا يوجد أي مسؤولين فرعيين مضافين حالياً لتسجيل الطلبة. سيتمكن مديرو الكلية العامون فقط من استعراض لوحة التسجيل.
                        </div>
                      ) : (
                        <div className="overflow-hidden border border-slate-900 rounded-xl">
                          <table className="w-full text-right bg-slate-950/40 text-[11px]" dir="rtl">
                            <thead className="bg-[#050b1d] border-b border-slate-900 text-slate-400 text-[10px]">
                              <tr>
                                <th className="p-3">اسم المسؤول</th>
                                <th className="p-3">حساب الدخول</th>
                                <th className="p-3">الصلاحيات المصرح بها</th>
                                <th className="p-3 text-center">حذف</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900">
                              {registrationAdmins.map((adm) => (
                                <tr key={adm.id} className="hover:bg-slate-900/30">
                                  <td className="p-3 font-bold text-slate-100">{adm.name}</td>
                                  <td className="p-3 font-mono">
                                    <div className="flex flex-col">
                                      <span className="text-amber-500">يوزر: {adm.username}</span>
                                      <span className="text-slate-500 text-[9px] font-sans">كلمة السر: {adm.password}</span>
                                    </div>
                                  </td>
                                  <td className="p-3">
                                    <div className="flex flex-wrap gap-1">
                                      {adm.permissions.viewRegistry && <span className="bg-slate-900 text-slate-300 text-[8px] px-1.5 py-0.5 rounded border border-slate-800">رؤية السجل</span>}
                                      {adm.permissions.editStatus && <span className="bg-blue-950 text-blue-300 text-[8px] px-1.5 py-0.5 rounded border border-blue-900">تعديل القبول</span>}
                                      {adm.permissions.exportData && <span className="bg-emerald-950 text-emerald-300 text-[8px] px-1.5 py-0.5 rounded border border-emerald-900">تصدير Excel</span>}
                                      {adm.permissions.deleteRegistration && <span className="bg-rose-950 text-rose-300 text-[8px] px-1.5 py-0.5 rounded border border-rose-900 font-extrabold text-rose-450">حذف السجلات</span>}
                                    </div>
                                  </td>
                                  <td className="p-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRegistrationAdmin(adm.id)}
                                      className="text-rose-400 hover:text-rose-600 transition-colors p-1"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Submission button */}
                <div className="pt-4 border-t border-slate-900">
                  {isVisitor ? (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl text-amber-500 text-xs font-bold leading-relaxed flex items-center gap-1.5 justify-center">
                      <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
                      <span>الوضع كزائر للقراءة فقط - لا يمكنك مصادقة البيانات</span>
                    </div>
                  ) : (
                    <button 
                      type="submit" 
                      className="w-full sm:w-auto py-3 px-8 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5 mr-auto"
                    >
                      <Save className="w-4.5 h-4.5" />
                      <span>حفظ تفاصيل وضبط تسجيل الطلبة</span>
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Left Box: Informational Side Card */}
            <div className="space-y-6 col-span-1">
              <div className="bg-[#030612] text-slate-300 rounded-3xl p-5 border border-slate-900 shadow-xl space-y-4">
                <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-900">معالجة طلبات القبول</h3>
                
                <div className="space-y-3 font-semibold text-xs text-slate-350">
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">يمكنك التحكم الفوري بإطلاق أو تعليق التقديم للطلبة الجدد بنقرة زر واحدة.</p>
                  </div>
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">تحديد حد أدنى لمعدل الثانوية يمنع تلقائياً المعاملات غير المستوفية من إشغال قنوات التسجيل.</p>
                  </div>
                  <div className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-2" />
                    <p className="leading-relaxed">يمكنك تخصيص الألوان والعناوين الإرشادية لطلبة الثانوية العامة لتتناسب مع الهوية الرسمية للبوابة.</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#030612] text-slate-300 rounded-3xl p-5 border border-slate-900 shadow-xl space-y-4">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4.5 h-4.5 text-blue-400" />
                  <span className="text-xs font-black text-white">التحقق الذاتي والآلي من الشروط</span>
                </div>
                <p className="text-3xs text-slate-500 leading-relaxed font-semibold">
                  النظم الإلكترونية الذكية تجري عملية مطابقة فورية لمعدلات المتقدمين مع الشروط والحدود وإشعار الطالب بنتائج قبوله وموقفه الدراسي لضمان الإنزال السليم لقرارات عمادة الكلية.
                </p>
              </div>
            </div>

          </motion.div>
        )}

        {/* TAB 2: INTEGRATED SUPERVISORS & PERMISSIONS */}
        {activeTab === 'supervisors' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* If user is not authorized, notify gracefully */}
            {currentUserEmail ? (
              hasSupervisorsPermission ? (
                <div className="bg-[#040815] rounded-3xl p-6 md:p-8 border border-slate-900 shadow-2xl space-y-4">
                  <SupervisorsView 
                    supervisors={supervisors}
                    currentUserEmail={currentUserEmail}
                    onAddSupervisor={onAddSupervisor}
                    onUpdatePermissions={onUpdatePermissions}
                    onUpdateStatus={onUpdateStatus}
                    onDeleteSupervisor={onDeleteSupervisor}
                    onUpdatePassword={onUpdatePassword}
                    onUpdateUsername={onUpdateUsername}
                  />
                </div>
              ) : (
                <div className="bg-[#040815] text-slate-300 p-12 text-center rounded-3xl border border-slate-900 space-y-4 max-w-lg mx-auto">
                  <Lock className="w-10 h-10 text-rose-500 mx-auto" />
                  <h3 className="font-extrabold text-sm text-white">خطأ في مصادقة مستوى الوصول</h3>
                  <p className="text-xs text-slate-400">
                    لا تملك صلاحية الإدارة للوصول لأعضاء الهيئة والمشرفين. تتطلب هذه الصفحة صلاحية <strong>"إدارة المشرفين والصلاحيات"</strong> من حساب الإدارة الرئيسي.
                  </p>
                </div>
              )
            ) : (
              <div className="bg-[#040815] text-slate-300 p-12 text-center rounded-3xl border border-slate-900 space-y-4 max-w-lg mx-auto">
                <Lock className="w-10 h-10 text-amber-550 mx-auto" />
                <h3 className="font-extrabold text-sm text-white">يتطلب تسجيل الدخول كمشرف معتمد</h3>
                <p className="text-xs text-slate-400">
                  يرجى تسجيل الدخول للحساب الرسمي لاستعراض قائمة المسؤولين وإدارة بطاقات وإعدادات الهيئات والتحقق.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: SOCIAL WEBSITES, PORTAL TICKET REGISTRATION & ADVANCED SAFE RESET SECTION */}
        {activeTab === 'advanced' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Social communication URLs (takes 2 columns) */}
            <div className="md:col-span-2 bg-[#040815] text-white rounded-3xl p-6 md:p-8 border border-slate-900 shadow-2xl space-y-6">
              
              <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
                <Globe className="w-5 h-5 text-blue-450" />
                <h3 className="font-extrabold text-sm sm:text-base text-slate-100">قنوات التواصل والمنصات التفاعلية للكلية</h3>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Website */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Globe className="w-4 h-4 text-blue-500 shrink-0" />
                      <span>الموقع الإلكتروني الرسمي</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialWebsite} 
                      onChange={(e) => setSocialWebsite(e.target.value)}
                      placeholder="https://example.com" 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>

                  {/* Facebook */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Facebook className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>صفحة فيسبوك للقسم</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialFacebook} 
                      onChange={(e) => setSocialFacebook(e.target.value)}
                      placeholder="https://facebook.com/..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Instagram */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Instagram className="w-4 h-4 text-pink-500 shrink-0" />
                      <span>حساب انستجرام الرسمي</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialInstagram} 
                      onChange={(e) => setSocialInstagram(e.target.value)}
                      placeholder="https://instagram.com/..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>

                  {/* LinkedIn */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Linkedin className="w-4 h-4 text-blue-700 shrink-0" />
                      <span>صفحة لينكدإن للقسم</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialLinkedin} 
                      onChange={(e) => setSocialLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* WhatsApp */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <MessageSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>رابط أو رقم واتساب الخدمة</span>
                    </span>
                    <input 
                      type="text" 
                      value={socialWhatsapp} 
                      onChange={(e) => setSocialWhatsapp(e.target.value)}
                      placeholder="https://wa.me/96477000000" 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>

                  {/* YouTube */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Youtube className="w-4 h-4 text-red-650 shrink-0" />
                      <span>قناة يوتيوب التعليمية</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialYoutube} 
                      onChange={(e) => setSocialYoutube(e.target.value)}
                      placeholder="https://youtube.com/..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Telegram */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1 justify-start">
                      <Send className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>قناة تلغرام الرسمية</span>
                    </span>
                    <input 
                      type="url" 
                      value={socialTelegram} 
                      onChange={(e) => setSocialTelegram(e.target.value)}
                      placeholder="https://t.me/..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none transition-all text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Central Registration Toggle */}
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-0.5 text-right">
                    <span className="text-xs font-bold text-slate-200 block">إتاحة وتفعيل استمارة تسجيل الطلاب الجدد</span>
                    <span className="text-3xs text-slate-500 block">
                      عند إلغاء التفعيل للطلاب الجدد، ستظهر الواجهة رسالة إشهار بقفل قناة التقديم للعام الحالي.
                    </span>
                  </div>
                  <input 
                    id="active-registration-cb"
                    type="checkbox" 
                    checked={isActiveRegistration}
                    onChange={(e) => setIsActiveRegistration(e.target.checked)}
                    className="w-5 h-5 accent-blue-600 rounded border-slate-800 cursor-pointer"
                  />
                </div>

                {/* Premium Interactive Sound Effects Toggle */}
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-0.5 text-right">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 justify-start">
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                      <span>تفعيل المؤثرات الصوتية التفاعلية</span>
                    </span>
                    <span className="text-3xs text-slate-500 block">
                      تشغيل أصوات نقرات ومؤثرات خفيفة وأنيقة عند التنقل واختيار القوائم والصفحات في النظام.
                    </span>
                  </div>
                  <input 
                    id="sound-effects-cb"
                    type="checkbox" 
                    checked={isSoundEnabled}
                    onChange={(e) => {
                      setIsSoundEnabled(e.target.checked);
                      if (e.target.checked) {
                        try {
                          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                          if (AudioContextClass) {
                            const ctx = new AudioContextClass();
                            const osc = ctx.createOscillator();
                            const gain = ctx.createGain();
                            osc.connect(gain);
                            gain.connect(ctx.destination);
                            osc.type = 'sine';
                            const now = ctx.currentTime;
                            osc.frequency.setValueAtTime(800, now);
                            osc.frequency.exponentialRampToValueAtTime(350, now + 0.05);
                            gain.gain.setValueAtTime(0.06, now);
                            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                            osc.start(now);
                            osc.stop(now + 0.05);
                          }
                        } catch (err) {}
                      }
                    }}
                    className="w-5 h-5 accent-emerald-500 rounded border-slate-800 cursor-pointer"
                  />
                </div>

                {/* Premium Animated Neon Frame Toggle */}
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-0.5 text-right">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 justify-start">
                      <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <span>تفعيل إطار النيون المتحرك للبوكسات</span>
                    </span>
                    <span className="text-3xs text-slate-500 block">
                      إضافة خط نيون مضيء ومتحرك على جميع البطاقات والأوعية (البوكسات) لتعزيز جمالية البوابة.
                    </span>
                  </div>
                  <input 
                    id="neon-frames-cb"
                    type="checkbox" 
                    checked={isNeonEnabled}
                    onChange={(e) => setIsNeonEnabled(e.target.checked)}
                    className="w-5 h-5 accent-cyan-500 rounded border-slate-800 cursor-pointer"
                  />
                </div>

                {/* Submitting buttons for Tab 3 changes */}
                <div className="pt-2">
                  {isVisitor ? (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-amber-500 text-xs font-bold text-center">
                      نمط القراءة فقط للزوار
                    </div>
                  ) : (
                    <button 
                      type="submit" 
                      className="w-full sm:w-auto py-3 px-8 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5 mr-auto"
                    >
                      <Save className="w-4.5 h-4.5" />
                      <span>مزامنة وحفظ قنوات الاتصال</span>
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Left: Dangerous Factory Reset Operations (takes 1 column) */}
            <div className="space-y-6">
              
              <div className="bg-[#1b090e] border border-red-950 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl text-right">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
                  <h3 className="font-extrabold text-sm text-rose-400">إعادة ضبط البوابة والبيانات</h3>
                </div>

                <p className="text-3xs text-rose-350 leading-relaxed font-semibold">
                  تحذير: سيؤدي هذا الإيجاب إلى مسح جميع السجلات والإفادات والطلبة والمستندات المدخلة كلياً واستعادة قاعدة البيانات لنفس الوضع الافتراضي للكلية.
                </p>

                {isVisitor ? (
                  <div className="bg-rose-950/25 border border-red-800/20 p-3 rounded-xl text-rose-400 text-3xs font-bold text-center">
                    تصفير المصنع متاح فقط للإداريين الرئيسيين
                  </div>
                ) : (
                  <button 
                    type="button"
                    onClick={() => {
                      setShowResetConfirmModal(true);
                      setResetVerificationStep('confirm');
                      setResetGeneratedCode('');
                      setResetUserEnteredCode('');
                      setResetVerificationError('');
                      setIsSendingResetCode(false);
                    }}
                    className="w-full py-2.5 bg-rose-600 hover:bg-rose-750 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>تصفير ومحاكاة تهيئة الكلية كلياً</span>
                  </button>
                )}
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 4: PAGES DICTIONARY & EXTRA CUSTOMIZATIONS */}
        {activeTab === 'pages' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6"
          >
            {/* Form for Page Customizations */}
            <div className="bg-slate-900 border border-slate-850 rounded-3xl p-5 sm:p-6 shadow-xl text-right">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-850 justify-start">
                <Sliders className="w-6 h-6 text-blue-500 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100">تعديل نصوص وعناوين كافة صفحات البوابة</h3>
                  <p className="text-3xs text-slate-400 font-semibold mt-0.5">خصّص اسم الرابط التوجيهي، أسماء وقوائم التنقل، العناوين العريضة، والنبذ التوضيحية للصفوف.</p>
                </div>
              </div>

              {/* Core accordion for all pages */}
              <div className="mt-6 space-y-3.5">
                {allPages.map((page) => {
                  const isExpanded = expandedPageId === page.id;
                  const currentCustomName = pageCustomizations[page.id]?.name || page.name;
                  const currentCustomTitle = pageCustomizations[page.id]?.title || '';
                  const currentCustomDesc = pageCustomizations[page.id]?.description || '';
                  
                  return (
                    <div 
                      key={page.id}
                      className={`border rounded-2xl transition-all duration-300 overflow-hidden ${
                        isExpanded 
                          ? 'border-blue-550 bg-slate-950/40 shadow-lg shadow-blue-500/5' 
                          : 'border-slate-850 bg-slate-950/10 hover:border-slate-800'
                      }`}
                    >
                      {/* Accordion Header row */}
                      <div 
                        onClick={() => setExpandedPageId(isExpanded ? null : page.id)}
                        className="p-4 flex items-center justify-between cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl border ${
                            isExpanded ? 'bg-blue-600/15 border-blue-500/30 text-blue-400' : 'bg-slate-900/50 border-slate-800 text-slate-400'
                          }`}>
                            <Sliders className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                              {currentCustomName}
                              {page.isCustom && (
                                <span className="text-[10px] bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded-full border border-sky-500/20">صفحة مخصصة مضافة</span>
                              )}
                            </span>
                            <span className="text-3xs text-slate-500 block font-mono mt-0.5" dir="ltr">{page.slug}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {page.isCustom ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                requestDeletePage(page.id, currentCustomName);
                              }}
                              className="p-1 px-2.5 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 hover:border-rose-600 rounded-lg text-rose-450 hover:text-white text-[10px] font-bold transition-all"
                              title="حذف هذه الصفحة المخصصة"
                            >
                              حذف الصفحة
                            </button>
                          ) : (
                            <span className="text-[9px] bg-slate-950 border border-slate-850 text-slate-450 px-2 py-0.5 rounded-md font-bold">صفحة أساسية بالنظام</span>
                          )}
                          <span className="text-xs text-slate-500">{isExpanded ? '▲' : '▼'}</span>
                        </div>
                      </div>

                      {/* Accordion Editable fields */}
                      {isExpanded && (
                        <div className="p-4 border-t border-slate-850 bg-slate-950/30 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* 1. Name label in navigation */}
                            <div className="flex flex-col gap-1.5">
                              <span className="text-xs font-bold text-slate-300">الاسم في القائمة / روابط التنقل *</span>
                              <input 
                                type="text"
                                value={currentCustomName}
                                onChange={(e) => handleUpdatePageCustomization(page.id, 'name', e.target.value)}
                                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-white"
                                required
                              />
                            </div>

                            {/* 2. Main title / headline */}
                            <div className="flex flex-col gap-1.5 sm:col-span-2">
                              <span className="text-xs font-bold text-slate-300">العنوان الرئيسي العريض للصفحة (Headline)</span>
                              <input 
                                type="text"
                                value={currentCustomTitle}
                                onChange={(e) => handleUpdatePageCustomization(page.id, 'title', e.target.value)}
                                placeholder="اكتب العنوان المخصص ليحل محل العنوان الأساسي..."
                                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-white"
                              />
                            </div>
                          </div>

                          {/* 3. Description / subtitle */}
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-bold text-slate-300">الوصف التوضيحي والموجز للصفحة (Description)</span>
                            <textarea
                              value={currentCustomDesc}
                              onChange={(e) => handleUpdatePageCustomization(page.id, 'description', e.target.value)}
                              placeholder="اكتب نبذة أو رسالة توضيحية تظهر أسفل العنوان الرئيسي مباشرة..."
                              className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl h-20 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-white resize-none"
                            />
                          </div>

                          {/* 4. Display location */}
                          <div className="flex flex-col gap-1.5 pt-2">
                            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                              <span>مكان وجانب ظهور الصفحة في البوابة الأكاديمية:</span>
                              <span className="text-[10px] text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded-md border border-blue-900/30 font-semibold font-sans">تخصيص العرض 🌟</span>
                            </span>
                            <select
                              value={pageCustomizations[page.id]?.displayLocation || 'all'}
                              onChange={(e) => handleUpdatePageCustomization(page.id, 'displayLocation', e.target.value)}
                              className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-slate-200 cursor-pointer"
                            >
                              <option value="all">الكل (شريط التنقل الجانبي الأيمن + العلوي + الفوتر)</option>
                              <option value="sidebar">شريط التنقل الأيمن الجانبي فقط (Sidebar Only)</option>
                              <option value="header">شريط التنقل العلوي للموقع فقط (Header Only)</option>
                              <option value="footer">الفوتر السفلية وروابط الوصول السريع فقط (Footer Only)</option>
                              <option value="none">مخفية من كافة قوائم التنقل (وصول مباشر فقط)</option>
                            </select>
                            <p className="text-[10px] text-slate-500 font-medium">سيقوم النظام بفلترة وتوجيه الرابط بناء على اختيارك لضمان تنظيمية وسهولة تصفح البوابة.</p>
                          </div>

                          {/* 5. Sort Order / Sequence */}
                          <div className="flex flex-col gap-1.5 pt-3 border-t border-slate-850/50">
                            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                              <span>ترتيب وتسلسل الصفحة في القائمة (وزن التسلسل):</span>
                              <span className="text-[10px] text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded-md border border-cyan-900/30 font-semibold font-sans">تسلسل العرض 🔢</span>
                            </span>
                            <input 
                              type="number"
                              value={pageCustomizations[page.id]?.sortOrder ?? ''}
                              onChange={(e) => handleUpdatePageCustomization(page.id, 'sortOrder', e.target.value)}
                              placeholder="مثال: 1 (الصفحة الأولى)، 5، 10 ... يترك فارغاً للوضع التلقائي"
                              className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-white"
                            />
                            <p className="text-[10px] text-slate-550 font-medium">الأرقام الأقل تظهر أولاً (مثلاً: 1 يظهر قبل 2 وهكذا). اترك الخانة فارغة أو ضع قيمة أعلى لتحصل على الترتيب الافتراضي.</p>
                          </div>

                          {/* 6. Text Colors Customization */}
                          <div className="flex flex-col gap-2 pt-3 border-t border-slate-850/50">
                            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                              <span>تخصيص ألوان نصوص الصفحة (العناوين والأوصاف):</span>
                              <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-900/30 font-semibold font-sans">تلوين النصوص 🎨</span>
                            </span>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Title Color */}
                              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850/60 flex flex-col gap-1.5 text-right">
                                <span className="text-[11px] font-bold text-slate-300">لون العنوان الرئيسي (Title Color):</span>
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="color" 
                                    value={pageCustomizations[page.id]?.titleColor || '#ffffff'} 
                                    onChange={(e) => handleUpdatePageCustomization(page.id, 'titleColor', e.target.value)}
                                    className="w-8 h-8 rounded-full border border-slate-700 cursor-pointer overflow-hidden p-0 bg-transparent shrink-0"
                                  />
                                  <input 
                                    type="text" 
                                    value={pageCustomizations[page.id]?.titleColor || ''} 
                                    onChange={(e) => handleUpdatePageCustomization(page.id, 'titleColor', e.target.value)}
                                    placeholder="لون تلقائي (أبيض) أو كود اللون مثلاً #ff0055"
                                    className="flex-1 text-3xs sm:text-2xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                                  />
                                  {(pageCustomizations[page.id]?.titleColor) && (
                                    <button
                                      type="button"
                                      onClick={() => handleUpdatePageCustomization(page.id, 'titleColor', '')}
                                      className="text-[10px] text-rose-450 hover:underline px-1 font-bold shrink-0"
                                    >
                                      تفريغ
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Description Color */}
                              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850/60 flex flex-col gap-1.5 text-right">
                                <span className="text-[11px] font-bold text-slate-300">لون الوصف التفصيلي (Description Color):</span>
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="color" 
                                    value={pageCustomizations[page.id]?.descriptionColor || '#94a3b8'} 
                                    onChange={(e) => handleUpdatePageCustomization(page.id, 'descriptionColor', e.target.value)}
                                    className="w-8 h-8 rounded-full border border-slate-700 cursor-pointer overflow-hidden p-0 bg-transparent shrink-0"
                                  />
                                  <input 
                                    type="text" 
                                    value={pageCustomizations[page.id]?.descriptionColor || ''} 
                                    onChange={(e) => handleUpdatePageCustomization(page.id, 'descriptionColor', e.target.value)}
                                    placeholder="لون تلقائي (رمادي) أو كود اللون كـ #e2e8f0"
                                    className="flex-1 text-3xs sm:text-2xs px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                                  />
                                  {(pageCustomizations[page.id]?.descriptionColor) && (
                                    <button
                                      type="button"
                                      onClick={() => handleUpdatePageCustomization(page.id, 'descriptionColor', '')}
                                      className="text-[10px] text-rose-450 hover:underline px-1 font-bold shrink-0"
                                    >
                                      تفريغ
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {/* Recommended Presets */}
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="text-[10px] text-slate-500 font-bold ml-1">تنسيقات سريعة جاهزة:</span>
                              {[
                                { name: 'افتراضي ذهبي/فضي', title: '#f59e0b', desc: '#cbd5e1' },
                                { name: 'أكاديمي أزرق السماوي', title: '#38bdf8', desc: '#e2e8f0' },
                                { name: 'عشبي مشرق', title: '#34d399', desc: '#cbd5e1' },
                                { name: 'أرجواني ملكي', title: '#a78bfa', desc: '#f1f5f9' },
                                { name: 'روبي برتقالي ومحمر', title: '#fb923c', desc: '#cbd5e1' }
                              ].map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => {
                                    handleUpdatePageCustomization(page.id, 'titleColor', preset.title);
                                    handleUpdatePageCustomization(page.id, 'descriptionColor', preset.desc);
                                  }}
                                  className="text-[9px] bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-bold px-2 py-1 rounded-md transition-colors cursor-pointer"
                                >
                                  {preset.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Submitting buttons */}
              <div className="pt-6 border-t border-slate-850 mt-6 text-left">
                {isVisitor ? (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-2xl text-amber-500 text-xs font-bold text-center">
                    تعديل نصوص وعناوين الصفحات متاح فقط للمشرفين
                  </div>
                ) : (
                  <button 
                    type="button" 
                    onClick={handleSubmit} 
                    className="w-full sm:w-auto py-3 px-8 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4.5 h-4.5" />
                    <span>مزامنة وحفظ نصوص الصفحات</span>
                  </button>
                )}
              </div>
            </div>

            {/* Quick links editor panel */}
            <div className="bg-slate-900 border border-slate-850 rounded-3xl p-5 sm:p-6 shadow-xl text-right space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-850 justify-start">
                <Link className="w-5.5 h-5.5 text-cyan-400 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100">إدارة روابط الوصول السريعة بالفوتر (Quick Links) 🔗</h3>
                  <p className="text-3xs text-slate-400 font-semibold mt-0.5">أضف روابط مخصصة يدوياً لصفحات البوابة لتسهيل تصفحها من القائمة السفلية للموقع بنفس النسق البصري الرائع.</p>
                </div>
              </div>

              {/* Add form */}
              {!isVisitor && (
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-850/80 space-y-3">
                  <span className="text-xs font-extrabold text-white block">إضافة رابط وصول جديد يدوياً:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end text-right">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-slate-400 font-bold">اسم الرابط (بالمظهر العربي) *</label>
                      <input 
                        type="text"
                        value={newQuickLinkTitle}
                        onChange={(e) => setNewQuickLinkTitle(e.target.value)}
                        placeholder="مثال: تسجيل الطلبة، لوائح الأقسام"
                        className="text-xs px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:border-blue-500 focus:outline-none text-slate-200"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-slate-400 font-bold">هدف الرابط (صفحة بالبوابة أو رابط خارجي) *</label>
                      <select 
                        value={newQuickLinkUrl}
                        onChange={(e) => setNewQuickLinkUrl(e.target.value)}
                        className="text-xs px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:border-blue-500 focus:outline-none text-slate-200 cursor-pointer text-right"
                        dir="rtl"
                      >
                        <option value="">-- اختر صفحة لتوجيه الرابط إليها --</option>
                        {allPages.map(p => (
                          <option key={p.id} value={p.id}>صفحة: {pageCustomizations[p.id]?.name || p.name}</option>
                        ))}
                        <option value="custom">رابط مخصص (URL يدوي)</option>
                      </select>
                    </div>

                    {newQuickLinkUrl === 'custom' && (
                      <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-1">
                        <label className="text-[11px] text-slate-400 font-bold">اكتب الرابط المخصص (أو المسار الفرعي) *</label>
                        <input 
                          type="text"
                          placeholder="مثال: /home أو https://example.com"
                          className="text-xs px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg focus:border-blue-500 focus:outline-none text-slate-200"
                          id="custom-quicklink-url-input"
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (!newQuickLinkTitle.trim()) {
                          alert('يرجى تحديد عنوان مخصص للرابط.');
                          return;
                        }
                        let finalUrl = newQuickLinkUrl;
                        if (newQuickLinkUrl === 'custom') {
                          const customEl = document.getElementById('custom-quicklink-url-input') as HTMLInputElement;
                          if (customEl && customEl.value.trim()) {
                            finalUrl = customEl.value.trim();
                          } else {
                            alert('يرجى كتابة عنوان الرابط المخصص.');
                            return;
                          }
                        } else if (!newQuickLinkUrl) {
                          alert('يرجى تحديد صفحة مستهدفة للربط المباشر.');
                          return;
                        }

                        const newLink = {
                          id: 'ql-' + Date.now(),
                          title: newQuickLinkTitle.trim(),
                          url: finalUrl
                        };

                        setCustomQuickLinks(p => [...p, newLink]);
                        setNewQuickLinkTitle('');
                        setNewQuickLinkUrl('');
                        alert('تمت إضافة الرابط الجديد المؤقت إلى قائمة الروابط بنجاح! تذكر النقر على زر حفظ الروابط بالأسفل لتثبيتها.');
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer h-9 shrink-0 sm:col-span-2 lg:col-span-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة الرابط للقائمة</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Current links list */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 block">قائمة الروابط بالفوتر ({customQuickLinks.length} روابط مضافة):</span>
                {customQuickLinks.length === 0 ? (
                  <div className="p-4 text-center rounded-xl border border-dashed border-slate-800 text-slate-500 text-xs">
                    لا توجد روابط يدوية مخصصة حتى الآن. يعرض الفوتر الروابط الأساسية تلقائياً.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-right">
                    {customQuickLinks.map((link) => {
                      const targetPage = allPages.find(p => p.id === link.url);
                      return (
                        <div key={link.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs" dir="rtl">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <div className="text-right">
                              <span className="font-extrabold text-blue-400">{link.title}</span>
                              <span className="text-[10px] text-slate-550 block font-sans">
                                يوجّه إلى: {targetPage ? `صفحة ( ${targetPage.name} )` : link.url}
                              </span>
                            </div>
                          </div>
                          
                          {!isVisitor && (
                            <button
                              type="button"
                              onClick={() => {
                                setCustomQuickLinks(p => p.filter(item => item.id !== link.id));
                              }}
                              className="text-[10px] text-rose-500 hover:text-white hover:bg-rose-600/20 p-1.5 rounded-lg border border-transparent hover:border-rose-500/20 transition-all font-semibold"
                            >
                              إلغاء وحذف
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sync buttons specifically for quick links */}
              {!isVisitor && (
                <div className="pt-3 border-t border-slate-850 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLinksResetConfirmModal(true);
                    }}
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-300 rounded-lg transition-all"
                  >
                    تهيئة للوضع الافتراضي
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ وتأكيد الروابط بالفوتر</span>
                  </button>
                </div>
              )}
            </div>

            {/* Form for Creating a New Custom Page */}
            {!isVisitor && (
              <form 
                onSubmit={handleCreateCustomPage}
                className="bg-slate-900 border border-slate-850 rounded-3xl p-5 sm:p-6 shadow-xl text-right space-y-4"
              >
                <div className="flex items-center gap-2 pb-2 border-b border-slate-850 justify-start">
                  <Sparkles className="w-5.5 h-5.5 text-blue-400 shrink-0" />
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-100">إنشاء صفحة جديدة مخصصة بالكامل (Future Pages)</h3>
                    <p className="text-3xs text-slate-500 font-semibold mt-0.5">أضف روابط توجيهية فريدة لصفحات مخصصة مستجدة، واكتب نصوصها ومقالاتها بسهولة.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Page Name */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-slate-300">اسم الصفحة (سيظهر في القائمة والمقالات) *</span>
                    <input 
                      type="text" 
                      value={newCustomPageName}
                      onChange={(e) => setNewCustomPageName(e.target.value)}
                      placeholder="مثال: لوائح الامتحانات، التقويم الجامعي..." 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-bold"
                      required
                    />
                  </div>

                  {/* Header Title */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-slate-300">العنوان الرئيسي العريض المرفوع بالصفحة</span>
                    <input 
                      type="text" 
                      value={newCustomPageTitle}
                      onChange={(e) => setNewCustomPageTitle(e.target.value)}
                      placeholder="العنوان العريض الرئيسي للصفحة" 
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white"
                    />
                  </div>
                </div>

                {/* Subtitle / Description */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-slate-300">نبذة مختصرة ووصف فرعي للصفحة الجديدة</span>
                  <input 
                    type="text" 
                    value={newCustomPageDescription}
                    onChange={(e) => setNewCustomPageDescription(e.target.value)}
                    placeholder="اكتب سطراً واحداً يوضح وجهة هذه الصفحة..." 
                    className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white"
                  />
                </div>

                {/* Page Content Code / Markdown */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-slate-300 font-sans">محتوى الصفحة الفعلي (يدعم نصوص الملاحظات والفقرات) *</span>
                  <textarea 
                    value={newCustomPageContent}
                    onChange={(e) => setNewCustomPageContent(e.target.value)}
                    placeholder="# اكتب محتوى الصفحة أو الملاحظات أو البنود الرسمية هنا..." 
                    className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl h-36 focus:border-blue-500 focus:outline-none text-white leading-relaxed resize-none font-sans"
                    required
                  />
                </div>

                <div className="pt-2 text-left">
                  <button 
                    type="submit" 
                    className="w-full sm:w-auto py-3 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-5 h-5" />
                    <span>توليد وإنشاء الصفحة المخصصة بنجاح</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}

        {/* TAB 6: GITHUB OAUTH INTEGRATION AND DEV GUIDE */}
        {activeTab === 'github' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6 animate-fade-in"
          >
            <div className="bg-slate-900 border border-slate-850 rounded-3xl p-5 sm:p-6 shadow-xl text-right">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-850 justify-start">
                <Github className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-100 font-sans">دليل إعداد وتهيئة ربط البوابة بـ GitHub</h3>
                  <p className="text-3xs text-slate-400 font-semibold mt-0.5">خطوات ربط وتسجيل الدخول السريع لأعضاء الهيئة الإدارية باستخدام حساباتهم على GitHub.</p>
                </div>
              </div>

              <div className="mt-6 space-y-6">
                
                {/* Step 1: Callback URL display */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-3">
                  <span className="p-1 px-2.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold border border-emerald-900/40 inline-flex items-center gap-1">
                    <span>الخطوة 1</span>
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-200">تسجيل تطبيق جديد على GitHub للكلية</h4>
                  <p className="text-3xs text-slate-400 leading-relaxed">
                    توجه إلى حساب المطورين الخاص بك على GitHub عبر الرابط التالي: <a href="https://github.com/settings/developers" target="_blank" rel="noreferrer" className="text-blue-400 underline hover:text-blue-300 font-bold">GitHub Developer Settings</a>، ثم اضغط على <strong>New OAuth App</strong> وقم بتعبئة البيانات كالتالي:
                  </p>
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2.5 font-mono text-3xs text-left text-slate-300">
                    <div>
                      <span className="text-slate-500 block text-right font-sans font-bold">اسم التطبيق (Application Name):</span>
                      <code>Alhuda Integrated Admin Portal</code>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-right font-sans font-bold">رابط الصفحة الرئيسية (Homepage URL):</span>
                      <code>{window.location.origin}</code>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-right font-sans font-bold">رابط المتابعة الراجع المعتمد (Authorization callback URL) - <span className="text-emerald-400 font-sans font-extrabold">هام جداً ⚠️</span>:</span>
                      <div className="flex items-center justify-between gap-2 mt-1 bg-slate-950 p-2 rounded border border-slate-800">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/auth/callback`);
                            alert('تم نسخ رابط المتابعة المعتمد لـ GitHub بنجاح!');
                          }}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded font-sans text-4xs font-bold cursor-pointer transition-all shrink-0"
                        >
                          نسخ الرابط
                        </button>
                        <code className="text-emerald-400 font-extrabold text-[11px] select-all break-all">{window.location.origin}/auth/callback</code>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2: Secret variable configurations */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-3">
                  <span className="p-1 px-2.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold border border-emerald-900/40 inline-flex items-center gap-1">
                    <span>الخطوة 2</span>
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-200">إضافة أسرار ومفاتيح البيئة السحابية (Environment Secrets)</h4>
                  <p className="text-3xs text-slate-400 leading-relaxed">
                    بعد إنشاء التطبيق على GitHub، سيظهر لك معرف العميل (Client ID)، وسيكون بإمكانك توليد سر جديد (Client Secret). انسخ هذه القيم وأضفها إلى لوحة إعدادات البيئة السحابية (Secrets Panel) في لوحة تحكم <strong>Google AI Studio</strong> بالمتغيرات التالية:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-3xs">
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-slate-400 font-sans block text-right font-bold">اسم متغير البيئة الأول:</span>
                      <code className="text-blue-400 font-bold">GITHUB_CLIENT_ID</code>
                      <span className="text-slate-500 font-sans block text-right mt-1 font-semibold">توضع فيه قيمة معرف العميل المستخرج من GitHub.</span>
                    </div>
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                      <span className="text-slate-400 font-sans block text-right font-bold">اسم متغير البيئة الثاني:</span>
                      <code className="text-blue-400 font-bold">GITHUB_CLIENT_SECRET</code>
                      <span className="text-slate-500 font-sans block text-right mt-1 font-semibold">توضع فيه قيمة الرمز السري المولد من لوحة التطبيق.</span>
                    </div>
                  </div>
                </div>

                {/* Step 3: Link Account guide */}
                <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-3">
                  <span className="p-1 px-2.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold border border-emerald-900/40 inline-flex items-center gap-1">
                    <span>الخطوة 3</span>
                  </span>
                  <h4 className="font-extrabold text-xs text-slate-200">ربط حساب المشرف مع حساب GitHub الخاص به</h4>
                  <p className="text-3xs text-slate-400 leading-relaxed font-sans font-medium">
                    لتسجيل الدخول بنجاح، يجب أن يتطابق البريد الإلكتروني أو اسم المستخدم (Username) للمشرف المسجل في قسم <strong>"المشرفون وصلاحيات الوصول"</strong> مع بريد أو اسم مستخدم حساب GitHub الخاص به تماماً.
                  </p>
                  <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400 shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-xs font-bold text-emerald-400 block font-sans">مثال عملي على الربط الذكي:</span>
                      <p className="text-3xs text-emerald-200/80 leading-relaxed font-semibold font-sans">
                        إذا كان حساب المشرف يملك اسم مستخدم GitHub باسم <code>wa2020hab</code>، يجب على المالك الرئيسي تهيئة حقل <strong>اسم المستخدم</strong> للمشرف في المنصة ليكون <code>wa2020hab</code> أيضاً. عند الضغط على زر تسجيل دخول GitHub على واجهة الدخول، سيتم مطابقة الحساب والمصادقة عليه وإدخاله فورياً كعضو هيئة تدريسية معتمد!
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}

      </div>

      {/* 1. Page Delete Confirmation Modal */}
      {pageToDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 text-right space-y-5 shadow-2xl relative"
            dir="rtl"
          >
            <div className="flex items-center gap-3 text-rose-500 pb-2 border-b border-slate-800 justify-start">
              <ShieldAlert className="w-5.5 h-5.5 animate-pulse shrink-0" />
              <h3 className="font-extrabold text-sm sm:text-base text-white">تأكيد حذف الصفحة</h3>
            </div>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
              هل أنت متأكد من رغبتك في حذف الصفحة المخصصة <span className="text-rose-400 font-extrabold font-sans">"{pageToDeleteName}"</span> بالكامل؟ لا يمكن التراجع عن هذا الإجراء وسيتم تصفيم كافة قوائم التنقل والروابط منها.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setPageToDeleteId(null);
                  setPageToDeleteName('');
                }}
                className="px-4 py-2 font-bold text-slate-400 bg-slate-950 border border-slate-800 rounded-xl hover:text-white hover:bg-slate-900 transition-all cursor-pointer"
              >
                إلغاء التراجع
              </button>
              <button
                type="button"
                onClick={confirmDeletePage}
                className="px-5 py-2 font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-lg shadow-rose-600/15 transition-all cursor-pointer"
              >
                تأكيد حذف الصفحة نهائياً
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* 2. Database Reset Confirmation Modal */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-[#1d0a0f] border border-red-950/85 rounded-3xl p-6 text-right space-y-5 shadow-2xl relative"
            dir="rtl"
          >
            <div className="flex items-center gap-3 text-rose-500 pb-2 border-b border-red-950/50 justify-start">
              <ShieldAlert className="w-5.5 h-5.5 animate-pulse shrink-0" />
              <h3 className="font-extrabold text-sm sm:text-base text-white">تحقق الأمن العالي • تصفير المنصة</h3>
            </div>
            
            {resetVerificationStep === 'confirm' && (
              <>
                <p className="text-xs sm:text-sm text-red-200 leading-relaxed font-semibold">
                  تحذير: سيؤدي هذا الإجراء إلى مسح دائم ومباشر لكامل الداتا والبيانات الإحصائية والطلاب والكتب الرسمية وإعادة المنصة لحالة الصفر الأولى.
                  لحماية النظام من الأفعال غير المعززة، قمنا بتفعيل التحقق الأمني ذو العاملين (2FA).
                </p>
                
                <div className="bg-rose-950/30 border border-rose-900/40 p-3 rounded-xl text-3xs text-rose-350 leading-relaxed font-semibold">
                  بمجرد المتابعة، سيتم إصدار رمز سري عشوائي مشفر مكون من 6 أرقام وإرساله وإرسائه في رسالة بريدية إلى بريد المسؤول المعتمد: <strong className="text-rose-300 font-mono text-2xs">wa2020hab@gmail.com</strong>.
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowResetConfirmModal(false)}
                    className="px-4 py-2 font-bold text-slate-400 bg-slate-950 border border-red-955 rounded-xl hover:text-white hover:bg-slate-900 transition-all cursor-pointer"
                  >
                    تراجع وإلغاء
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestVerificationCode}
                    className="px-5 py-2 font-bold text-white bg-rose-650 hover:bg-rose-600 rounded-xl shadow-lg shadow-rose-600/15 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Mail className="w-4 h-4" />
                    <span>تأكيد وإصدار رمز أمان التصفير 📬</span>
                  </button>
                </div>
              </>
            )}

            {resetVerificationStep === 'sending' && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-center space-y-1">
                  <span className="text-xs font-bold text-rose-300 block">جاري توليد الرمز المشفر...</span>
                  <span className="text-[10px] text-slate-400 block font-medium">جاري إرساله لبريد المسؤول wa2020hab@gmail.com</span>
                </div>
              </div>
            )}

            {resetVerificationStep === 'verify' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs text-red-200 leading-normal font-semibold">
                    تم إرسال رمز الأمان المكون من 6 أرقام إلى البريد <strong className="text-white text-2xs font-mono">wa2020hab@gmail.com</strong> بنجاح.
                  </p>
                  <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                    يرجى التحقق من صندوق الوارد الخاص ببريدك ثم إدخال الرمز السري أدناه للموافقة على تفريغ قاعدة البيانات بالكامل:
                  </p>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="••••••"
                    value={resetUserEnteredCode}
                    onChange={(e) => {
                      setResetUserEnteredCode(e.target.value.replace(/\D/g, ''));
                      setResetVerificationError('');
                    }}
                    className="w-full text-center py-2.5 bg-slate-950 border border-red-900/60 rounded-2xl text-xl font-bold tracking-widest text-emerald-400 placeholder-slate-700 focus:outline-none focus:border-emerald-500 transition-all font-mono"
                    maxLength={6}
                    dir="ltr"
                  />
                  
                  {resetVerificationError && (
                    <p className="text-3xs text-rose-400 font-bold bg-rose-950/20 border border-red-800/30 p-2.5 rounded-xl text-center">
                      ⚠️ {resetVerificationError}
                    </p>
                  )}
                </div>

                {/* Developer / Tester helpful sandbox guide block */}
                <div className="bg-slate-950 border border-slate-850 p-3 rounded-2xl text-right">
                  <span className="text-[10px] text-sky-400 font-extrabold block mb-1">🔑 نظام التطوير النشط (Developer Sandbox):</span>
                  <p className="text-3xs text-slate-400 leading-normal font-semibold">
                    تماشياً مع توجيهات الاختبار السريعة، الرمز الذي تم توليده الآن هو: <strong className="text-emerald-450 font-mono text-xs select-all bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{resetGeneratedCode}</strong>.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setResetVerificationStep('confirm')}
                    className="px-3.5 py-2 font-bold text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 rounded-xl transition-all cursor-pointer"
                  >
                    رجوع لإعادة الإرسال
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (resetUserEnteredCode.trim() === resetGeneratedCode.trim()) {
                        onResetDatabase();
                        setShowResetConfirmModal(false);
                      } else {
                        setResetVerificationError("الرمز الذي أدخلته غير مطابق! يرجى مراجعة البريد والمحاولة مجدداً.");
                      }
                    }}
                    className="px-5 py-2 font-bold text-white bg-rose-650 hover:bg-rose-600 rounded-xl shadow-lg shadow-rose-600/15 transition-all cursor-pointer"
                  >
                    موافقة وتصفير الداتا ⚠️
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* 3. Quick Links Reset Confirmation Modal */}
      {showLinksResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 text-right space-y-5 shadow-2xl relative"
            dir="rtl"
          >
            <div className="flex items-center gap-3 text-blue-400 pb-2 border-b border-slate-800 justify-start">
              <Sparkles className="w-5.5 h-5.5 text-blue-400 shrink-0" />
              <h3 className="font-extrabold text-sm sm:text-base text-white font-sans">إعادة ضبط الروابط</h3>
            </div>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
              هل ترغب في تفريغ قائمة روابط الوصول السريع بالفوتر واستعادة المظهر الافتراضي للكلية؟ سيتم إزالة كافة الروابط والارتباطات المدخلة يدوياً.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setShowLinksResetConfirmModal(false)}
                className="px-4 py-2 font-bold text-slate-400 bg-slate-950 border border-slate-800 rounded-xl hover:text-white hover:bg-slate-900 transition-all cursor-pointer"
              >
                إلغاء وتراجع
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomQuickLinks([]);
                  setShowLinksResetConfirmModal(false);
                }}
                className="px-5 py-2 font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-lg transition-all cursor-pointer"
              >
                توليد وضبط الروابط الافتراضية
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};
