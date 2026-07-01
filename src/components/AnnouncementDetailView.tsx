import React from 'react';
import { Announcement } from '../types';
import { 
  Calendar, 
  User, 
  ArrowRight, 
  Megaphone, 
  Share2, 
  Sparkles,
  Award,
  BookOpen,
  ArrowLeft,
  Flame,
  Globe,
  Facebook,
  Instagram
} from 'lucide-react';

interface AnnouncementDetailViewProps {
  announcement: Announcement;
  onBack: () => void;
  allAnnouncements: Announcement[];
  onSelectAnother: (ann: Announcement) => void;
}

export const AnnouncementDetailView: React.FC<AnnouncementDetailViewProps> = ({
  announcement,
  onBack,
  allAnnouncements,
  onSelectAnother
}) => {
  // Suggest other recent announcements (excluding the current one)
  const recentArticles = allAnnouncements
    .filter(a => a.id !== announcement.id)
    .slice(0, 3);

  return (
    <div className="space-y-8 text-right font-sans" dir="rtl">
      
      {/* Top Breadcrumb and Back Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-800 hover:border-slate-700 transition-all font-bold text-xs cursor-pointer select-none"
        >
          <ArrowRight className="w-4 h-4 text-blue-400" />
          <span>العودة لإعلانات وأخبار الكلية</span>
        </button>

        <div className="text-2xs text-slate-500 font-bold flex items-center gap-1">
          <span>البوابة الأكاديمية</span>
          <span>/</span>
          <span className="text-blue-400">الإعلانات والأخبار</span>
          <span>/</span>
          <span className="text-slate-400 max-w-[150px] truncate">{announcement.title}</span>
        </div>
      </div>

      {/* Main Announcement Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left/Main Column: Complete Article Info */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden backdrop-blur-md shadow-2xl">
            {/* Corner glowing dynamic color accent */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
            
            <div className="space-y-4 relative z-10">
              {/* Category Indicator and Date Label */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={`px-3.5 py-1 rounded-full text-xs font-black tracking-wide ${
                  announcement.category === 'students' ? 'bg-blue-950 text-blue-400 border border-blue-900/40' :
                  announcement.category === 'staff' ? 'bg-purple-950 text-purple-450 border border-purple-900/40' :
                  'bg-slate-950 text-slate-400 border border-slate-800'
                }`}>
                  {announcement.category === 'students' ? 'تبليغ للطلبة والدارسين' : announcement.category === 'staff' ? 'إعلان للهيئة التدريسية' : 'إعلان عام ومفتوح'}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  <span>تاريخ النشر: {announcement.date}</span>
                </div>
              </div>

              {/* Subject Title */}
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-snug tracking-tight">
                {announcement.title}
              </h1>

              {/* Publisher Badge Details */}
              <div className="flex flex-wrap items-center gap-3">

                {(announcement.facebookUrl || announcement.instagramUrl) && (
                  <div className="flex items-center gap-2">
                    {announcement.facebookUrl && (
                      <a 
                        href={announcement.facebookUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:text-blue-300 rounded-xl transition-all flex items-center gap-1.5 font-bold text-3xs cursor-pointer select-none"
                        title="رابط الخبر على فيسبوك"
                      >
                        <Facebook className="w-3 h-3 text-blue-400" />
                        <span>منشور فيسبوك</span>
                      </a>
                    )}
                    {announcement.instagramUrl && (
                      <a 
                        href={announcement.instagramUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 bg-pink-600/10 hover:bg-pink-600/20 border border-pink-500/30 text-pink-400 hover:text-pink-300 rounded-xl transition-all flex items-center gap-1.5 font-bold text-3xs cursor-pointer select-none"
                        title="رابط الخبر على انستغرام"
                      >
                        <Instagram className="w-3 h-3 text-pink-400" />
                        <span>منشور انستغرام</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Complete Image Cover */}
            {announcement.imageUrl ? (
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-xl max-h-[500px]">
                <img 
                  src={announcement.imageUrl} 
                  alt={announcement.title} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover max-h-[480px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
              </div>
            ) : (
              <div className="w-full h-64 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-850 flex flex-col items-center justify-center text-slate-600 gap-3 shadow-inner">
                <Megaphone className="w-12 h-12 text-slate-700 animate-pulse" />
                <span className="text-xs text-slate-500 font-bold">لم يتم تضمين وسائط تخدم هذا الإعلان</span>
              </div>
            )}

            {/* Core Announcement Text Content Paragraphs (Arabic typesetting optimized) */}
            <div className="text-slate-200 leading-relaxed font-sans text-sm sm:text-base border-t border-slate-850 pt-6 space-y-4 whitespace-pre-wrap selection:bg-blue-600 selection:text-white">
              {announcement.content}
            </div>

          </div>
        </div>

        {/* Right Column: Other Latest News & Publications */}
        <div className="space-y-6">

          {/* Recent Articles Recommendation Widget */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-4 backdrop-blur-md">
            <h3 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-2 pb-2 border-b border-slate-850 justify-between">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-450" />
                <span>إعلانات وأخبار أخرى مؤخراً</span>
              </span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                {recentArticles.length} متوفرة
              </span>
            </h3>

            {recentArticles.length === 0 ? (
              <p className="text-2xs text-slate-500 text-center py-4">لا تتوفر منشورات سابقة أخرى حالياً.</p>
            ) : (
              <div className="space-y-3">
                {recentArticles.map((art) => (
                  <div 
                    key={art.id}
                    onClick={() => onSelectAnother(art)}
                    className="p-3 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-blue-500/40 rounded-xl transition-all cursor-pointer flex gap-3 text-right group"
                  >
                    {art.imageUrl && (
                      <img 
                        src={art.imageUrl} 
                        alt="" 
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover bg-slate-900 border border-slate-800/80 shrink-0"
                      />
                    )}
                    <div className="space-y-1 flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1 leading-snug">
                        {art.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                        {art.content}
                      </p>
                      <div className="text-[9px] text-slate-500 font-mono flex items-center justify-between pt-1">
                        <span>{art.date}</span>
                        <span className="text-blue-400 group-hover:translate-x-[-2px] transition-transform inline-block">تفصيل ◀</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
