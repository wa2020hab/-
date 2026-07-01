import React, { useState, useEffect } from 'react';
import { 
  Home,
  Users, 
  Eye, 
  Layers,
  GraduationCap, 
  Award, 
  Megaphone, 
  Search, 
  FileInput,
  FileOutput,
  LogIn,
  Settings,
  LogOut, 
  UserCheck,
  Shield,
  Phone,
  Edit2,
  Check,
  X,
  Upload
} from 'lucide-react';
import { SiteSettings, Supervisor } from '../types';
import { motion } from 'motion/react';

import { getAllPages } from '../utils/routeManager';
import { useLanguage } from '../context/LanguageContext';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
  settings: SiteSettings;
  incomingCount: number;
  pendingStudentsCount: number;
  currentUser: { email: string; name: string; role: string; permissions: Supervisor['permissions'] } | null;
  onLogout: () => void;
  onSaveSettings?: (settings: SiteSettings) => Promise<void> | void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  settings,
  incomingCount,
  pendingStudentsCount,
  currentUser,
  onLogout,
  onSaveSettings
}) => {
  const { lang, t } = useLanguage();
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [tempPortalTitle, setTempPortalTitle] = useState(settings.portalTitle || 'شعبة تكنولوجيا المعلومات');
  const [tempDeptName, setTempDeptName] = useState(settings.deptName || 'كلية الهدى الجامعة');
  const [tempLogoUrl, setTempLogoUrl] = useState(settings.logoUrl || '');

  useEffect(() => {
    if (isEditingHeader) {
      setTempPortalTitle(settings.portalTitle || 'شعبة تكنولوجيا المعلومات');
      setTempDeptName(settings.deptName || 'كلية الهدى الجامعة');
      setTempLogoUrl(settings.logoUrl || '');
    }
  }, [isEditingHeader, settings]);

  const allAvailablePages = getAllPages();

  const primaryNavItems = allAvailablePages
    .filter(p => p.category === 'primary')
    .filter(p => {
      const loc = settings?.pageCustomizations?.[p.id]?.displayLocation || 'all';
      if (loc === 'none' || loc === 'header' || loc === 'footer') return false;
      return true;
    })
    .filter(p => {
      if (p.permissionsKey) {
        if (!currentUser) {
          // Allow guest visitors to see the public Staff and Student Registration pages (they are read-only for guests)
          if (p.id === 'staff' || p.id === 'student-registration') return true;
          return false;
        }
        return currentUser.permissions[p.permissionsKey] !== false;
      }
      return true;
    })
    .map(p => {
      let badge = undefined;
      if (p.badgeKey === 'incomingCount') badge = incomingCount;
      if (p.badgeKey === 'pendingStudentsCount') badge = pendingStudentsCount;
      
      return {
        id: p.id,
        label: t(settings?.pageCustomizations?.[p.id]?.name || p.name),
        icon: p.icon,
        badge,
        badgeColor: p.badgeColor
      };
    });

  const documentNavItems = currentUser && currentUser.permissions.manageDocuments !== false
    ? allAvailablePages
        .filter(p => p.category === 'document')
        .filter(p => {
          const loc = settings?.pageCustomizations?.[p.id]?.displayLocation || 'all';
          if (loc === 'none' || loc === 'header' || loc === 'footer') return false;
          return true;
        })
        .map(p => {
          let badge = undefined;
          if (p.badgeKey === 'incomingCount') badge = incomingCount;
          
          return {
            id: p.id,
            label: t(settings?.pageCustomizations?.[p.id]?.name || p.name),
            icon: p.icon,
            badge,
            badgeColor: p.badgeColor
          };
        })
    : [];

  const accountNavItems = allAvailablePages
    .filter(p => p.category === 'account')
    .filter(p => {
      const loc = settings?.pageCustomizations?.[p.id]?.displayLocation || 'all';
      if (loc === 'none' || loc === 'header' || loc === 'footer') return false;
      return true;
    })
    .filter(p => {
      if (p.showOnlyWhenLoggedOut && currentUser) return false;
      if (p.permissionsKey) {
        if (!currentUser) return false;
        return currentUser.permissions[p.permissionsKey] !== false;
      }
      return true;
    })
    .map(p => ({
      id: p.id,
      label: t(settings?.pageCustomizations?.[p.id]?.name || p.name),
      icon: p.icon
    }));

  const handlePageClick = (pageId: string) => {
    onNavigate(pageId);
    onClose(); // close sidebar on mobile triggers
  };

  const renderNavItem = (item: { id: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number; badgeColor?: string }) => {
    const IconComponent = item.icon;
    const isActive = activePage === item.id;
    
    return (
      <button
        key={item.id}
        onClick={() => handlePageClick(item.id)}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group text-right ${
          isActive 
            ? 'bg-blue-600 font-bold shadow-md shadow-blue-500/20 text-white' 
            : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
        }`}
      >
        <div className="flex items-center gap-3">
          <IconComponent className={`w-4.5 h-4.5 shrink-0 transition-transform group-hover:scale-105 duration-200 ${
            isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
          }`} />
          <span className="text-xs sm:text-sm font-medium tracking-wide">{item.label}</span>
        </div>
        
        {item.badge !== undefined && item.badge > 0 && (
          <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold text-white ${
            item.badgeColor || 'bg-blue-500'
          }`}>
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Drawer Backplane Grid Overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 pointer-events-auto"
        />
      )}

      {/* Sidebar Navigation Pane Panel */}
      <aside 
        className={`fixed md:sticky top-0 h-screen w-72 bg-slate-900 text-slate-100 z-50 flex flex-col justify-between shadow-2xl transition-transform duration-300 md:translate-x-0 ${
          lang === 'ar' 
            ? `right-0 border-l border-slate-800 ${isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`
            : `left-0 border-r border-slate-800 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`
        }`}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        <div className="flex flex-col pt-5 flex-1 min-h-0 overflow-y-auto">
          {/* Al Huda Portal Branding */}
          <div className="px-5 pb-5 border-b border-slate-800">
            {isEditingHeader ? (
              <div className="space-y-3 bg-slate-950 p-3 rounded-2xl border border-amber-500/20 text-right">
                <span className="text-[10px] font-black text-amber-500 block">تعديل هوية البوابة والشعار ✏️</span>
                
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">العنوان الرئيسي:</span>
                  <input 
                    type="text"
                    value={tempPortalTitle}
                    onChange={(e) => setTempPortalTitle(e.target.value)}
                    className="w-full text-xs font-bold bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">العنوان الفرعي:</span>
                  <input 
                    type="text"
                    value={tempDeptName}
                    onChange={(e) => setTempDeptName(e.target.value)}
                    className="w-full text-xs font-medium bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold">رابط صورة الشعار / إيموجي:</span>
                  <div className="flex gap-1">
                    <input 
                      type="text"
                      value={tempLogoUrl}
                      onChange={(e) => setTempLogoUrl(e.target.value)}
                      placeholder="رابط مباشر أو إيموجي"
                      className="w-full text-xs bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans"
                    />
                    <label className="flex items-center justify-center p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg cursor-pointer shrink-0" title="تحميل صورة">
                      <Upload className="w-3.5 h-3.5 text-cyan-400" />
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (!file.type.startsWith('image/')) {
                              alert('يرجى ارفاق ملف صورة (PNG, JPG, JPEG)');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setTempLogoUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>

                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!onSaveSettings) return;
                      try {
                        await onSaveSettings({
                          ...settings,
                          portalTitle: tempPortalTitle,
                          deptName: tempDeptName,
                          logoUrl: tempLogoUrl
                        });
                        setIsEditingHeader(false);
                      } catch (err) {
                        console.error(err);
                        alert('حدث خطأ تكنولوجي أثناء حفظ الإعدادات.');
                      }
                    }}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black py-1.5 rounded-lg text-center cursor-pointer flex items-center justify-center gap-0.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>حفظ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingHeader(false)}
                    className="bg-slate-800 hover:bg-slate-750 text-slate-350 text-[10px] font-bold py-1.5 px-2 rounded-lg text-center cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 w-full relative group/brand">
                <div className="flex items-center gap-3">
                  {/* Logo Rendering */}
                  {settings.logoUrl ? (
                    settings.logoUrl.startsWith('data:image/') || settings.logoUrl.startsWith('http') || settings.logoUrl.startsWith('/') ? (
                      <motion.img 
                        src={settings.logoUrl} 
                        alt="Logo" 
                        referrerPolicy="no-referrer"
                        className={settings.hideLogoBackgrounds !== false ? "object-contain shrink-0" : "rounded-xl object-contain bg-white/5 border border-white/15 p-1 backdrop-blur-xs shadow-md shrink-0"} 
                        style={{ 
                          width: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px', 
                          height: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px',
                          mixBlendMode: settings.hideLogoBackgrounds !== false ? 'screen' : undefined
                        }}
                        animate={settings.isBannerAnimated !== false ? {
                          y: [0, -3, 0]
                        } : undefined}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        whileHover={{ scale: 1.08 }}
                      />
                    ) : (
                      <motion.div 
                        className={`rounded-xl flex items-center justify-center text-white text-lg font-extrabold shadow-lg shrink-0 select-none ${settings.hideLogoBackgrounds !== false ? 'bg-transparent shadow-none border-none' : 'bg-gradient-to-tr from-blue-600 to-sky-500 shadow-blue-500/20 border border-blue-400'}`}
                        style={{ 
                          width: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px', 
                          height: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px',
                          fontSize: settings.sidebarLogoSize ? `${settings.sidebarLogoSize * 0.45}px` : '18px'
                        }}
                        animate={settings.isBannerAnimated !== false ? {
                          y: [0, -3, 0]
                        } : undefined}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        whileHover={{ scale: 1.08 }}
                      >
                        {settings.logoUrl}
                      </motion.div>
                    )
                  ) : (
                    <motion.div 
                      className={`rounded-xl flex items-center justify-center text-white shrink-0 ${settings.hideLogoBackgrounds !== false ? 'bg-transparent shadow-none border-none' : 'bg-gradient-to-tr from-blue-600 to-sky-500 shadow-lg shadow-blue-500/20 border border-blue-400'}`}
                      style={{ 
                        width: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px', 
                        height: settings.sidebarLogoSize ? `${settings.sidebarLogoSize}px` : '40px'
                      }}
                      animate={settings.isBannerAnimated !== false ? {
                        y: [0, -3, 0]
                      } : undefined}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      whileHover={{ scale: 1.08 }}
                    >
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="M12 8v8" />
                        <path d="M9 11h6" />
                      </svg>
                    </motion.div>
                  )}
                  
                  <div className="flex flex-col text-right">
                    <span className="font-extrabold text-[13px] sm:text-[14px] leading-tight text-white font-sans">
                      {settings.portalTitle || "شعبة تكنولوجيا المعلومات"}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5">
                      {settings.deptName || "كلية الهدى الجامعة"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {currentUser && currentUser.permissions?.manageSettings !== false && (
                    <button 
                      onClick={() => setIsEditingHeader(true)}
                      className="p-1.5 bg-slate-850 hover:bg-slate-750 text-cyan-400 hover:text-cyan-300 rounded-lg text-xs transition-transform hover:scale-105 cursor-pointer flex items-center justify-center border border-slate-800"
                      title="تعديل الشعار والنصوص ✏️"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  
                  <button 
                    onClick={onClose}
                    className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    aria-label="Close Sidebar Pane"
                  >
                    <span className="text-sm">✕</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Current Academic State info card */}
          <div className="mx-4 my-5 p-4 rounded-2xl bg-slate-800/30 border border-slate-800/50 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{t("بوابة الإدارة الإلكترونية")}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            </div>
            <div className={`text-xs font-semibold text-slate-200 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              {t("العام الدراسي:")} <span className="font-mono text-blue-400">{settings.academicYear}</span>
            </div>
            {settings.isActiveRegistration ? (
              <div className="text-[11px] font-bold text-blue-300 flex items-center gap-1.5 bg-blue-950/20 px-2 py-1 rounded border border-blue-900/30 w-fit">
                <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>{t("التسجيل الإلكتروني مفعل")}</span>
              </div>
            ) : (
              <div className="text-[11px] font-bold text-rose-300 flex items-center gap-1.5 bg-rose-950/20 px-2 py-1 rounded border border-rose-900/30 w-fit">
                <span>{t("التسجيل الإلكتروني مغلق")}</span>
              </div>
            )}
          </div>

          {/* Nav Items Sections */}
          <nav className="flex-1 space-y-5">
            {/* Main Menu Section */}
            <div>
              <span className={`px-7 text-[10px] font-bold text-slate-500 tracking-wider block mb-2 uppercase ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{t("القائمة الرئيسية")}</span>
              <div className="px-4 space-y-1">
                {primaryNavItems.map((item) => renderNavItem(item))}
              </div>
            </div>

            {/* Documents Section */}
            <div>
              <span className={`px-7 text-[10px] font-bold text-slate-500 tracking-wider block mb-2 uppercase ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{t("المستندات")}</span>
              <div className="px-4 space-y-1">
                {documentNavItems.map((item) => renderNavItem(item))}
              </div>
            </div>

            {/* Account Section */}
            <div>
              <span className={`px-7 text-[10px] font-bold text-slate-500 tracking-wider block mb-2 uppercase ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{t("الحساب")}</span>
              <div className="px-4 space-y-1">
                {accountNavItems.map((item) => renderNavItem(item))}
              </div>
            </div>
          </nav>
        </div>

        {/* Footer info: User metadata and sign out */}
        <div className="p-4 border-t border-slate-800 whitespace-nowrap overflow-hidden bg-slate-950/30">
          {currentUser ? (
            <div className="space-y-3">
              <div className={`flex items-center gap-3 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <div className="w-9 h-9 rounded-lg bg-indigo-950/70 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <Shield className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col truncate">
                  <span className={`text-xs font-bold text-slate-100 truncate ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{currentUser.name}</span>
                  <span className={`text-[10px] text-slate-400 truncate ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                    {currentUser.role === 'primary_admin' ? t('الادمن الرئيسي (المالك)') : currentUser.role === 'supervisor' ? t('مشرف معتمد') : t('مساعد إداري')}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  onLogout();
                  onNavigate('login');
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold bg-slate-800 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-900/40 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t("تسجيل الخروج الرسمي")}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className={`flex items-center gap-2.5 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-bold font-sans">
                  G
                </div>
                <div className="flex flex-col truncate">
                  <span className={`text-[11px] font-bold text-slate-300 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{t("زائر أكاديمي غير موثق")}</span>
                  <span className={`text-[9px] text-slate-500 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{t("صلاحيات تصفح محدودة")}</span>
                </div>
              </div>
              
              <button 
                onClick={() => onNavigate('login')}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white border border-blue-500/40 transition-all cursor-pointer"
              >
                <LogIn className="w-4.5 h-4.5" />
                <span>{t("تسجيل دخول الموظفين")}</span>
              </button>
            </div>
          )}
          
          <p className="text-[9px] text-slate-500 mt-4 text-center font-mono">
            {t("نظام الهدى الأكاديمي الشامل v1.4")}
          </p>
        </div>
      </aside>
    </>
  );
};
