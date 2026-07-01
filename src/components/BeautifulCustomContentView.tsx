import React from 'react';
import { 
  Sparkles, 
  Check, 
  CheckCircle2, 
  ChevronRight, 
  Info, 
  Bookmark, 
  FileText, 
  ListChecks, 
  Activity, 
  ShieldCheck, 
  Briefcase, 
  Target,
  ArrowLeftRight
} from 'lucide-react';

interface BeautifulCustomContentViewProps {
  content: string;
  title: string;
  description?: string;
  titleColor?: string;
  descriptionColor?: string;
}

interface ParsedBlock {
  type: 'header' | 'subheader' | 'list' | 'paragraph' | 'callout' | 'divider';
  id: string;
  items?: { text: string; number?: string }[];
  text?: string;
  level?: number;
}

export const BeautifulCustomContentView: React.FC<BeautifulCustomContentViewProps> = ({
  content,
  title,
  description,
  titleColor,
  descriptionColor
}) => {
  // Parsing logic to identify structure in raw text
  const parseBlocks = (raw: string): ParsedBlock[] => {
    const lines = raw.split('\n');
    const blocks: ParsedBlock[] = [];
    let currentList: { text: string; number?: string }[] = [];

    const flushList = () => {
      if (currentList.length > 0) {
        blocks.push({
          type: 'list',
          id: 'list-' + Math.random().toString(36).substr(2, 9),
          items: [...currentList]
        });
        currentList = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const line = rawLine.trim();

      if (!line) {
        flushList();
        continue;
      }

      // Header structures e.g. # title, ## title
      if (line.startsWith('#')) {
        flushList();
        const level = line.match(/^#+/)?.[0].length || 1;
        const text = line.replace(/^#+\s*/, '');
        blocks.push({
          type: 'header',
          id: 'header-' + i,
          text,
          level
        });
        continue;
      }

      // Callout quotes starting with >
      if (line.startsWith('>')) {
        flushList();
        const text = line.replace(/^>\s*/, '');
        blocks.push({
          type: 'callout',
          id: 'callout-' + i,
          text
        });
        continue;
      }

      // Divider rules
      if (line === '---' || line === '***' || line === '___') {
        flushList();
        blocks.push({
          type: 'divider',
          id: 'divider-' + i
        });
        continue;
      }

      // Bullet List Item starting with -, *, •
      const bulletMatch = line.match(/^[-*•]\s+(.*)/);
      if (bulletMatch) {
        currentList.push({ text: bulletMatch[1] });
        continue;
      }

      // Numbered List Item e.g., 1. task
      const numMatch = line.match(/^(\d+)[.-]\s+(.*)/);
      if (numMatch) {
        currentList.push({ text: numMatch[2], number: numMatch[1] });
        continue;
      }

      // Subheaders that end in colons and are reasonably short (e.g. "المهام العامة:")
      if (line.endsWith(':') && line.length < 80) {
        flushList();
        blocks.push({
          type: 'subheader',
          id: 'sub-' + i,
          text: line
        });
        continue;
      }

      // Special visual bullet lines starting with emojis
      const emojiBullet = ['🔹', '🔸', '▪', '▫', '✅', '✨', '📌', '⚙️', '🔍', '📋', '🎯', '🚀', '⭐', '✔️'];
      const hasEmojiBullet = emojiBullet.some(emoji => line.startsWith(emoji));
      if (hasEmojiBullet) {
        flushList();
        blocks.push({
          type: 'callout',
          id: 'callout-emoji-' + i,
          text: line
        });
        continue;
      }

      // Standalone sentences are simple paragraphs
      // If we are currently collecting a list, a normal paragraph ends the list collection
      flushList();
      blocks.push({
        type: 'paragraph',
        id: 'p-' + i,
        text: line
      });
    }

    flushList();
    return blocks;
  };

  const blocks = parseBlocks(content || '');

  // Dynamic icon selector based on task name or text context to make list items look highly responsive and thematic!
  const getListItemBadge = (text: string, index: number, isNumbered?: boolean, numStr?: string) => {
    if (isNumbered && numStr) {
      return (
        <span className="w-6.5 h-6.5 shrink-0 bg-blue-950 border border-blue-800/80 text-blue-400 font-extrabold text-xs sm:text-sm rounded-lg flex items-center justify-center font-mono">
          {numStr}
        </span>
      );
    }

    // Context analysis for beautiful custom badges
    const lowerText = text.toLowerCase();
    if (lowerText.includes('موظف') || lowerText.includes('كادر') || lowerText.includes('إداري') || lowerText.includes('توظيف')) {
      return <Briefcase className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />;
    }
    if (lowerText.includes('أمن') || lowerText.includes('حماية') || lowerText.includes('صلاحية') || lowerText.includes('إشراف')) {
      return <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />;
    }
    if (lowerText.includes('إحصاء') || lowerText.includes('تقييم') || lowerText.includes('دراسة') || lowerText.includes('تقرير')) {
      return <Activity className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />;
    }
    if (lowerText.includes('هدف') || lowerText.includes('رؤية') || lowerText.includes('غاية') || lowerText.includes('خطة')) {
      return <Target className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />;
    }

    // Fallback checks
    const indexBadges = [
      <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />,
      <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />,
      <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />,
      <FileText className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />,
    ];

    return indexBadges[index % indexBadges.length];
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* 1. Gorgeous Page Banner Block */}
      <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        {/* Glowing backgrounds */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/5 blur-[120px] rounded-full pointer-events-none" />
        
        {/* Dynamic header visual strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-l from-blue-500 via-cyan-400 to-emerald-500 rounded-t-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950/40 border border-blue-900/30 text-blue-400 text-3xs font-extrabold uppercase tracking-wider font-sans">
              <Sparkles className="w-3.5 h-3.5" />
              <span>صفحة بوابة معتمدة ورسمية 🌟</span>
            </div>
            
            <h1 
              className="text-2xl sm:text-3.5xl font-black text-white tracking-tight leading-tight"
              style={{ color: titleColor || undefined }}
            >
              {title}
            </h1>
            
            <p 
              className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed max-w-2xl"
              style={{ color: descriptionColor || undefined }}
            >
              {description || 'مستند توثيقي وتنظيمي متكامل للعمليات والأدوار الموكلة للقسم تكنولوجياً وأكاديمياً.'}
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-2 bg-slate-950/30 border border-slate-850/80 px-4.5 py-3 rounded-2xl shrink-0 self-end md:self-center">
            <ListChecks className="w-5.5 h-5.5 text-blue-400" />
            <div className="text-right">
              <span className="text-[10px] text-slate-500 block font-bold leading-none">حالة الوثيقة الأكاديمية</span>
              <span className="text-xs font-black text-emerald-400 mt-1 block">نشط ومعتمد رسمياً</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Structured Body Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-7 min-h-[400px]">
        {blocks.length === 0 ? (
          <div className="text-center py-16 text-slate-500 space-y-3">
            <FileText className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="font-extrabold text-sm sm:text-base text-slate-350">لا يوجد محتوى مضاف لهذه الصفحة حالياً.</p>
            <p className="text-3xs text-slate-500 font-semibold max-w-md mx-auto">يمكنك إثرائها بالنصوص وصياغة لوائح المهام بزيارة شريط ضبط البوابة في صفحة الإعدادات لتظهر هنا بنسق هيكلي متناسق.</p>
          </div>
        ) : (
          blocks.map((block) => {
            switch (block.type) {
              case 'header':
                return (
                  <div key={block.id} className="pt-4 pb-2 border-b border-slate-850/60">
                    <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-md bg-gradient-to-tr from-blue-600 to-cyan-400 rotate-45" />
                      <span>{block.text}</span>
                    </h2>
                  </div>
                );

              case 'subheader':
                return (
                  <div key={block.id} className="pt-3 pb-1 flex items-center gap-2">
                    <span className="w-1 h-5 rounded-full bg-blue-500 shrink-0" />
                    <h3 className="text-sm sm:text-base font-black text-slate-250 pr-1">
                      {block.text}
                    </h3>
                  </div>
                );

              case 'list':
                return (
                  <div key={block.id} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                    {block.items?.map((item, idx) => (
                      <div 
                        key={idx}
                        className="group bg-slate-950/40 border border-slate-850/80 hover:border-blue-500/25 hover:bg-slate-950/80 transition-all duration-300 p-4.5 rounded-2xl flex gap-3 items-start select-none shadow-sm hover:shadow-md hover:shadow-blue-500/1"
                      >
                        {getListItemBadge(item.text, idx, !!item.number, item.number)}
                        <div className="flex-1 space-y-1">
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-bold group-hover:text-white transition-colors">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                );

              case 'callout':
                return (
                  <div 
                    key={block.id} 
                    className="p-5 bg-blue-950/20 border-r-3 border-blue-500 rounded-l-2xl rounded-r-sm flex items-start gap-3.5 my-3"
                  >
                    <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-semibold">
                      {block.text}
                    </p>
                  </div>
                );

              case 'divider':
                return (
                  <div key={block.id} className="py-2">
                    <div className="h-px bg-gradient-to-l from-transparent via-slate-800 to-transparent w-full" />
                  </div>
                );

              case 'paragraph':
              default:
                return (
                  <p 
                    key={block.id} 
                    className="text-xs sm:text-sm text-slate-450 leading-relaxed font-semibold"
                  >
                    {block.text}
                  </p>
                );
            }
          })
        )}
      </div>
    </div>
  );
};
