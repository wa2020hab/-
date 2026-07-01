import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Edit3,
  Check,
  X,
  Plus,
  Trash2,
  Sparkles,
  RefreshCw,
  Lock,
  Target,
  Award,
  BookOpen,
  Briefcase
} from 'lucide-react';
import { SiteSettings } from '../types';
import { motion } from 'motion/react';

interface DivisionTasksViewProps {
  settings: SiteSettings;
  onSaveSettings?: (settings: SiteSettings) => Promise<void> | void;
  isVisitor?: boolean;
}

interface TaskPoint {
  id: string;
  title: string;
  desc: string;
}

export const DivisionTasksView: React.FC<DivisionTasksViewProps> = ({ 
  settings, 
  onSaveSettings, 
  isVisitor = false 
}) => {
  // Mode toggle
  const [isEditing, setIsEditing] = useState(false);

  // Fallback defaults if site settings divisionTasksData is empty
  const defaultTasks: TaskPoint[] = [
    {
      id: 'task-1',
      title: 'صيانة البنية التحتية والشبكات',
      desc: 'إدارة وصيانة شبكات الكلية السلكية واللاسلكية، وتأمين اتصال مستقر وسريع بجميع الأقسام والقاعات الدراسية.'
    },
    {
      id: 'task-2',
      title: 'إدارة الأنظمة والبرمجيات الأكاديمية',
      desc: 'تطوير وتحديث منصة الكلية الإلكترونية، ومتابعة تفعيل منصات التعليم الإلكتروني وأنظمة تسجيل وقبول الطلبة.'
    },
    {
      id: 'task-3',
      title: 'الحماية والأمن السيبراني والبنية السحابية',
      desc: 'تطبيق سياسات الأمان الرقمي وحماية قواعد البيانات من الاختراق، مع أرشفة وتأمين حسابات التدريسيين والطلبة.'
    },
    {
      id: 'task-4',
      title: 'الدعم الفني والاستشارات الرقمية',
      desc: 'مرافقة الكوادر الأكاديمية والموظفين بالدعم اليومي، وحل المشكلات البرمجية وبناء ورش تأهيلية للتحول الرقمي.'
    }
  ];

  // Derive actual state straight from globally synced settings
  const tasks = settings.divisionTasksData || defaultTasks;

  // Temporary edit buffers
  const [tempTasks, setTempTasks] = useState<TaskPoint[]>(tasks);

  // Sync temp buffers whenever settings update or editing is toggled
  useEffect(() => {
    setTempTasks(JSON.parse(JSON.stringify(tasks)));
  }, [settings, isEditing]);

  // Action: Save Edits to Firestore SiteSettings document
  const handleSaveChanges = async () => {
    if (isVisitor) return;
    try {
      const updatedSettings = {
        ...settings,
        divisionTasksData: tempTasks
      };
      
      if (onSaveSettings) {
        await onSaveSettings(updatedSettings);
      }
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving division tasks settings:', err);
    }
  };

  // Action: Reset defaults and save globally
  const handleResetDefaults = async () => {
    if (isVisitor) return;
    if (confirm('هل أنت متأكد من رغبتك في استعادة نصوص اللوائح والمهام الافتراضية؟')) {
      try {
        const resetSettings = {
          ...settings,
          divisionTasksData: defaultTasks
        };

        if (onSaveSettings) {
          await onSaveSettings(resetSettings);
        }
        setTempTasks(defaultTasks);
        setIsEditing(false);
      } catch (err) {
        console.error('Error resetting division tasks settings:', err);
      }
    }
  };

  // Action: Add new blank task point
  const handleAddTaskPoint = () => {
    if (isVisitor) return;
    const newPt: TaskPoint = {
      id: `task-${Date.now()}`,
      title: 'مهمة عمل جديدة',
      desc: 'اضغط هنا لكتابة وتفسير تفاصيل هذه التوجيه الإداري/الفني والجهة المكلفة بها.'
    };
    setTempTasks([...tempTasks, newPt]);
  };

  // Action: Remove specific task point
  const handleRemoveTaskPoint = (id: string) => {
    if (isVisitor) return;
    setTempTasks(tempTasks.filter(t => t.id !== id));
  };

  // Action: Edit fields in arrays
  const handleUpdateTaskField = (id: string, field: 'title' | 'desc', value: string) => {
    if (isVisitor) return;
    setTempTasks(
      tempTasks.map(t => t.id === id ? { ...t, [field]: value } : t)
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
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md relative overflow-hidden text-center space-y-3">
        {/* Glow ambient background decoration */}
        <div className="absolute -top-10 left-1/3 w-64 h-32 bg-emerald-500/10 blur-[90px] rounded-full pointer-events-none" />
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/45 border border-emerald-900/40 text-emerald-400 text-3xs font-extrabold uppercase tracking-wider font-sans mx-auto">
          <ClipboardList className="w-3.5 h-3.5" />
          <span>اللوائح والمسؤوليات الحاكمة 🌟</span>
        </div>

        <h2 
          className="text-2xl sm:text-3xl font-black text-white leading-tight filter drop-shadow font-sans"
          style={{ color: settings?.pageCustomizations?.['division-tasks']?.titleColor || undefined }}
        >
          {settings?.pageCustomizations?.['division-tasks']?.title || 'مهام ومسؤوليات الشعبة'}
        </h2>
        <p 
          className="text-xs sm:text-sm text-slate-400 font-bold max-w-2xl mx-auto"
          style={{ color: settings?.pageCustomizations?.['division-tasks']?.descriptionColor || undefined }}
        >
          {settings?.pageCustomizations?.['division-tasks']?.description || 'الدليل الإجرائي والمهام التخصصية الموكلة لشعبة تكنولوجيا المعلومات والاتصالات لإدارة وخدمة المنظومة الأكاديمية'}
        </p>

        {/* Visibility Info for visitors */}
        {isVisitor && (
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>وضع الزائر (للقراءة فقط) — تعديل نصوص مهام الشعبة متاح للمنسقين والمسؤولين بتسجيل الدخول.</span>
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
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl text-xs transition-all shadow-lg shadow-emerald-500/10 cursor-pointer hover:-translate-y-0.5"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>تعديل اللوائح والمهام</span>
                </button>
                
                <button
                  onClick={handleResetDefaults}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-xl text-2xs transition-all border border-emerald-900/30 cursor-pointer"
                  title="استعادة الافتراضيات"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>استعادة المهام الافتراضية</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2.5 bg-slate-900/60 p-2 rounded-2xl border border-slate-800/80 backdrop-blur-md">
                <span className="text-2xs text-amber-400 font-black px-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>وضع التعديل النشط للوائح</span>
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

      {/* Section: Main Division Tasks (المهام الشاملة) */}
      <div className="bg-slate-900/40 border border-slate-800 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden transition-all duration-300 hover:border-slate-700/60">
        <div className="absolute bottom-0 left-1/4 w-80 h-32 bg-emerald-500/5 blur-[90px] rounded-full pointer-events-none" />
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 relative z-10 flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-white font-sans">جدول المهام والأدوار الرسمية</h3>
              <p className="text-3xs text-slate-500 font-bold">الحسابات والمسؤوليات التقنية والتأمينية المعتمدة</p>
            </div>
          </div>

          {/* If Editing Mode, show an action to add new list bullet points */}
          {isEditing && !isVisitor && (
            <button
              onClick={handleAddTaskPoint}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-450 hover:text-white rounded-xl text-xs transition-all border border-emerald-500/20 cursor-pointer font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة مهمة جديدة ⬤</span>
            </button>
          )}
        </div>

        {/* Tasks output as high-contrast list bullet points */}
        <div className="relative z-10">
          {!isEditing ? (
            tasks.length === 0 ? (
              <div className="p-12 border border-dashed border-slate-800 text-center rounded-2xl text-slate-500 text-xs">
                لم يتم إضافة أي لوائح مهام حتى الآن. يمكنك تفعيل وضع التعديل بالأعلى لإضافتها.
              </div>
            ) : (
              /* Styled list of Bullet points (high quality layout cards with neat bullets) */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tasks.map((task, i) => {
                  // Circular sequence of icons representing division work areas
                  const Icon = i % 4 === 0 ? Briefcase : i % 4 === 1 ? Target : i % 4 === 2 ? BookOpen : Award;
                  return (
                    <motion.div 
                      key={task.id || String(i)}
                      whileHover={{ y: -4, scale: 1.01 }}
                      className="p-5 bg-slate-950/60 hover:bg-slate-950/95 border border-slate-850 hover:border-emerald-500/40 rounded-2xl flex gap-4 items-start transition-all duration-300 transform"
                    >
                      {/* Glowing Bullet Index */}
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center text-emerald-400 shrink-0 select-none relative animate-pulse">
                        <Icon className="w-5 h-5 text-emerald-400" />
                        <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-emerald-600/15 border border-emerald-500/30 text-[9px] font-black font-mono flex items-center justify-center text-white">
                          {i + 1}
                        </span>
                      </div>

                      <div className="space-y-1 text-right flex-1 min-w-0">
                        <h4 className="font-extrabold text-sm sm:text-base text-slate-150 leading-snug tracking-tight">
                          {task.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-350 font-sans text-justify leading-relaxed">
                          {task.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )
          ) : (
            /* Editing interface with text-box fields for each item + delete buttons */
            <div className="space-y-4">
              {tempTasks.length === 0 ? (
                <div className="p-8 border border-dashed border-slate-800 text-center rounded-2xl text-slate-500 text-xs">
                  لم يتم إضافة أي لوائح مهام حتى الآن. اضغط على "إضافة مهمة جديدة" في الأعلى.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tempTasks.map((task, i) => (
                    <div 
                      key={task.id}
                      className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-3 relative group"
                    >
                      {/* Delete index dot */}
                      <div className="flex items-center justify-between border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] text-emerald-400 font-mono font-black bg-emerald-500/5 px-2.5 py-0.5 rounded-md border border-emerald-500/10">
                          بند المهمة رقم #{i + 1}
                        </span>
                        
                        <button
                          onClick={() => handleRemoveTaskPoint(task.id)}
                          className="p-1.5 hover:bg-rose-950/40 text-slate-450 hover:text-rose-400 rounded-lg transition-all cursor-pointer border border-transparent hover:border-rose-900/20"
                          title="حذف هذا البند"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="text-3xs text-slate-400 font-bold block mb-1">عنوان المهمة:</label>
                          <input
                            type="text"
                            value={task.title}
                            onChange={(e) => handleUpdateTaskField(task.id, 'title', e.target.value)}
                            placeholder="عنوان بند المهمة..."
                            className="w-full text-xs font-bold text-white bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg p-2 focus:outline-none"
                            dir="rtl"
                          />
                        </div>
                        <div>
                          <label className="text-3xs text-slate-400 font-bold block mb-1">تفاصيل وصلاحيات المهمة:</label>
                          <textarea
                            value={task.desc}
                            onChange={(e) => handleUpdateTaskField(task.id, 'desc', e.target.value)}
                            placeholder="تفاصيل وإجراءات هذه المهمة بالتفصيل..."
                            rows={3}
                            className="w-full text-2xs text-slate-450 bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg p-2 focus:outline-none leading-relaxed"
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
