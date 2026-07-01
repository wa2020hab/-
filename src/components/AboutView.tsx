import React from 'react';
import { 
  Building2, 
  Calendar, 
  MapPin, 
  Eye, 
  Compass, 
  Target, 
  Milestone, 
  GraduationCap, 
  Sparkles,
  BookOpen,
  Award,
  Clock,
  Briefcase,
  Zap,
  Globe,
  FlaskConical,
  Flame,
  Calculator,
  Scale,
  Pill,
  Cpu,
  ArrowUpRight
} from 'lucide-react';
import { SiteSettings } from '../types';
import { motion } from 'motion/react';

interface AboutViewProps {
  settings: SiteSettings;
}

export const AboutView: React.FC<AboutViewProps> = ({ settings }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' }
    }
  };

  // Customizable fields with elegant defaults to ensure all texts can be edited
  const heroTag = settings.aboutHeroTag || "البوابة الجامعية الرسمية";
  const heroTitle = settings.aboutHeroTitle || "عن كلية الهدى الجامعة";
  const heroDesc = settings.aboutHeroDesc || "مؤسسة علمية أكاديمية رائدة تسعى لتمكين العقول وبناء الكوادر المستقبلية في قلب الأنبار.";
  
  const introTitle = settings.aboutIntroTitle || "التعريف والمكانة القانونية";
  const introText1 = settings.aboutIntroText1 || "كلية الهدى الجامعة هي مؤسسة علمية أهليّة خاصة غير مرتبطة بجامعة، تتمتع بشخصية معنوية مستقلة واستقلال مالي وإداري تام، ويمثلها عميد الكلية في جميع المحافل الإدارية والعلمية والقانونية.";
  const introText2 = settings.aboutIntroText2 || "للكلية علم خاص بها وشعار فريد يجسد مسار المعرفة وبناء المستقبل الرقمي، يوشح علمها وصحائفها الرسمية ومراسلاتها وأختامها والوثائق الجامعية الصادرة عنها، دلالةً على رصانتها الأكاديمية تحت مظلة وزارة التعليم العالي والبحث العلمي العراقية.";
  
  const anniversaryTag = settings.aboutAnniversaryTag || "الذكرى السنوية";
  const anniversaryTitle = settings.aboutAnniversaryTitle || "يوم تأسيس الكلية";
  const anniversaryDate = settings.aboutAnniversaryDate || "١٤ ديسمبر من كل عام";
  const anniversaryDesc = settings.aboutAnniversaryDesc || "يصادف تاريخ صدور الأمر الوزاري لعام ٢٠٢٠";
  
  const locationTag = settings.aboutLocationTag || "الموقع الجغرافي";
  const locationTitle = settings.aboutLocationTitle || "العنوان الدقيق";
  const locationText = settings.aboutLocationText || "الرمادي - حي التأميم";
  const locationDesc = settings.aboutLocationDesc || "مقابل المنشأة العامة لصناعة الزجاج والسيراميك";
  
  const visionTag = settings.aboutVisionTag || "الرؤية الاستراتيجية";
  const visionTitle = settings.aboutVisionTitle || "رؤية الكلية";
  const visionText = settings.aboutVisionText || "الكلية بيئة أكاديمية رائدة في تقديم تعليم نوعي، وبناء المعرفة، وإعداد كوادر مؤهلة تواكب متطلبات التنمية وسوق العمل، وتساهم في النهوض بالمجتمع من خلال الابتكار والتعاون وتعزيز التحول الرقمي والتميز في البحث العلمي";
  const visionNote = settings.aboutVisionNote || "كفاءة وطنية بمعايير أكاديمية معتمدة";
  
  const missionTag = settings.aboutMissionTag || "الرسالة المعرفية";
  const missionTitle = settings.aboutMissionTitle || "رسالة الكلية";
  const missionText = settings.aboutMissionText || "تقدم الكلية تعليماً متجددًا، وبحثًا ذا أثر، يُعزز التفكير والابتكار، من خلال توفير بيئة تعليمية محفّزة، ومساهمات فعالة مع المجتمع محلياً وعالمياً، لإعداد خريجين مؤهلين لمتطلبات سوق العمل والإسهام في التنمية المستدامة، نؤمن بأن التميّز لا يُلقَّن، بل يُلهم.";
  const missionNote = settings.aboutMissionNote || "نلهم التميّز ونبني الأجيال المعرفية";
  
  const objectivesTitle = settings.aboutObjectivesTitle || "الأهداف العامة والاستراتيجية";
  const objectivesSubtitle = settings.aboutObjectivesSubtitle || "ثمانية محاور تضمن التحول الرقمي والتميز الأكاديمي الشامل للكلية";
  
  const objectivesList = settings.aboutObjectivesList || [
    'اعتماد الحوكمة في جميع العمليات الإدارية بالكلية.',
    'الارتقاء بمستوى وجودة البحث العلمي في الكلية.',
    'التطوير المستمر للخطط والبرامج الدراسية للكلية.',
    'تهيئة بيئة تعليمية جاذبة تدعم الابتكار والإبداع والتميز وريادة الأعمال.',
    'الاستخدام الأمثل للموارد والاستدامة.',
    'وضع آليات للتبادل والدعم الأكاديمي الداخلي والخارجي.',
    'بناء شراكات فعّالة مع مؤسسات المجتمع محلياً ودولياً.',
    'العمل على بناء البنية التحتية للكلية الذكية.'
  ];
  
  const timelineTitle = settings.aboutTimelineTitle || "مسيرة التوسع الأكاديمي والأقسام المستحدثة";
  const timelineSubtitle = settings.aboutTimelineSubtitle || "تأسست الكلية في عام ٢٠٢٠ بثلاثة أقسام رئيسية وشهدت قفزات علمية واسعة في عدد التخصصات الاستراتيجية لتشمل مجالات طبية وهندسية وإدارية وقانونية حديثة.";

  const defaultDepts = [
    { id: '1', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم تقنيات المختبرات الطبية', logoUrl: '' },
    { id: '2', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم هندسة تقنيات الوقود والطاقة', logoUrl: '' },
    { id: '3', year: '٢٠٢٠ - ٢٠٢١', name: 'قسم المحاسبة', logoUrl: '' },
    { id: '4', year: '٢٠٢١ - ٢٠٢٢', name: 'قسم القانون', logoUrl: '' },
    { id: '5', year: '٢٠٢٢ - ٢٠٢٣', name: 'قسم الصيدلة', logoUrl: '' },
    { id: '6', year: '٢٠٢٣ - ٢٠٢٤', name: 'قسم تقنيات إدارة الأعمال', logoUrl: '' },
    { id: '7', year: '٢٠٢٤ - ٢٠٢٥', name: 'قسم تقنيات الهندسة الكهربائية', logoUrl: '' }
  ];

  const depts = settings.aboutDepartmentsList || defaultDepts;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-10 max-w-5xl mx-auto text-right font-sans text-slate-100 pb-12"
      dir="rtl"
    >
      {/* Title Hero Block */}
      <motion.div variants={itemVariants} className="text-center space-y-4 pb-6 border-b border-indigo-950 relative">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-32 bg-blue-500/10 blur-[90px] rounded-full pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/45 border border-indigo-900/40 rounded-full text-blue-400 text-3xs font-extrabold uppercase tracking-wide">
          <Building2 className="w-3.5 h-3.5" />
          <span>{heroTag}</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight filter drop-shadow">
          {heroTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-medium max-w-2xl mx-auto">
          {heroDesc}
        </p>
      </motion.div>

      {/* Grid: Primary Identity Intro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main description card */}
        <motion.div 
          variants={itemVariants} 
          whileHover={{ y: -4 }}
          className="md:col-span-2 bg-indigo-950/15 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-indigo-500/15 hover:border-blue-500/30 transition-all duration-300 shadow-2xl space-y-4 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-black text-white">{introTitle}</h3>
          </div>
          
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify">
            {introText1}
          </p>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify pt-1">
            {introText2}
          </p>
        </motion.div>

        {/* Highlight Stats Panels */}
        <div className="flex flex-col gap-6 font-sans">
          {/* Anniversary Card */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -4 }}
            className="flex-1 bg-gradient-to-br from-indigo-950/40 to-indigo-900/10 rounded-3xl p-5 border border-indigo-500/20 flex flex-col justify-between relative overflow-hidden min-h-[140px]"
          >
            <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-pink-500/10 blur-[30px] rounded-full pointer-events-none" />
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 border border-pink-500/20">
                <Calendar className="w-4.5 h-4.5" />
              </div>
              <span className="text-3xs font-bold text-pink-400/80 uppercase">{anniversaryTag}</span>
            </div>
            
            <div className="mt-4 text-right">
              <h4 className="text-xs text-slate-400 font-bold">{anniversaryTitle}</h4>
              <p className="text-md sm:text-lg font-black text-white tracking-wide mt-1">{anniversaryDate}</p>
              <span className="text-[10px] text-slate-500 block mt-0.5">{anniversaryDesc}</span>
            </div>
          </motion.div>

          {/* Location Badge Card */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -4 }}
            className="flex-1 bg-gradient-to-br from-slate-950/50 to-indigo-950/20 rounded-3xl p-5 border border-indigo-500/15 flex flex-col justify-between relative overflow-hidden min-h-[140px]"
          >
            <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-cyan-500/10 blur-[30px] rounded-full pointer-events-none" />
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                <MapPin className="w-4.5 h-4.5" />
              </div>
              <span className="text-3xs font-bold text-cyan-400/80 uppercase">{locationTag}</span>
            </div>
            
            <div className="mt-4 text-right">
              <h4 className="text-xs text-slate-400 font-bold">{locationTitle}</h4>
              <p className="text-xs sm:text-sm font-black text-white leading-tight mt-1">
                {locationText}
              </p>
              <span className="text-[10px] text-slate-500 block mt-0.5">{locationDesc}</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Grid: Vision & Mission (Matching application standard visuals) */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Vision Card */}
        <div className="bg-indigo-950/15 backdrop-blur-xl text-slate-100 p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-5 relative overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-blue-500/40 group">
          <div className="absolute top-0 right-0 w-44 h-44 bg-blue-500/10 blur-[85px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 shrink-0 shadow-lg shadow-blue-500/5">
                <Eye className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-2xs font-black text-blue-400 bg-blue-500/5 px-3 py-1 rounded-full border border-blue-500/10">{visionTag}</span>
            </div>

            <h3 className="font-black text-lg text-white tracking-tight">{visionTitle}</h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify bg-indigo-950/30 p-4 rounded-2xl border border-indigo-500/10 transition-all duration-300 group-hover:bg-indigo-950/50">
              "{visionText}"
            </p>
          </div>

          <div className="text-[10px] text-blue-400 font-bold flex items-center gap-1.5 pt-4 border-t border-indigo-950/60 mt-5 leading-none select-none">
            <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            <span>{visionNote}</span>
          </div>
        </div>

        {/* Mission Card */}
        <div className="bg-indigo-950/15 backdrop-blur-xl text-slate-100 p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-5 relative overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-purple-500/40 group">
          <div className="absolute top-0 right-0 w-44 h-44 bg-purple-500/10 blur-[85px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center border border-purple-500/20 shrink-0 shadow-lg shadow-purple-500/5">
                <Compass className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-2xs font-black text-purple-450 bg-purple-500/5 px-3 py-1 rounded-full border border-purple-500/10">{missionTag}</span>
            </div>

            <h3 className="font-black text-lg text-white tracking-tight">{missionTitle}</h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed text-justify bg-indigo-950/30 p-4 rounded-2xl border border-indigo-500/10 transition-all duration-300 group-hover:bg-indigo-950/50">
              "{missionText}"
            </p>
          </div>

          <div className="text-[10px] text-purple-400 font-bold flex items-center gap-1.5 pt-4 border-t border-indigo-950/60 mt-5 leading-none select-none">
            <Target className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            <span>{missionNote}</span>
          </div>
        </div>
      </motion.div>

      {/* Part 3 (Strategic Objectives is placed with Vision/Mission right under them) */}
      <motion.div 
        variants={itemVariants}
        className="bg-indigo-950/15 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-indigo-500/15 shadow-2xl space-y-6 relative overflow-hidden"
      >
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none" />
        
        <div className="flex items-center justify-between pb-3 border-b border-indigo-950 relative z-10 flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <Target className="w-5.5 h-5.5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">{objectivesTitle}</h3>
              <p className="text-3xs text-slate-400">{objectivesSubtitle}</p>
            </div>
          </div>
          <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1.5 bg-slate-900/60 px-3 py-1 rounded-xl border border-indigo-900">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>خطة التنمية الأكاديمية والمؤسسية</span>
          </span>
        </div>

        {/* Symmetrical Objectives List Grid layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
          {objectivesList.map((obj, i) => (
            <motion.div 
              key={i}
              whileHover={{ scale: 1.015 }}
              className="p-4 bg-indigo-950/20 hover:bg-[#070e1a] border border-indigo-500/10 hover:border-emerald-500/35 rounded-2xl flex gap-3 items-center transition-all duration-300"
            >
              <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center text-emerald-400 shrink-0 select-none">
                <span className="font-mono text-xs font-bold">{i + 1}</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-250 leading-tight">
                {obj}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Horizontal Divider */}
      <div className="border-t border-slate-800/60 w-3/4 mx-auto my-6" />

      {/* Part 4: Scientific Expansion & Timeline */}
      <motion.div variants={itemVariants} className="space-y-6">
        <div className="text-right space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Milestone className="w-4 h-4 text-indigo-400" />
            </div>
            <h3 className="text-xl font-black text-white">{timelineTitle}</h3>
          </div>
          <p className="text-xs text-slate-400 pr-1">
            {timelineSubtitle}
          </p>
        </div>

        {/* Beautiful Dynamic Grid showcasing departments with enlarged high-fidelity logos & fallbacks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {depts.map((dept, index) => {
            // Determine dynamic thematic color scheme based on department name
            const normalized = dept.name.toLowerCase();
            let style = {
              borderColor: 'border-indigo-500/10 hover:border-indigo-500/40',
              bgGlow: 'from-indigo-500/10 to-transparent',
              badgeStyle: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300',
              logoBg: 'bg-indigo-950/20 border-indigo-500/20 group-hover:border-indigo-400 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.25)]',
              icon: <GraduationCap className="w-12 h-12 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
            };

            if (normalized.includes('مختبر') || normalized.includes('طبي')) {
              style = {
                borderColor: 'border-emerald-500/10 hover:border-emerald-500/40',
                bgGlow: 'from-emerald-500/10 to-transparent',
                badgeStyle: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
                logoBg: 'bg-emerald-950/20 border-emerald-500/20 group-hover:border-emerald-400 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]',
                icon: <FlaskConical className="w-12 h-12 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('وقود') || normalized.includes('طاقة')) {
              style = {
                borderColor: 'border-amber-500/10 hover:border-amber-500/40',
                bgGlow: 'from-amber-500/10 to-transparent',
                badgeStyle: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
                logoBg: 'bg-amber-950/20 border-amber-500/20 group-hover:border-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.25)]',
                icon: <Flame className="w-12 h-12 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('محاسب')) {
              style = {
                borderColor: 'border-teal-500/10 hover:border-teal-500/40',
                bgGlow: 'from-teal-500/10 to-transparent',
                badgeStyle: 'bg-teal-500/10 border-teal-500/20 text-teal-300',
                logoBg: 'bg-teal-950/20 border-teal-500/20 group-hover:border-teal-450 group-hover:shadow-[0_0_20px_rgba(20,184,166,0.25)]',
                icon: <Calculator className="w-12 h-12 text-teal-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('قانون')) {
              style = {
                borderColor: 'border-amber-500/10 hover:border-amber-500/40',
                bgGlow: 'from-amber-500/10 to-transparent',
                badgeStyle: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
                logoBg: 'bg-[#181104] border-amber-500/20 group-hover:border-amber-400 group-hover:shadow-[0_0_20px_rgba(217,119,6,0.25)]',
                icon: <Scale className="w-12 h-12 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('صيدل')) {
              style = {
                borderColor: 'border-rose-500/10 hover:border-rose-500/40',
                bgGlow: 'from-rose-500/10 to-transparent',
                badgeStyle: 'bg-rose-500/10 border-rose-500/20 text-rose-300',
                logoBg: 'bg-rose-950/20 border-rose-500/20 group-hover:border-rose-450 group-hover:shadow-[0_0_20px_rgba(244,63,94,0.25)]',
                icon: <Pill className="w-12 h-12 text-rose-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('إدارة') || normalized.includes('ادارة')) {
              style = {
                borderColor: 'border-purple-500/10 hover:border-purple-500/40',
                bgGlow: 'from-purple-500/10 to-transparent',
                badgeStyle: 'bg-purple-500/10 border-purple-500/20 text-purple-300',
                logoBg: 'bg-purple-950/20 border-purple-500/20 group-hover:border-purple-400 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]',
                icon: <Briefcase className="w-12 h-12 text-purple-400 group-hover:scale-110 transition-transform duration-300" />
              };
            } else if (normalized.includes('كهربا') || normalized.includes('حاسوب') || normalized.includes('تقني')) {
              style = {
                borderColor: 'border-blue-500/10 hover:border-blue-500/40',
                bgGlow: 'from-blue-500/10 to-transparent',
                badgeStyle: 'bg-blue-500/10 border-blue-500/20 text-blue-300',
                logoBg: 'bg-blue-950/20 border-blue-500/20 group-hover:border-blue-400 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.25)]',
                icon: <Cpu className="w-12 h-12 text-blue-450 group-hover:scale-110 transition-transform duration-300" />
              };
            }

            return (
              <motion.div 
                key={dept.id || index}
                whileHover={{ y: -6, scale: 1.025 }}
                className={`relative bg-slate-900/40 hover:bg-[#070e1a] border ${style.borderColor} rounded-3xl p-5 sm:p-6 transition-all duration-300 group overflow-hidden shadow-xl text-right flex flex-col justify-between min-h-[220px]`}
              >
                {/* Background soft ambient highlight */}
                <div className={`absolute -top-16 -right-16 w-32 h-32 rounded-full bg-gradient-to-br ${style.bgGlow} filter blur-2xl opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none`} />

                {/* Glass reflective card face overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

                {/* Top Section of Card: Display big emblem & status details */}
                <div className="flex items-start justify-between gap-3 text-right">
                  {/* Super prominent, high-fidelity glowing logo container */}
                  <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ${style.logoBg} p-1 flex items-center justify-center relative overflow-hidden shrink-0 transition-all duration-300`}>
                    <div className="absolute inset-0.5 bg-slate-950 rounded-[14px] z-0" />
                    <div className="relative z-10 w-full h-full flex items-center justify-center p-0">
                      {dept.logoUrl ? (
                        <img 
                          src={dept.logoUrl} 
                          alt={dept.name} 
                          className="w-full h-full object-contain filter drop-shadow-[0_3px_12px_rgba(0,0,0,0.6)] group-hover:scale-112 transition-transform duration-300" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        style.icon
                      )}
                    </div>
                  </div>

                  {/* Badges/Numbers container */}
                  <div className="flex flex-col items-end gap-1.5 font-sans">
                    <span className="font-mono text-xs font-black text-slate-500 tracking-wider group-hover:text-blue-400 transition-colors">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-2xs font-black tracking-tight ${style.badgeStyle}`}>
                      تأسس {dept.year}
                    </span>
                  </div>
                </div>

                {/* Bottom Section of Card: Name of Department & Custom arrow button */}
                <div className="pt-4 border-t border-slate-850/60 relative z-10 flex items-center justify-between mt-4">
                  <h4 className="text-sm sm:text-base font-black text-slate-100 group-hover:text-white transition-colors leading-relaxed line-clamp-2 pl-2">
                    {dept.name}
                  </h4>
                  
                  <div className="w-8 h-8 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-slate-500 group-hover:text-white group-hover:border-blue-500/40 group-hover:bg-blue-500/10 transition-all duration-300 transform group-hover:-translate-x-1 shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};
