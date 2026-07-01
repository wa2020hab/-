import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Target, 
  Eye, 
  ShieldCheck, 
  Award, 
  GraduationCap,
  Edit3,
  Check,
  X,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  Lock
} from 'lucide-react';
import { SiteSettings } from '../types';
import { motion } from 'motion/react';

interface VisionViewProps {
  settings: SiteSettings;
  onSaveSettings?: (settings: SiteSettings) => Promise<void> | void;
  isVisitor?: boolean;
}

interface ObjectivePoint {
  id: string;
  title: string;
  desc: string;
}

export const VisionView: React.FC<VisionViewProps> = ({ 
  settings, 
  onSaveSettings, 
  isVisitor = false 
}) => {
  // Mode toggle
  const [isEditing, setIsEditing] = useState(false);

  // Fallback defaults if site settings is empty/not seeded yet
  const defaultVision = 'الريادة والتميز محلياً وإقليمياً في نيل الاعتبارات البرامجية، وتقديم تعليم تقني رصين وبحث علمي متقدم في مجال تقنيات الحاسوب والبرمجة المتقدمة للارتقاء بالعملية التعليمية والخدمية وتذليل الصعاب المعرفية والتقنية لتخريج جيل منافس ومبتكر في ريادة الأعمال وصناعة القرار الإلكتروني.';
  const defaultMission = 'نسعى في شعبة تكنولوجيا المعلومات والاتصالات لتقديم بيئة عمل متميزة وخدمات رقمية رصينة تدعم الكلية والطلبة والكادر الأكاديمي، عبر تبني معايير الكفاءة المعرفية والتقنية العالية في الأنظمة السحابية والسيبرانية وشبكات الاتصال وترقية النزاهة والعمل المؤسسي المواكب للتطوير المستمر.';
  const defaultObjectives: ObjectivePoint[] = [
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
  ];

  // Derive actual state straight from globally synced settings
  const vision = settings.visionText || defaultVision;
  const mission = settings.missionText || defaultMission;
  const objectives = settings.objectivesData || defaultObjectives;

  // Temporary edit buffers
  const [tempVision, setTempVision] = useState(vision);
  const [tempMission, setTempMission] = useState(mission);
  const [tempObjectives, setTempObjectives] = useState<ObjectivePoint[]>(objectives);

  // Sync temp buffers whenever settings update or editing is toggled
  useEffect(() => {
    setTempVision(vision);
    setTempMission(mission);
    setTempObjectives(JSON.parse(JSON.stringify(objectives)));
  }, [settings, isEditing]);

  // Action: Save Edits to Firestore SiteSettings document
  const handleSaveChanges = async () => {
    if (isVisitor) return;
    try {
      const updatedSettings = {
        ...settings,
        visionText: tempVision,
        missionText: tempMission,
        objectivesData: tempObjectives
      };
      
      if (onSaveSettings) {
        await onSaveSettings(updatedSettings);
      }
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving vision settings:', err);
    }
  };

  // Action: Reset defaults and save globally
  const handleResetDefaults = async () => {
    if (isVisitor) return;
    if (confirm('هل أنت متأكد من رغبتك في استعادة النصوص والبنود الافتراضية؟')) {
      try {
        const resetSettings = {
          ...settings,
          visionText: defaultVision,
          missionText: defaultMission,
          objectivesData: defaultObjectives
        };

        if (onSaveSettings) {
          await onSaveSettings(resetSettings);
        }
        setTempVision(defaultVision);
        setTempMission(defaultMission);
        setTempObjectives(defaultObjectives);
        setIsEditing(false);
      } catch (err) {
        console.error('Error resetting vision settings:', err);
      }
    }
  };

  // Action: Add new blank objective
  const handleAddObjectivePoint = () => {
    if (isVisitor) return;
    const newPt: ObjectivePoint = {
      id: `obj-${Date.now()}`,
      title: 'بند هدف جديد',
      desc: 'اضغط هنا لكتابة ووصف هذا البند الاستراتيجي للأشغال السنوية.'
    };
    setTempObjectives([...tempObjectives, newPt]);
  };

  // Action: Remove specific objective
  const handleRemoveObjectivePoint = (id: string) => {
    if (isVisitor) return;
    setTempObjectives(tempObjectives.filter(o => o.id !== id));
  };

  // Action: Edit fields in arrays
  const handleUpdateObjectiveField = (id: string, field: 'title' | 'desc', value: string) => {
    if (isVisitor) return;
    setTempObjectives(
      tempObjectives.map(o => o.id === id ? { ...o, [field]: value } : o)
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="space-y-8 max-w-5xl mx-auto text-right font-sans text-slate-100" 
      dir="rtl"
    >
      
      {/* Editorial Header (Contrast-Corrected and Customized) */}
      <div className="text-center space-y-3 pb-6 border-b border-indigo-950 relative">
        {/* Glow ambient background decoration */}
        <div className="absolute -top-10 left-1/3 w-64 h-32 bg-blue-500/10 blur-[90px] rounded-full pointer-events-none" />
        
        <h2 
          className="text-2xl sm:text-3xl font-black text-white leading-tight filter drop-shadow font-sans"
          style={{ color: settings?.pageCustomizations?.['vision']?.titleColor || undefined }}
        >
          {settings?.pageCustomizations?.['vision']?.title || 'الرؤية والرسالة والاهداف للشعبة'}
        </h2>
        <p 
          className="text-xs sm:text-sm text-slate-400 font-bold max-w-2xl mx-auto"
          style={{ color: settings?.pageCustomizations?.['vision']?.descriptionColor || undefined }}
        >
          {settings?.pageCustomizations?.['vision']?.description || 'الإطار الأكاديمي والمعرفي الحاكم لمسيرة التميز والجودة في شعبة تكنولوجيا المعلومات'}
        </p>

        {/* Visibility Info for visitors */}
        {isVisitor && (
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>وضع الزائر (للقراءة فقط) — تعديل النصوص متاح فقط للمسؤولين المشرفين.</span>
            </div>
          </div>
        )}

        {/* Master Editing Action Toggle (Hidden for visitors) */}
        {!isVisitor && (
          <div className="pt-4 flex items-center justify-center gap-3">
            {!isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl text-xs transition-all shadow-lg shadow-blue-500/10 cursor-pointer hover:-translate-y-0.5"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>تعديل نصوص الصفحة</span>
                </button>
                
                <button
                  onClick={handleResetDefaults}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl text-2xs transition-all border border-indigo-900 cursor-pointer"
                  title="استعادة الافتراضيات"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>استعادة البنود الافتراضية</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5 bg-slate-900/60 p-2 rounded-2xl border border-slate-800/80 backdrop-blur-md">
                <span className="text-2xs text-amber-400 font-black px-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>وضع التعديل النشط</span>
                </span>
                <button
                  onClick={handleSaveChanges}
                  className="flex items-center gap-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-all cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ التغييرات</span>
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-1 px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded-lg text-xs transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إلغاء</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid: Vision & Mission (Dark Glowing Identity Alignment) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Card 1: Vision (الرؤية) */}
        <motion.div 
          whileHover={{ y: -6, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="bg-indigo-950/15 backdrop-blur-xl text-slate-100 p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-5 relative overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-blue-500/40"
        >
          {/* Subtle soft gradient */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-blue-500/10 blur-[85px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 shrink-0 shadow-lg shadow-blue-500/5">
                <Eye className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-2xs font-black text-blue-450 bg-blue-500/5 px-3 py-1 rounded-full border border-blue-500/10">الرؤية الاستراتيجية</span>
            </div>

            <h3 className="font-black text-lg text-white tracking-tight">الرؤية</h3>
            
            {/* View or Edit Box */}
            {!isEditing ? (
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify whitespace-pre-line bg-indigo-950/30 p-4 rounded-2xl border border-indigo-500/10">
                "{vision}"
              </p>
            ) : (
              <div className="space-y-1">
                <label className="text-3xs text-slate-400 font-bold block">محتوى نص الرؤية:</label>
                <textarea
                  value={tempVision}
                  onChange={(e) => setTempVision(e.target.value)}
                  rows={5}
                  className="w-full text-xs sm:text-sm text-white bg-slate-950/90 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 rounded-xl p-3 focus:outline-none transition-all leading-relaxed"
                  dir="rtl"
                />
              </div>
            )}
          </div>

          <div className="text-[10px] text-blue-400 font-bold flex items-center gap-1.5 pt-4 border-t border-indigo-950/60 mt-5 leading-none select-none">
            <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            <span>مؤشرات الجودة الوطنية والريادة الأكاديمية 2026</span>
          </div>
        </motion.div>

        {/* Card 2: Mission (الرسالة) */}
        <motion.div 
          whileHover={{ y: -6, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="bg-indigo-950/15 backdrop-blur-xl text-slate-100 p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-5 relative overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-purple-500/40"
        >
          {/* Subtle soft gradient */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-purple-500/10 blur-[85px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center border border-purple-500/20 shrink-0 shadow-lg shadow-purple-500/5">
                <Compass className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-2xs font-black text-purple-450 bg-purple-500/5 px-3 py-1 rounded-full border border-purple-500/10">الرسالة المعرفية</span>
            </div>

            <h3 className="font-black text-lg text-white tracking-tight">الرسالة</h3>
            
            {/* View or Edit Box */}
            {!isEditing ? (
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify whitespace-pre-line bg-indigo-950/30 p-4 rounded-2xl border border-indigo-500/10">
                "{mission}"
              </p>
            ) : (
              <div className="space-y-1">
                <label className="text-3xs text-slate-400 font-bold block">محتوى نص الرسالة:</label>
                <textarea
                  value={tempMission}
                  onChange={(e) => setTempMission(e.target.value)}
                  rows={5}
                  className="w-full text-xs sm:text-sm text-white bg-slate-950/90 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 rounded-xl p-3 focus:outline-none transition-all leading-relaxed"
                  dir="rtl"
                />
              </div>
            )}
          </div>

          <div className="text-[10px] text-purple-400 font-bold flex items-center gap-1.5 pt-4 border-t border-indigo-950/60 mt-5 leading-none select-none">
            <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            <span>مسار بولونيا والاعتمادية الأكاديمية المطورة</span>
          </div>
        </motion.div>

      </div>

      {/* Section: Core Strategic Objectives (الأهداف) */}
      <div className="bg-indigo-950/15 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-6 relative overflow-hidden transition-all duration-300 hover:border-indigo-500/25">
        <div className="absolute bottom-0 left-1/4 w-80 h-32 bg-blue-600/5 blur-[90px] rounded-full pointer-events-none" />
        
        <div className="flex items-center justify-between pb-3 border-b border-indigo-950 relative z-10 flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-white font-sans">الأهداف</h3>
              <p className="text-3xs text-slate-500 font-bold">الأهداف والبنود التنموية السنوية الموثقة بالقسم</p>
            </div>
          </div>

          {/* If Editing Mode, show an action to add new list bullet points */}
          {isEditing && !isVisitor && (
            <button
              onClick={handleAddObjectivePoint}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 hover:text-white rounded-xl text-xs transition-all border border-blue-500/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة بند أهداف جديد ⬤</span>
            </button>
          )}
        </div>

        {/* Objectives output as high-contrast list bullet points */}
        <div className="relative z-10">
          {!isEditing ? (
            /* Styled list of Bullet points (high quality layout cards with neat bullets) */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {objectives.map((obj, i) => {
                // Circular sequence of icons representing academic pillars
                const Icon = i % 4 === 0 ? GraduationCap : i % 4 === 1 ? ShieldCheck : i % 4 === 2 ? Award : Target;
                return (
                  <motion.div 
                    key={obj.id || String(i)}
                    whileHover={{ y: -4, scale: 1.01 }}
                    className="p-5 bg-indigo-950/20 hover:bg-indigo-950/40 border border-indigo-500/10 hover:border-blue-500/30 rounded-2xl flex gap-4 items-start transition-all duration-300 transform"
                  >
                    {/* Glowing Bullet Index */}
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-indigo-950 shadow-inner flex items-center justify-center text-blue-400 shrink-0 select-none relative animate-pulse">
                      <Icon className="w-5 h-5 text-blue-400" />
                      <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-blue-600/15 border border-blue-500/30 text-[9px] font-black font-mono flex items-center justify-center text-white">
                        {i + 1}
                      </span>
                    </div>

                    <div className="space-y-1 text-right flex-1 min-w-0">
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-150 leading-snug tracking-tight">
                        {obj.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-300 font-sans text-justify">
                        {obj.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* Editing interface with text-box fields for each item + delete buttons */
            <div className="space-y-4">
              {tempObjectives.length === 0 ? (
                <div className="p-8 border border-dashed border-slate-800 text-center rounded-2xl text-slate-500 text-xs">
                  لم يتم إضافة أي بنود أهداف حتى الأن. اضغط على "إضافة بند أهداف جديد" في الأعلى.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tempObjectives.map((obj, i) => (
                    <div 
                      key={obj.id}
                      className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3 relative group"
                    >
                      {/* Delete index dot */}
                      <div className="flex items-center justify-between border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] text-blue-400 font-mono font-black bg-blue-500/5 px-2.5 py-0.5 rounded-md border border-blue-500/10">
                          بند هدف رقم #{i + 1}
                        </span>
                        
                        <button
                          onClick={() => handleRemoveObjectivePoint(obj.id)}
                          className="p-1.5 hover:bg-rose-950/40 text-slate-450 hover:text-rose-400 rounded-lg transition-all cursor-pointer border border-transparent hover:border-rose-900/20"
                          title="حذف هذا البند"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                           <label className="text-3xs text-slate-400 font-bold block mb-1">عنوان البند:</label>
                          <input
                            type="text"
                            value={obj.title}
                            onChange={(e) => handleUpdateObjectiveField(obj.id, 'title', e.target.value)}
                            placeholder="عنوان بند الهدف..."
                            className="w-full text-xs font-bold text-white bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-lg p-2 focus:outline-none"
                            dir="rtl"
                          />
                        </div>
                        <div>
                          <label className="text-3xs text-slate-400 font-bold block mb-1">وصف وتأثير البند:</label>
                          <textarea
                            value={obj.desc}
                            onChange={(e) => handleUpdateObjectiveField(obj.id, 'desc', e.target.value)}
                            placeholder="وصف وتأثير هذا البند بالتفصيل..."
                            rows={3}
                            className="w-full text-2xs text-slate-400 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-lg p-2 focus:outline-none leading-relaxed"
                            dir="rtl"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>

    </motion.div>
  );
};
