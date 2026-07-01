import React from 'react';
import { 
  Globe, 
  Wifi, 
  Wrench, 
  Server, 
  LayoutGrid,
  ChevronLeft,
  Flame,
  Network,
  Monitor,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

interface DivisionUnitsViewProps {
  isVisitor?: boolean;
  settings?: any;
}

export const DivisionUnitsView: React.FC<DivisionUnitsViewProps> = ({ settings }) => {
  // Define our 4 units with specific premium styles and corresponding gorgeous icons
  const units = [
    {
      id: 'unit-1',
      name: 'وحدة الموقع الالكتروني',
      icon: Globe,
      color: 'from-blue-500/10 to-indigo-500/10',
      borderColor: 'hover:border-blue-500/45',
      iconBg: 'bg-blue-500/12 text-blue-400',
      badgeColor: 'bg-blue-500/10 text-blue-300 border-blue-500/15',
      indexLabel: 'Unit 01'
    },
    {
      id: 'unit-2',
      name: 'وحدة الانترنت والحوكمة',
      icon: Network,
      color: 'from-emerald-500/10 to-teal-500/10',
      borderColor: 'hover:border-emerald-500/45',
      iconBg: 'bg-emerald-500/12 text-emerald-400',
      badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/15',
      indexLabel: 'Unit 02'
    },
    {
      id: 'unit-3',
      name: 'وحدة صيانة الحاسبات',
      icon: Wrench,
      color: 'from-amber-500/10 to-orange-500/10',
      borderColor: 'hover:border-amber-500/45',
      iconBg: 'bg-amber-500/12 text-amber-400',
      badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/15',
      indexLabel: 'Unit 03'
    },
    {
      id: 'unit-4',
      name: 'وحدة الخادم الإلكتروني والمشاريع الريادية',
      icon: Database,
      color: 'from-purple-500/10 to-fuchsia-500/10',
      borderColor: 'hover:border-purple-500/45',
      iconBg: 'bg-purple-500/12 text-purple-400',
      badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/15',
      indexLabel: 'Unit 04'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="space-y-8 max-w-5xl mx-auto text-right font-sans text-slate-100" 
      dir="rtl"
    >
      
      {/* Dynamic Thematic Banner header block */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md relative overflow-hidden text-center space-y-3">
        {/* Glow ambient background visual effect */}
        <div className="absolute -top-10 left-1/4 w-72 h-32 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/45 border border-indigo-900/40 text-indigo-400 text-3xs font-extrabold uppercase tracking-wider font-sans mx-auto">
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>الوحدات والأقسام الإدارية والتقنية ⬤</span>
        </div>

        <h2 
          className="text-2xl sm:text-3xl font-black text-white leading-tight filter drop-shadow font-sans"
          style={{ color: settings?.pageCustomizations?.['division-units']?.titleColor || undefined }}
        >
          {settings?.pageCustomizations?.['division-units']?.title || 'وحدات الشعبة'}
        </h2>
        <p 
          className="text-xs sm:text-sm text-slate-400 font-bold max-w-2xl mx-auto leading-relaxed"
          style={{ color: settings?.pageCustomizations?.['division-units']?.descriptionColor || undefined }}
        >
          {settings?.pageCustomizations?.['division-units']?.description || 'التنظيم الهيكلي المعتمد للوحدات المخصصة التابعة لشعبة تكنولوجيا المعلومات والاتصالات لتوزيع الأدوار والمسؤوليات'}
        </p>
      </div>

      {/* Grid of the 4 units - beautiful visual cards without descriptions, exactly as requested */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6">
        {units.map((unit, i) => {
          const UnitIcon = unit.icon;
          return (
            <motion.div
              key={unit.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className={`p-6 bg-slate-950/55 hover:bg-slate-950/95 border border-slate-850 ${unit.borderColor} rounded-3xl transition-all duration-300 flex items-center gap-5 group relative overflow-hidden`}
            >
              {/* Top gradient blur reflection on hover */}
              <div className={`absolute inset-0 bg-gradient-to-tr ${unit.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`} />

              {/* Decorative side accent reflecting unit level */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-slate-700 to-transparent group-hover:via-indigo-500/50 transition-colors" />

              {/* Icon Holder Frame (Light Up & Rotating/Pulsing glow subtly in background) */}
              <div className={`w-14 h-14 rounded-2xl ${unit.iconBg} border border-slate-700/20 shadow-md flex items-center justify-center shrink-0`}>
                <UnitIcon className="w-7 h-7 stroke-[1.6] transition-transform duration-300 group-hover:scale-110" />
              </div>

              {/* Content text */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[9px] font-black tracking-widest uppercase font-mono px-2 py-0.5 rounded-md border ${unit.badgeColor}`}>
                    {unit.indexLabel}
                  </span>
                  
                  {/* Subtle directional interactive anchor indicating a module */}
                  <ChevronLeft className="w-4 h-4 text-slate-600 group-hover:text-white transition-all transform group-hover:-translate-x-1" />
                </div>
                
                <h3 className="text-base sm:text-lg font-black text-white group-hover:text-indigo-350 transition-colors tracking-tight truncate leading-snug">
                  {unit.name}
                </h3>
              </div>

            </motion.div>
          );
        })}
      </div>

      {/* Bottom informational foot banner */}
      <div className="p-5 rounded-2xl bg-slate-950/30 border border-slate-850 text-center text-slate-450 font-bold text-2xs sm:text-xs">
        تخضع هذه الوحدات إلى الصلاحيات العليا لعمادة الكلية ويتم الإشراف عليها والتنسيق اليومي مع مقرر الشعبة والعمادة لتوحيد جهود التحول الرقمي.
      </div>

    </motion.div>
  );
};
