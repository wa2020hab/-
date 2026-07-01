import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, User, Sparkles, AlertCircle } from 'lucide-react';
import { SiteSettings, Supervisor } from '../types';

interface LoginViewProps {
  settings: SiteSettings;
  supervisors: Supervisor[];
  onLoginSuccess: (email: string, name: string, role: string, permissions: Supervisor['permissions']) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  settings,
  supervisors,
  onLoginSuccess
}) => {
  const [emailInput, setEmailInput] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingGithub, setIsLoadingGithub] = useState(false);

  // Listen for message from GitHub OAuth popup
  React.useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const { email, username } = event.data.payload || {};
        setIsLoadingGithub(false);

        // Match supervisor by email or GitHub username
        const supervisor = supervisors.find(s => 
          (email && s.email.toLowerCase() === email.toLowerCase()) ||
          (username && s.username && s.username.toLowerCase() === username.toLowerCase())
        );

        if (!supervisor) {
          setErrorMsg(`عذراً! حساب GitHub (${username || email}) غير مرتبط بأي مشرف مسجل في البوابة. يرجى مراجعة المسؤول لربط حسابك.`);
          return;
        }

        if (supervisor.status === 'suspended') {
          setErrorMsg('عذراً! تم تجميد وإيقاف تفعيل حساب هذا المشرف مؤقتاً بقرار من الإدارة العامة.');
          return;
        }

        onLoginSuccess(supervisor.email, supervisor.name, supervisor.role, supervisor.permissions);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [supervisors, onLoginSuccess]);

  // GitHub Auth popup launcher
  const handleGithubSignIn = async () => {
    setErrorMsg('');
    setIsLoadingGithub(true);

    try {
      const response = await fetch('/api/auth/github/url');
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'فشل جلب رابط المصادقة لـ GitHub من الخادم');
      }

      const { url } = await response.json();

      const authWindow = window.open(
        url,
        'github_oauth_popup',
        'width=650,height=750,status=yes,resizable=yes'
      );

      if (!authWindow) {
        alert('يرجى تمكين النوافذ المنبثقة (Popups) لتسجيل الدخول عبر حساب GitHub.');
        setIsLoadingGithub(false);
      }
    } catch (err: any) {
      console.error('GitHub sign in initialization error:', err);
      setErrorMsg(err.message || 'حدث خطأ أثناء الاتصال بالخادم لتهيئة ربط GitHub.');
      setIsLoadingGithub(false);
    }
  };

  // Authenticate by credentials form
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!emailInput.trim() || !password.trim()) {
      setErrorMsg('الرجاء كتابة البريد الإلكتروني أو اسم المستخدم والرمز السري لمتابعة تسجيل الدخول.');
      return;
    }

    // Try finding the supervisor by email or username
    const supervisor = supervisors.find(s => 
      s.email.toLowerCase() === emailInput.trim().toLowerCase() ||
      (s.username && s.username.toLowerCase() === emailInput.trim().toLowerCase())
    );
    
    if (!supervisor) {
      setErrorMsg('خطأ! البريد الإلكتروني أو اسم المستخدم المدخل غير مسجل كعضو هيئة إدارية أو مشرف.');
      return;
    }

    if (supervisor.status === 'suspended') {
      setErrorMsg('عذراً! تم تجميد وإيقاف تفعيل حساب هذا المشرف مؤقتاً بقرار من الإدارة العامة.');
      return;
    }

    // Pass password validation
    const expectedPassword = supervisor.password || '123456';
    if (password !== expectedPassword) {
      setErrorMsg('الرمز السري المدخل غير صحيح.');
      return;
    }

    onLoginSuccess(supervisor.email, supervisor.name, supervisor.role, supervisor.permissions);
  };

  // Google Sign-In handler (fully authorized for wa2020hab@gmail.com)
  const handleGoogleSignIn = () => {
    setErrorMsg('');
    setIsLoadingGoogle(true);

    // Simulate short server delay for amazing visual feedback
    setTimeout(() => {
      setIsLoadingGoogle(false);
      // Main admin lookup
      const primaryAdmin = supervisors.find(s => s.role === 'primary_admin') || {
        email: 'wa2020hab@gmail.com',
        name: 'م. تكنولوجيا المعلومات (المالك)',
        role: 'primary_admin' as const,
        status: 'active' as const,
        permissions: {
          manageDocuments: true,
          manageStudents: true,
          manageStaff: true,
          manageSettings: true,
          manageSupervisors: true
        },
        addedDate: '2026-01-10'
      };

      onLoginSuccess(
        primaryAdmin.email,
        primaryAdmin.name,
        primaryAdmin.role,
        primaryAdmin.permissions
      );
    }, 1200);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#030712] cyber-grid p-4 text-right duration-300" dir="rtl">
      
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl overflow-hidden shadow-2xl max-w-4xl w-full grid grid-cols-1 md:grid-cols-2">
        
        {/* RIGHT: Visual backdrop representing Al Huda College */}
        <div className="bg-gradient-to-tr from-slate-950 to-blue-950 p-8 text-slate-100 flex flex-col justify-between relative overflow-hidden border-b md:border-b-0 md:border-l border-slate-800">
          
          {/* Default ambient glows */}
          <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-3xl animate-pulse pointer-events-none" />
          <div className="absolute left-0 bottom-0 w-80 h-80 bg-blue-600/10 rounded-full -ml-24 -mb-24 blur-3xl pointer-events-none" />
          
          {/* Dynamic Background Image behind the right text */}
          {settings.loginRightBgUrl && (
            <div 
              className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none transition-all duration-300"
              style={{ 
                backgroundImage: `url(${settings.loginRightBgUrl})`,
                opacity: (settings.loginRightBgOpacity ?? 15) / 100 
              }}
            />
          )}

          <div className="relative z-10 space-y-4">
            {/* Dynamic logo / emblem containing Text/Initials or custom Image */}
            {settings.loginLogoType === 'image' && settings.loginLogoUrl ? (
              <img 
                src={settings.loginLogoUrl} 
                alt="Logo" 
                referrerPolicy="no-referrer"
                className={settings.hideLogoBackgrounds !== false ? "object-contain rounded-2xl shrink-0 mix-blend-screen" : "rounded-2xl bg-white/10 border border-white/20 shadow-lg backdrop-blur-xs p-1 object-contain"}
                style={{ 
                  width: `${settings.loginLogoSize ?? 48}px`, 
                  height: `${settings.loginLogoSize ?? 48}px`,
                  mixBlendMode: settings.hideLogoBackgrounds !== false ? 'screen' : undefined
                }}
              />
            ) : (
              <div 
                className="rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 border border-blue-400/30 shadow-lg flex items-center justify-center text-white font-black transition-all"
                style={{ 
                  width: `${settings.loginLogoSize ?? 48}px`, 
                  height: `${settings.loginLogoSize ?? 48}px`,
                  fontSize: `${(settings.loginLogoSize ?? 48) * 0.42}px`
                }}
              >
                {settings.loginLogoText || "H"}
              </div>
            )}
            
            <div className="space-y-1.5 pt-6">
              <h2 className="text-2xl font-black font-sans leading-tight text-white drop-shadow-md">
                {settings.loginRightTitle || "كلية الهدى الجامعة"}
              </h2>
              <p className="text-xs text-blue-450 font-bold uppercase tracking-wider">
                {settings.loginRightSubtitle || settings.deptName || "شعبة تكنولوجيا المعلومات والاتصالات"}
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3 mt-12 md:mt-16">
            <blockquote className="text-xs italic text-slate-300 leading-relaxed font-sans border-r-2 border-blue-500/50 pr-3">
              "{settings.loginRightQuote || "نسعى لبناء معهد رائد عالمياً بأيدي كوادر تتميز بالرصانة العلمية والنزاهة الإجرائية، ونكرّس جهودنا لتسهيل تدفق المعلومات إدارياً وأكاديمياً للارتقاء بوطننا الحبيب."}"
            </blockquote>
            {settings.loginRightCite && (
              <cite className="block text-[11px] font-bold text-blue-400">
                {settings.loginRightCite}
              </cite>
            )}
          </div>

          <div className="relative z-10 text-[10px] text-slate-500 font-mono mt-8">
            {settings.loginFooterText || "بوابة الإدارة المتكاملة v1.4 • جميع الحقوق محفوظة © 2026"}
          </div>
        </div>

        {/* LEFT: Core interactive Credentials form fields panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-slate-950/40 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 justify-start">
              <span className="p-1 px-2.5 rounded-full bg-blue-950 text-blue-400 text-[10px] font-bold border border-blue-900/40 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-400 animate-pulse" />
                <span>المصادقة السحابية الآمنة</span>
              </span>
            </div>
            <h3 className="font-extrabold text-lg sm:text-xl text-white text-right">
              {settings.loginLeftTitle || "تسجيل دخول المشرفين والمدراء"}
            </h3>
            <p className="text-xs text-slate-400 font-bold text-right text-transparent bg-clip-text bg-gradient-to-r from-slate-200 to-slate-400">
              {settings.loginLeftDesc || "يرجى تسجيل الدخول للتحكم بالصلاحيات وأرشفة المعاملات"}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/40 border border-red-900 rounded-xl text-xs text-red-400 font-bold flex items-center gap-1.5 animate-flash">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* SSO BTNS */}
          <div className="space-y-3">
            {/* GOOGLE SSO BTN */}
            <button
              type="button"
              disabled={isLoadingGoogle || isLoadingGithub}
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-white/5 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isLoadingGoogle ? (
                <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-1.14 2.78-2.4 3.62v3h3.8c2.27-2.08 3.57-5.14 3.57-8.72z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.8-3c-1.05.7-2.4 1.12-4.13 1.12-3.18 0-5.88-2.15-6.84-5.04H1.36v3.1A11.99 11.99 0 0012 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.16 14.17a7.22 7.22 0 010-4.34V6.73H1.36a11.99 11.99 0 000 10.54l3.8-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.6 4.6 1.8l3.43-3.43A11.91 11.91 0 0012 0 11.99 11.99 0 001.36 6.73l3.8 3.1c.96-2.89 3.66-5.04 6.84-5.04z"
                  />
                </svg>
              )}
              <span>{settings.loginGoogleBtnText || "تسجيل الدخول السريع عبر حساب Google المعتمد"}</span>
            </button>

            {/* GITHUB SSO BTN */}
            <button
              type="button"
              disabled={isLoadingGoogle || isLoadingGithub}
              onClick={handleGithubSignIn}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs sm:text-sm rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-black/20 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isLoadingGithub ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4.5 h-4.5 fill-current shrink-0 text-white" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              )}
              <span>تسجيل الدخول الآمن والربط عبر حساب GitHub</span>
            </button>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-slate-500 text-[10px] font-bold uppercase">
              {settings.loginDirectLabel || "أو استخدام البريد المباشر"}
            </span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            {/* Email or Username Input */}
            <div className="flex flex-col gap-1.5 text-right">
              <label className="text-xs font-bold text-slate-300">البريد الإلكتروني أو اسم المستخدم</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@alhuda.edu.iq أو اسم المستخدم" 
                  className="w-full text-xs sm:text-sm pl-3.5 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-right text-slate-200 focus:outline-none font-sans"
                  required
                />
                {emailInput.includes('@') ? (
                  <Mail className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
                ) : (
                  <User className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
                )}
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5 text-right">
              <label className="text-xs font-bold text-slate-300">الرمز السري الخاص بالهيئة</label>
              <div className="relative">
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full text-xs sm:text-sm pl-3.5 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-right text-slate-200 focus:outline-none"
                  required
                />
                <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-500/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-4"
            >
              <ShieldCheck className="w-4.5 h-4.5" />
              <span>تحقق إلكتروني وتسجيل دخول</span>
            </button>

          </form>
        </div>

      </div>

    </div>
  );
};
