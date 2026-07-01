import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Sparkles, 
  Flame, 
  ArrowUpRight, 
  Megaphone, 
  Activity 
} from 'lucide-react';
import { Announcement } from '../types';

interface AnnouncementsCarouselProps {
  announcements: Announcement[];
  onSelectAnnouncement: (ann: Announcement) => void;
  onNavigate: (view: string) => void;
}

export const AnnouncementsCarousel: React.FC<AnnouncementsCarouselProps> = ({
  announcements,
  onSelectAnnouncement,
  onNavigate
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Monitor element resizing to dynamically update width
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    resizeObserver.observe(containerRef.current);
    
    // Fallback measurement
    setContainerWidth(containerRef.current.clientWidth);

    return () => resizeObserver.disconnect();
  }, []);

  // Responsive logic to decide card limits
  useEffect(() => {
    const updateCount = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setVisibleCount(1);
      } else if (width < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const maxIndex = Math.max(0, announcements.length - visibleCount);

  // Safely limit slide index if content gets smaller or viewport changes
  useEffect(() => {
    if (slideIndex > maxIndex) {
      setSlideIndex(maxIndex);
    }
  }, [visibleCount, announcements.length, maxIndex, slideIndex]);

  const handleNext = () => {
    setSlideIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
  };

  // Autoplay setup with pause-on-hover
  useEffect(() => {
    if (isHovered || announcements.length <= visibleCount) return;
    const interval = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(interval);
  }, [slideIndex, isHovered, visibleCount, announcements.length]);

  const gap = 24; // gap-6
  const cardWidth = containerWidth > 0 
    ? (containerWidth - (visibleCount - 1) * gap) / visibleCount 
    : 300;

  // We are in Arab RTL Mode: Shifts the track to the right to reveal items hidden on left
  const translationX = slideIndex * (cardWidth + gap);

  // Swipe gesture handler
  const handleDragEnd = (_e: any, info: any) => {
    const threshold = 50;
    if (info.offset.x > threshold) {
      // Swipe right -> Previous slide in RTL
      handlePrev();
    } else if (info.offset.x < -threshold) {
      // Swipe left -> Next slide in RTL
      handleNext();
    }
  };

  return (
    <div className="space-y-4 pt-4 relative text-right font-sans" dir="rtl">
      <div 
        className="bg-indigo-950/15 backdrop-blur-xl border border-indigo-500/15 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Decorative backdrop gradients */}
        <div className="absolute top-0 left-1/3 w-80 h-40 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[350px] h-[150px] bg-indigo-500/3 blur-[90px] rounded-full pointer-events-none" />

        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-indigo-500/10 pb-5 mb-6 relative z-10 flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Megaphone className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-right">
              <h3 className="font-extrabold text-base sm:text-lg text-white select-none">الإعلانات والأخبار</h3>
              <p className="text-[10px] sm:text-xs text-slate-450 font-medium">آخر القرارات الرسمية المستجدة وصور الفعاليات الصادرة</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Publisher Route Action */}
            <button 
              onClick={() => onNavigate('announcements')}
              className="text-xs text-blue-400 hover:text-white font-extrabold transition-all duration-300 cursor-pointer flex items-center gap-1 bg-slate-900/60 hover:bg-blue-600 px-3.5 py-2 rounded-xl border border-indigo-550/20 hover:border-blue-500 shadow-md shadow-blue-500/5 hover:-translate-y-0.5 active:scale-95"
            >
              <span>إدارة الإعلانات ونشر جديد</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {/* Premium Arrow Navigation Controls */}
            {announcements.length > visibleCount && (
              <div className="flex items-center gap-1.5 bg-slate-900/40 p-1 rounded-xl border border-indigo-500/10">
                <button 
                  onClick={handlePrev}
                  className="p-1.5 bg-slate-950 hover:bg-blue-600 text-slate-450 hover:text-white rounded-lg transition-all cursor-pointer border border-indigo-500/10 hover:border-blue-500 shadow-3xs active:scale-90"
                  title="الإعلان السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleNext}
                  className="p-1.5 bg-slate-950 hover:bg-blue-600 text-slate-450 hover:text-white rounded-lg transition-all cursor-pointer border border-indigo-500/10 hover:border-blue-500 shadow-3xs active:scale-90"
                  title="الإعلان التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {announcements.length === 0 ? (
          <div className="bg-slate-950/40 rounded-2xl p-12 border border-dashed border-indigo-500/10 text-center space-y-2 relative z-10">
            <Activity className="w-10 h-10 text-slate-600 mx-auto animate-pulse" />
            <p className="text-xs text-slate-400 font-bold leading-relaxed">لا توجد كتب إعلانية أو تفاصيل أخبار منشورة بالقسم.</p>
          </div>
        ) : (
          <div className="relative z-10 space-y-6">
            
            {/* Slider Outer Viewport (Masks overflowing content) */}
            <div 
              ref={containerRef}
              className="w-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
            >
              <motion.div 
                className="flex"
                style={{ gap: `${gap}px` }}
                animate={{ x: translationX }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDragEnd={handleDragEnd}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              >
                {announcements.map((ann, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <motion.div
                      key={ann.id || idx}
                      style={{ 
                        width: cardWidth,
                        flexShrink: 0
                      }}
                      whileHover={{ y: -6 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      onClick={() => onSelectAnnouncement(ann)}
                      className="group bg-indigo-950/25 backdrop-blur-xl rounded-2xl border border-indigo-500/15 hover:border-blue-500/35 hover:bg-indigo-950/45 p-4 transition-all duration-300 shadow-lg flex flex-col justify-between cursor-pointer select-none h-[420px]"
                    >
                      <div className="space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          {/* Card Image Cover with Date badge overlay */}
                          {ann.imageUrl ? (
                            <div className="relative w-full h-44 rounded-xl overflow-hidden border border-indigo-500/10 bg-[#02050c]">
                              <img 
                                src={ann.imageUrl} 
                                alt={ann.title} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                              />
                              <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-slate-950/90 px-2 py-0.5 rounded-md border border-indigo-550/20 text-[9px] font-bold text-slate-300 font-mono">
                                <Calendar className="w-3 h-3 text-blue-405" />
                                <span>{ann.date}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-44 rounded-xl bg-[#02050c] border border-indigo-500/10 flex flex-col items-center justify-center text-slate-500 gap-2">
                              <Sparkles className="w-7 h-7 text-slate-600 animate-pulse" />
                              <span className="text-[10px] text-slate-500 font-bold">لا تتوفر وسائط إضافية</span>
                              <div className="text-[9px] font-mono text-slate-500">{ann.date}</div>
                            </div>
                          )}

                          <div className="space-y-1.5 text-right mt-3">
                            {/* Meta Tags Details */}
                            <div className="flex items-center justify-between gap-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                                ann.category === 'students' ? 'bg-blue-950 text-blue-404 border border-blue-900/30' :
                                ann.category === 'staff' ? 'bg-purple-950/80 text-purple-404 border border-purple-900/30' :
                                'bg-slate-900 text-slate-400 border border-slate-800'
                              }`}>
                                {ann.category === 'students' ? 'موجه للطلبة' : ann.category === 'staff' ? 'موجه للتدريسيين' : 'عام ومفتوح'}
                              </span>
                              {isFirst && (
                                <span className="flex items-center gap-1 text-[9px] font-black text-rose-400 bg-rose-950/20 px-2 py-0.5 rounded border border-rose-900/30">
                                  <Flame className="w-3 h-3 animate-bounce text-rose-500" />
                                  <span>مهم جداً</span>
                                </span>
                              )}
                            </div>

                            <h4 className="font-extrabold text-sm text-[13.5px] text-slate-100 group-hover:text-blue-400 transition-all duration-300 line-clamp-1 leading-snug">
                              {ann.title}
                            </h4>
                            <p className="text-xs text-slate-350 group-hover:text-slate-200 transition-colors line-clamp-3 leading-relaxed font-sans text-justify">
                              {ann.content}
                            </p>
                          </div>
                        </div>

                        {/* Detail CTA and author */}
                        <div className="pt-3 border-t border-indigo-500/10 flex items-center justify-between">
                          <span className="text-[10px] text-slate-500 font-medium">الناشر: تكنولوجيا المعلومات</span>
                          <div className="text-blue-405 group-hover:text-blue-300 font-extrabold text-2xs flex items-center gap-1 transition-colors">
                            <span>قراءة كامل التفاصيل</span>
                            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>

            {/* Slide Indicators Navigation / Indicators (Interactive Dots) */}
            {announcements.length > visibleCount && (
              <div className="flex items-center justify-center gap-1.5 pt-2 relative z-10">
                {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                  <button 
                    key={i}
                    onClick={() => setSlideIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      slideIndex === i 
                        ? 'bg-blue-500 w-6' 
                        : 'bg-indigo-950 text-slate-600 hover:bg-indigo-900 w-1.5'
                    }`}
                    title={`الذهاب للشريحة رقم ${i + 1}`}
                  />
                ))}
              </div>
            )}
            
          </div>
        )}
      </div>
    </div>
  );
};
