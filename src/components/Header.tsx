import React, { useState } from 'react';
import { 
  Bell, 
  Search, 
  HelpCircle, 
  User, 
  Globe, 
  Clock, 
  ChevronDown, 
  Menu, 
  Check, 
  Trash2, 
  Calendar,
  Key,
  Lock
} from 'lucide-react';
import { SiteSettings, SystemNotification, Supervisor } from '../types';
import { saveDocument } from '../firebase';
import { getAllPages } from '../utils/routeManager';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  settings: SiteSettings;
  notifications: SystemNotification[];
  onMarkRead: (id: string) => void;
  onClearNotifications: () => void;
  onNavigate: (page: string) => void;
  onToggleSidebar: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentUser: { email: string; name: string; role: string; permissions: Supervisor['permissions'] } | null;
  supervisors: Supervisor[];
  onLogout: () => void;
  activePage?: string;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  notifications,
  onMarkRead,
  onClearNotifications,
  onNavigate,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  currentUser,
  supervisors,
  onLogout,
  activePage
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // Password change states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    
    if (!currentUser) return;

    if (!currentPass.trim()) {
      setModalError('الرجاء كتابة الرمز السري الحالي أولاً.');
      return;
    }
    if (!newPass.trim()) {
      setModalError('الرجاء كتابة الرمز السري الجديد.');
      return;
    }
    if (!confirmNewPass.trim()) {
      setModalError('الرجاء تأكيد الرمز السري الجديد.');
      return;
    }
    
    const supervisor = supervisors.find(s => s.email.toLowerCase() === currentUser.email.toLowerCase());
    if (!supervisor) {
      setModalError('لم يتم العثور على حساب المشرف في النظام.');
      return;
    }
    
    const expectedPassword = supervisor.password || '123456';
    if (currentPass !== expectedPassword) {
      setModalError('الرمز السري الحالي غير صحيح.');
      return;
    }
    
    if (newPass.length < 5) {
      setModalError('يجب أن تكون كلمة المرور الجديدة مكونة من 5 أحرف أو أرقام على الأقل.');
      return;
    }
    
    if (newPass !== confirmNewPass) {
      setModalError('الرمز السري الجديد غير متطابق مع تأكيده.');
      return;
    }
    
    try {
      await saveDocument('supervisors', supervisor.id, {
        ...supervisor,
        password: newPass
      });
      setModalSuccess('تم تحديث كلمة المرور للرمز السري بنجاح!');
      setCurrentPass('');
      setNewPass('');
      setConfirmNewPass('');
      setTimeout(() => {
        setShowPasswordModal(false);
        setModalSuccess('');
      }, 1500);
    } catch (err) {
      setModalError('حدث خطأ تكنولوجي أثناء حفظ كلمة المرور الجديدة.');
    }
  };
  
  // Realtime clock synchronized with Iraq Timezone (Asia/Baghdad)
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const arabicDate = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-US', {
    timeZone: 'Asia/Baghdad',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(currentTime);

  const iraqTime = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-US', {
    timeZone: 'Asia/Baghdad',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(currentTime);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className={`sticky top-0 ${showPasswordModal ? 'z-[9999]' : 'z-40'} bg-slate-950/80 border-b border-slate-800 shadow-lg backdrop-blur-md text-slate-100`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Right side: Toggle (Brand was removed per user request using Red Circle) */}
        <div className="flex items-center gap-3">
          <button 
            id="toggle-sidebar-btn"
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
            aria-label="Toggle Navigation Hamburger"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Top Header Navigation Links (Removed per user request to hide redundant header tabs) */}
        <div className="hidden lg:block w-4" />

        {/* Center: Search Bar */}
        <div className="hidden md:flex items-center max-w-xs xl:max-w-md w-full mx-6 relative">
          <div className="relative w-full">
            <input 
              id="global-search-header-input"
              type="text" 
              placeholder={t("ابحث عن كتب رسمية، طلبة، تدريسيين...")}
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (e.target.value) {
                  onNavigate('search');
                }
              }}
              className={`w-full text-xs sm:text-sm pl-4 pr-10 py-2 rounded-xl bg-slate-900/90 border border-slate-800 focus:outline-hidden focus:border-blue-500 focus:bg-slate-950 focus:ring-1 focus:ring-blue-500/30 transition-all text-slate-100 ${lang === 'ar' ? 'text-right' : 'text-left'} font-sans`}
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
            />
            <Search className={`w-4 h-4 text-slate-500 absolute ${lang === 'ar' ? 'left-3' : 'right-3'} top-2.5`} />
          </div>
        </div>

        {/* Left side: Toolbars (Notifications, Calendar state, User details) */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Universal Language Switcher Button (EN / AR Toggle) */}
          <button
            id="language-switcher-btn"
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-blue-400 hover:text-blue-300 hover:bg-slate-900 bg-slate-950 border border-slate-800 shadow-sm transition-all font-sans font-extrabold text-xs shrink-0 cursor-pointer h-9 mr-1"
          >
            <Globe className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="font-sans tracking-wide">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          {/* Quick Date display */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-900/50 border border-slate-800/85 px-3 py-1.5 rounded-lg text-xs text-slate-300 font-medium font-sans" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <Calendar className="w-3.5 h-3.5 text-blue-400 animate-pulse animate-duration-3000" />
            <span>{arabicDate}</span>
          </div>

          {/* Quick Time display */}
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-900/50 border border-slate-800/85 px-3 py-1.5 rounded-lg text-xs text-slate-300 font-sans" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono">{iraqTime}</span>
            <span className="text-[10px] text-cyan-500 font-bold font-sans">{t("توقيت بغداد")}</span>
          </div>

          {/* Notifications Dropdown Container (Only for Admin when logged in) */}
          {currentUser && (
            <div className="relative">
              <button 
                id="notifications-dropdown-btn"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
                className="p-2.5 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-900 bg-slate-950 border border-slate-800 transition-all cursor-pointer relative"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white font-mono text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute left-0 mt-2.5 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 text-right overflow-hidden slide-in animate-fade-in" dir="rtl">
                  <div className="p-4 border-b border-slate-850 bg-slate-950 flex items-center justify-between animate-fade-in">
                    <h3 className="font-bold text-sm text-white">مركز العمليات البرمجية والإشعارات</h3>
                    {notifications.length > 0 && (
                      <button 
                        onClick={onClearNotifications} 
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>مسح الكل</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/40">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-sm">
                        لا توجد تنبيهات نشطة حالياً.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id} 
                          className={`p-4 hover:bg-slate-850/50 transition-colors flex gap-3 ${!notif.isRead ? 'bg-blue-950/20' : ''}`}
                        >
                          <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                            notif.type === 'warning' ? 'bg-amber-500' :
                            notif.type === 'success' ? 'bg-cyan-500 animate-pulse' : 'bg-blue-500'
                          }`} />
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                               <h4 className="font-bold text-xs text-slate-200">{notif.title}</h4>
                              <span className="text-[10px] text-slate-500 font-mono">منذ دقائق</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                            
                            {!notif.isRead && (
                              <button 
                                onClick={() => {
                                  onMarkRead(notif.id);
                                  setShowNotifications(false);
                                }}
                                className="mt-2 text-[11px] text-blue-400 hover:text-blue-300 font-bold flex items-center gap-0.5 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>تأكيد المراجعة</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User profile dropdown */}
          <div className="relative">
            <button 
              id="user-profile-menu-btn"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-800 hover:bg-slate-900 transition-all cursor-pointer ${lang === 'ar' ? 'text-right' : 'text-left'} bg-slate-950`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-900/30 flex items-center justify-center text-blue-400">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden md:flex flex-col select-none">
                <span className="font-bold text-xs text-slate-200">
                  {currentUser ? currentUser.name : t('جلسة زائر')}
                </span>
                <span className="text-[10px] text-slate-500">
                  {currentUser ? (
                    currentUser.role === 'primary_admin' ? t('المالك الرئيسي') :
                    currentUser.role === 'supervisor' ? t('مشرف نظام') : t('مساعد بريد')
                  ) : t('غير مسجل')}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className={`absolute ${lang === 'ar' ? 'left-0' : 'right-0'} mt-2.5 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 ${lang === 'ar' ? 'text-right' : 'text-left'} overflow-hidden`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                <div className="p-3 border-b border-slate-800 bg-slate-950">
                  <span className="block font-bold text-xs text-slate-200">
                    {currentUser ? currentUser.name : (settings.portalTitle || t("بوابة الهدى الإلكترونية"))}
                  </span>
                  <span className="block text-[10px] text-slate-500 font-mono">
                    {currentUser ? currentUser.email : t('عمادة كلية الهدى')}
                  </span>
                </div>
                <div className="p-1">
                  {currentUser && currentUser.permissions?.manageSettings !== false && (
                    <button 
                      onClick={() => {
                        onNavigate('settings');
                        setShowUserMenu(false);
                      }} 
                      className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'} px-4 py-2 text-xs rounded-lg hover:bg-slate-850 transition-colors text-slate-300 font-medium cursor-pointer`}
                    >
                      {t("إعدادات الكلية")}
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      onNavigate('vision');
                      setShowUserMenu(false);
                    }}
                    className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'} px-4 py-2 text-xs rounded-lg hover:bg-slate-850 transition-colors text-slate-300 font-medium cursor-pointer`}
                  >
                    {t("رؤية ورسالة الكلية")}
                  </button>
                  {currentUser && (
                    <button 
                      onClick={() => {
                        setShowPasswordModal(true);
                        setShowUserMenu(false);
                      }} 
                      className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'} px-4 py-2 text-xs rounded-lg hover:bg-slate-850 transition-colors text-blue-400 font-medium flex items-center justify-between cursor-pointer`}
                    >
                      <span>{t("تغيير الرمز السري")}</span>
                      <Key className="w-3.5 h-3.5 text-blue-400" />
                    </button>
                  )}
                  <div className="border-t border-slate-800 my-1"></div>
                  <button 
                    onClick={() => {
                      onLogout();
                      setShowUserMenu(false);
                    }}
                    className={`w-full ${lang === 'ar' ? 'text-right' : 'text-left'} px-4 py-2 text-xs rounded-lg hover:bg-rose-950/50 text-rose-400 font-bold transition-colors cursor-pointer`}
                  >
                    {t("تسجيل الخروج")}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div className={`bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl p-6 shadow-2xl max-w-sm w-full relative max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
            <h3 className="text-base font-black text-white flex items-center gap-2 mb-2 pb-2 border-b border-slate-800">
              <Key className="w-5 h-5 text-blue-500" />
              <span>{t("تعديل وتغيير الرمز السري الخاص بك")}</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-4 font-sans leading-relaxed">
              {t("لحماية صلاحياتك الأكاديمية وحسابك الإداري، يرجى تعيين رمز سري جديد وقوي هنا ومحفوظ جيداً.")}
            </p>

            {modalError && (
              <div className={`p-3 mb-4 bg-red-955/50 border border-red-900/40 rounded-xl text-xs text-red-400 font-bold ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                {modalError}
              </div>
            )}

            {modalSuccess && (
              <div className={`p-3 mb-4 bg-emerald-955/50 border border-emerald-900/40 rounded-xl text-xs text-emerald-400 font-bold ${lang === 'ar' ? 'text-right' : 'text-left'} z-10`}>
                {modalSuccess}
              </div>
            )}

            <form onSubmit={handlePasswordChangeSubmit} noValidate className={`space-y-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">{t("الرمز السري الحالي")}</label>
                <input 
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-hidden ${lang === 'ar' ? 'text-right' : 'text-left'} text-slate-200`}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">{t("الرمز السري الجديد")}</label>
                <input 
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-hidden ${lang === 'ar' ? 'text-right' : 'text-left'} text-slate-200`}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400">{t("تأكيد الرمز السري الجديد")}</label>
                <input 
                  type="password"
                  value={confirmNewPass}
                  onChange={(e) => setConfirmNewPass(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-hidden ${lang === 'ar' ? 'text-right' : 'text-left'} text-slate-200`}
                  required
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setCurrentPass('');
                    setNewPass('');
                    setConfirmNewPass('');
                    setModalError('');
                    setModalSuccess('');
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-950 border border-slate-800 hover:bg-slate-850 rounded-xl transition-all cursor-pointer font-sans"
                >
                  {t("إلغاء الأمر")}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg hover:shadow-blue-500/15 transition-all cursor-pointer font-sans"
                >
                  {t("تأكيد وتغيير الرمز")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
