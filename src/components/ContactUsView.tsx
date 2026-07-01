import React from 'react';
import { 
  Globe, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Youtube, 
  MessageSquare, 
  PhoneCall 
} from 'lucide-react';
import { SiteSettings } from '../types';

interface ContactUsViewProps {
  settings: SiteSettings;
}

export const ContactUsView: React.FC<ContactUsViewProps> = ({ settings }) => {
  const socialChannels = [
    {
      name: 'Website',
      url: settings.socialWebsite || 'https://huda-univ.edu.iq',
      icon: Globe,
      color: 'bg-gradient-to-br from-blue-600 to-indigo-600',
      textColor: 'text-blue-400',
      bgColor: 'bg-blue-950/25 border-blue-500/35 hover:bg-blue-950/45',
      desc: 'تصفح بواباتنا ومقرراتنا الإلكترونية وأقسام الجامعة الرسمية من خلال موقعنا الرئيس.'
    },
    {
      name: 'Facebook',
      url: settings.socialFacebook || 'https://facebook.com/hudauniversity',
      icon: Facebook,
      color: 'bg-gradient-to-br from-blue-700 to-blue-900',
      textColor: 'text-blue-400',
      bgColor: 'bg-blue-950/30 border-blue-500/25 hover:bg-blue-950/50',
      desc: 'تابع آخر الأخبار الرسمية للكلية، التبليغات العاجلة، وقرارات العمادة لحظة بلحظة.'
    },
    {
      name: 'Instagram',
      url: settings.socialInstagram || 'https://instagram.com/hudauniversity',
      icon: Instagram,
      color: 'bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500',
      textColor: 'text-pink-400',
      bgColor: 'bg-pink-950/20 border-pink-500/25 hover:bg-pink-950/35',
      desc: 'شاهد التغطيات المرئية الحصرية، ومعارض صور الفعاليات والمشاريع المتميزة لطلبتنا.'
    },
    {
      name: 'LinkedIn',
      url: settings.socialLinkedin || 'https://linkedin.com',
      icon: Linkedin,
      color: 'bg-gradient-to-br from-blue-700 to-sky-600',
      textColor: 'text-blue-300',
      bgColor: 'bg-blue-950/20 border-blue-600/20 hover:bg-blue-950/30',
      desc: 'تواصل مع الكفاءات التدريسية، وتابع الشراكات البحثية والتطوير المهني لأعضاء القسم.'
    },
    {
      name: 'WhatsApp',
      url: settings.socialWhatsapp || 'https://wa.me/964000000000',
      icon: MessageSquare,
      color: 'bg-gradient-to-br from-emerald-500 to-green-600',
      textColor: 'text-emerald-400',
      bgColor: 'bg-emerald-950/20 border-emerald-500/25 hover:bg-emerald-950/35',
      desc: 'استقبل الرد السريع والآلي على استفسارات التسجيل ومعدلات القبول بالقسم.'
    },
    {
      name: 'YouTube',
      url: settings.socialYoutube || 'https://youtube.com',
      icon: Youtube,
      color: 'bg-gradient-to-br from-red-600 to-rose-700',
      textColor: 'text-red-400',
      bgColor: 'bg-red-950/20 border-red-500/20 hover:bg-red-950/30',
      desc: 'شاهد المحاضرات المسجلة، الورش العلمية التقنية، وشروحات المشاريع والاعتماد الأكاديمي.'
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-right font-sans text-slate-100" dir="rtl">
      
      {/* Header */}
      <div className="text-center space-y-3 pb-6 border-b border-slate-800">
        <h2 
          className="text-2xl sm:text-3xl font-black text-white leading-tight flex items-center justify-center gap-2"
          style={{ color: settings?.pageCustomizations?.['contact-us']?.titleColor || undefined }}
        >
          <span>{settings?.pageCustomizations?.['contact-us']?.title || 'مواقع التواصل الاجتماعي'}</span>
        </h2>
        <p 
          className="text-xs sm:text-sm text-slate-400 font-bold max-w-2xl mx-auto"
          style={{ color: settings?.pageCustomizations?.['contact-us']?.descriptionColor || undefined }}
        >
          {settings?.pageCustomizations?.['contact-us']?.description || 'الصفحات والحسابات الرسمية القائمة والمعتمدة لكلية الهدى الجامعة'}
        </p>
      </div>

      {/* Main Social Channels Box (Full Width) */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 md:p-8 border border-slate-900 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-md">
        {/* Soft decorative glow background */}
        <div className="absolute top-0 right-1/4 w-[400px] h-[200px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[300px] h-[150px] bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 space-y-6">
          <h3 className="font-extrabold text-base sm:text-lg text-slate-100 flex items-center gap-2.5 pb-3.5 border-b border-slate-900">
            <PhoneCall className="w-5 h-5 text-blue-450 animate-pulse" />
            <span>مواقع التواصل الاجتماعي</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {socialChannels.map((channel, i) => {
              const Icon = channel.icon;
              return (
                <a 
                  key={i}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-3 group relative overflow-hidden backdrop-blur-xs hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/5 select-none ${channel.bgColor}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${channel.color}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <span className="font-black text-xs text-white group-hover:text-blue-400 transition-colors">
                        {channel.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono group-hover:text-blue-400 transition-colors">
                      زيارة الرابط ←
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-0.5 group-hover:text-slate-300 transition-colors">
                    {channel.desc}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
};
