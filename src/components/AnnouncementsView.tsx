import React, { useState } from 'react';
import { Announcement, SiteSettings } from '../types';
import { 
  Megaphone, 
  Trash2, 
  Plus, 
  Calendar, 
  Eye, 
  Activity, 
  MessageSquare, 
  Camera,
  Check,
  Upload,
  Link,
  Facebook,
  Instagram
} from 'lucide-react';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'date'> & { date?: string }) => void;
  onDeleteAnnouncement: (id: string) => void;
  onEditAnnouncement?: (id: string, updatedFields: Partial<Announcement>) => void;
  isVisitor?: boolean;
  settings?: SiteSettings;
}

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'news':
    case 'خبر':
      return 'خبر';
    case 'announcement':
    case 'إعلان':
    case 'اعلان':
      return 'إعلان';
    case 'activity':
    case 'فعالية':
      return 'فعالية';
    case 'students':
      return 'للطلُاب (سابق)';
    case 'staff':
      return 'للتدريسيين (سابق)';
    case 'general':
      return 'عام (سابق)';
    default:
      return category || 'إعلان';
  }
};

const getCategoryStyles = (category: string) => {
  switch (category) {
    case 'news':
    case 'خبر':
      return 'bg-blue-50 text-blue-700 border-blue-100';
    case 'activity':
    case 'فعالية':
      return 'bg-amber-50 text-amber-700 border-amber-100';
    case 'announcement':
    case 'إعلان':
    case 'اعلان':
      return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    default:
      return 'bg-slate-50 text-slate-700 border border-slate-100';
  }
};

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  announcements,
  onAddAnnouncement,
  onDeleteAnnouncement,
  onEditAnnouncement,
  isVisitor = false,
  settings
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  const today = new Date().toISOString().split('T')[0];

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<string>('announcement');
  const [imageUrl, setImageUrl] = useState('');
  const [customDate, setCustomDate] = useState(today);
  const [facebookUrl, setFacebookUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<string>('announcement');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editFacebookUrl, setEditFacebookUrl] = useState('');
  const [editInstagramUrl, setEditInstagramUrl] = useState('');

  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      alert('الرجاء التأكد من ملء العنوان والمضمون والمتابعة');
      return;
    }
    onAddAnnouncement({
      title,
      content,
      category,
      date: customDate,
      imageUrl: imageUrl || undefined,
      facebookUrl: facebookUrl || undefined,
      instagramUrl: instagramUrl || undefined
    });

    // Reset Form
    setTitle('');
    setContent('');
    setCategory('announcement');
    setImageUrl('');
    setFacebookUrl('');
    setInstagramUrl('');
    setCustomDate(today);
    setShowAddForm(false);
  };

  const startEditing = (ann: Announcement) => {
    setEditTitle(ann.title);
    setEditContent(ann.content);
    setEditCategory(ann.category);
    setEditImageUrl(ann.imageUrl || '');
    setEditDate(ann.date || today);
    setEditFacebookUrl(ann.facebookUrl || '');
    setEditInstagramUrl(ann.instagramUrl || '');
    setIsEditing(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAnnouncement) return;
    if (onEditAnnouncement) {
      onEditAnnouncement(selectedAnnouncement.id, {
        title: editTitle,
        content: editContent,
        category: editCategory,
        date: editDate,
        imageUrl: editImageUrl || undefined,
        facebookUrl: editFacebookUrl || undefined,
        instagramUrl: editInstagramUrl || undefined
      });
      setSelectedAnnouncement({
        ...selectedAnnouncement,
        title: editTitle,
        content: editContent,
        category: editCategory,
        date: editDate,
        imageUrl: editImageUrl || undefined,
        facebookUrl: editFacebookUrl || undefined,
        instagramUrl: editInstagramUrl || undefined
      });
    }
    setIsEditing(false);
    alert('تم تعديل وحفظ بيانات التبليغ بنجاح في قاعدة البيانات.');
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 
            className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans"
            style={{ color: settings?.pageCustomizations?.['announcements']?.titleColor || undefined }}
          >
            {settings?.pageCustomizations?.['announcements']?.title || 'بوابة التبليغات والإعلانات الأكاديمية'}
          </h2>
          <p 
            className="text-xs sm:text-sm text-gray-500 font-medium"
            style={{ color: settings?.pageCustomizations?.['announcements']?.descriptionColor || undefined }}
          >
            {settings?.pageCustomizations?.['announcements']?.description || 'توجيه وتبليغ وإعلان كافة الأخبار، الامتحانات، الجداول، والقرارات الرسمية الصادرة من عمادة كلية الهدى الجامعة ورئيس القسم.'}
          </p>
        </div>
        
        <div>
          {isVisitor ? (
            <div className="bg-amber-100/80 border border-amber-200 px-4 py-2 rounded-xl text-amber-800 text-xs font-bold leading-relaxed flex items-center gap-1.5 font-sans">
              <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
              <span>الوضع للقراءة فقط للزوار</span>
            </div>
          ) : (
            !showAddForm ? (
              <button 
                id="show-announcement-form-btn"
                onClick={() => { setShowAddForm(true); setSelectedAnnouncement(null); }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>نشر تبليغ أو تذكير جديد</span>
              </button>
            ) : (
              <button 
                onClick={() => setShowAddForm(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors cursor-pointer"
              >
                إلغاء النشر
              </button>
            )
          )}
        </div>
      </div>

      {/* Advanced Quick Form input to Publish a Bulletin */}
      {showAddForm && (
        <div className="bg-white text-slate-900 rounded-2xl p-6 border border-emerald-100 shadow-md">
          <h3 className="font-extrabold text-sm sm:text-base text-gray-800 pb-3 border-b border-gray-50 mb-5">
            تحرير ونشر تعميم إداري جديد
          </h3>

          <form onSubmit={handleAnnouncementSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Title */}
            <div className="flex flex-col gap-1.5 md:col-span-3">
              <label className="text-xs font-bold text-gray-700">عنوان التبليغ أو التوجيه الرئيسي *</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="مثال: تبليغ هام بخصوص الزي الموحد والمباشرة العملية" 
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white"
                required
              />
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs font-bold text-gray-700">النوع</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white"
              >
                <option value="news">خبر</option>
                <option value="announcement">اعلان</option>
                <option value="activity">فعالية</option>
              </select>
            </div>

            {/* Custom Date Selection */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-gray-700">تاريخ التبليغ أو الخبر *</label>
              <input 
                type="date" 
                value={customDate} 
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white"
                required
              />
            </div>

            {/* Image Attachment (File upload or direct URL) */}
            <div className="flex flex-col gap-2 md:col-span-3 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <label className="text-xs font-bold text-gray-700 block">إرفاق صورة الخبر التوضيحية (اختياري)</label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Local File Selector */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 block">رفع ملف صورة من جهازك:</span>
                  <label className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-gray-200 hover:bg-slate-50 rounded-lg cursor-pointer transition-all text-xs">
                    <Upload className="w-4 h-4 text-emerald-600 animate-pulse" />
                    <span>اختر ملف صورة للخبر</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setImageUrl(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                      className="hidden" 
                    />
                  </label>
                </div>

                {/* Online URL input */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 block">أو عبر وضع رابط صورة مباشر:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-gray-400 shrink-0"><Link className="w-3.5 h-3.5" /></span>
                    <input 
                      type="text" 
                      value={imageUrl.startsWith('data:') ? '' : imageUrl} 
                      onChange={(e) => setImageUrl(e.target.value)} 
                      placeholder="أو الصق رابط الصورة المباشر هنا..." 
                      className="w-full text-xs px-2.5 py-2 bg-white border border-gray-200 rounded-md focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {imageUrl && (
                <div className="flex items-center gap-2 pt-2 bg-white/60 p-2 rounded-lg border border-slate-100">
                  <span className="text-2xs text-gray-400 font-semibold">الصورة المرفقة الحالية:</span>
                  <img 
                    src={imageUrl} 
                    alt="Upload preview" 
                    referrerPolicy="no-referrer"
                    className="h-10 w-16 object-cover rounded border border-gray-200 shadow-sm" 
                  />
                  <button 
                    type="button" 
                    onClick={() => setImageUrl('')}
                    className="text-2xs text-red-600 hover:underline font-bold"
                  >
                    إلغاء إرفاق الصورة
                  </button>
                </div>
              )}
            </div>

            {/* Social Links (Facebook & Instagram) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:col-span-3 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 justify-end">
                  <span>رابط منشور الخبر على فيسبوك (اختياري)</span>
                  <Facebook className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                </label>
                <input 
                  type="url" 
                  value={facebookUrl} 
                  onChange={(e) => setFacebookUrl(e.target.value)} 
                  placeholder="https://facebook.com/..." 
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none placeholder-gray-400 font-sans"
                  dir="ltr"
                />
              </div>

              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5 justify-end">
                  <span>رابط منشور الخبر على انستغرام (اختياري)</span>
                  <Instagram className="w-3.5 h-3.5 text-pink-600 shrink-0" />
                </label>
                <input 
                  type="url" 
                  value={instagramUrl} 
                  onChange={(e) => setInstagramUrl(e.target.value)} 
                  placeholder="https://instagram.com/..." 
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none placeholder-gray-400 font-sans"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Mضمون */}
            <div className="flex flex-col gap-1.5 md:col-span-3">
              <label className="text-xs font-bold text-gray-700">نص ومضمون التبليغ التفصيلي الكلي *</label>
              <textarea 
                rows={5} 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                placeholder="اكتب كامل التوجيهات والتفاصيل والشروط بأسلوب أكاديمي دقيق..." 
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white"
                required
              />
            </div>

            <button 
              type="submit" 
              className="md:col-span-3 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              بث ونشر التبليغ فوراً على لوحة الإعلانات العامة
            </button>
          </form>
        </div>
      )}

      {/* Main split layout view (List on right, details on left) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RIGHT: List of bulletin cards */}
        <div className="lg:col-span-2 space-y-4 text-slate-900">
          {announcements.length === 0 ? (
            <div className="bg-white text-slate-800 p-10 text-center text-gray-400 rounded-2xl border border-gray-100 shadow-2xs">
              لا توجد حالياً أي تبليغات منشورة على بوابة القسم.
            </div>
          ) : (
            announcements.map((ann) => (
              <div 
                key={ann.id}
                onClick={() => { setSelectedAnnouncement(ann); setIsEditing(false); }}
                className={`p-4 sm:p-5 bg-white text-slate-900 border rounded-2xl hover:border-emerald-300 transition-all cursor-pointer flex gap-4 items-start ${
                  selectedAnnouncement?.id === ann.id ? 'border-emerald-500 shadow-xs ring-1 ring-emerald-500' : 'border-gray-100 shadow-2xs'
                }`}
              >
                {ann.imageUrl ? (
                  <img 
                    src={ann.imageUrl} 
                    alt={ann.title} 
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0 border border-gray-100"
                  />
                ) : (
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0 select-none">
                    <Megaphone className="w-8 h-8" />
                  </div>
                )}

                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1 font-bold">
                      <Calendar className="w-3.5 h-3.5 text-gray-300" />
                      <span>{ann.date}</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getCategoryStyles(ann.category)}`}>
                      {getCategoryLabel(ann.category)}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-xs sm:text-sm text-gray-900 leading-snug line-clamp-2">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                    {ann.content}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-50 text-[10px] text-slate-400 font-bold">
                    <span>اضغط للمطالعة والتحرير</span>
                    {!isVisitor && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDeleteAnnouncement(ann.id); }}
                        className="p-1 rounded-md text-red-500 hover:bg-red-50 hover:text-red-700 transition"
                        title="حذف هذا التبليغ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* LEFT: Bulletin reader / Detail pane */}
        <div className="bg-white text-slate-900 rounded-2xl p-5 border border-gray-100 shadow-2xs h-fit space-y-5">
          {selectedAnnouncement ? (
            isEditing ? (
              <form onSubmit={handleEditSubmit} className="space-y-4 text-right" dir="rtl">
                <div className="flex items-center justify-between pb-2 border-b">
                  <span className="text-xs font-extrabold text-gray-800">تعديل التبليغ الأكاديمي</span>
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)}
                    className="text-2xs text-gray-400 hover:underline"
                  >
                    إلغاء
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600">عنوان التبليغ الرئيسي *</label>
                  <input 
                    type="text" 
                    value={editTitle} 
                    onChange={(e) => setEditTitle(e.target.value)} 
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600">النوع *</label>
                  <select 
                    value={editCategory} 
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900 font-sans"
                  >
                    <option value="news">خبر</option>
                    <option value="announcement">اعلان</option>
                    <option value="activity">فعالية</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600">التاريخ *</label>
                  <input 
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600">رابط مباشر لصورة الخبر (إن وجد)</label>
                  <input 
                    type="text" 
                    value={editImageUrl} 
                    onChange={(e) => setEditImageUrl(e.target.value)} 
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900 text-left font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1">
                    <span>رابط الخبر على فيسبوك (اختياري)</span>
                    <Facebook className="w-3 h-3 text-blue-600" />
                  </label>
                  <input 
                    type="url" 
                    value={editFacebookUrl} 
                    onChange={(e) => setEditFacebookUrl(e.target.value)} 
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900 text-left font-sans"
                    placeholder="https://facebook.com/..."
                    dir="ltr"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1">
                    <span>رابط الخبر على انستغرام (اختياري)</span>
                    <Instagram className="w-3 h-3 text-pink-600" />
                  </label>
                  <input 
                    type="url" 
                    value={editInstagramUrl} 
                    onChange={(e) => setEditInstagramUrl(e.target.value)} 
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900 text-left font-sans"
                    placeholder="https://instagram.com/..."
                    dir="ltr"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-gray-600">المضمون التعميمي بالتفصيل *</label>
                  <textarea 
                    rows={7}
                    value={editContent} 
                    onChange={(e) => setEditContent(e.target.value)} 
                    className="w-full text-xs px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-lg text-slate-900 text-justify font-sans"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm cursor-pointer"
                >
                  حفظ وتطبيق التعديلات
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-50">
                  <span className="text-[10px] text-gray-400 font-mono">تفاصيل التبليغ الأكاديمي</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryStyles(selectedAnnouncement.category)}`}>
                    {getCategoryLabel(selectedAnnouncement.category)}
                  </span>
                </div>

                {selectedAnnouncement.imageUrl && (
                  <img 
                    src={selectedAnnouncement.imageUrl} 
                    alt={selectedAnnouncement.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover rounded-xl border border-gray-100"
                  />
                )}

                <h3 className="font-extrabold text-sm sm:text-base text-gray-900 leading-snug">
                  {selectedAnnouncement.title}
                </h3>

                <div className="text-xs text-gray-400 font-mono py-1 flex items-center gap-1 font-bold">
                  <Calendar className="w-3.5 h-3.5 text-gray-300" />
                  <span>تاريخ النشر الرسمي: {selectedAnnouncement.date}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/50 text-xs sm:text-sm text-gray-700 leading-relaxed text-justify whitespace-pre-wrap font-sans">
                  {selectedAnnouncement.content}
                </div>

                {(selectedAnnouncement.facebookUrl || selectedAnnouncement.instagramUrl) && (
                  <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-right">
                    <span className="text-[10px] font-bold text-gray-500">تابع هذا التبليغ على منصات التواصل الرسمية:</span>
                    <div className="flex items-center gap-2">
                      {selectedAnnouncement.facebookUrl && (
                        <a 
                          href={selectedAnnouncement.facebookUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 text-blue-600 rounded-md transition duration-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer select-none"
                          title="منشور فيسبوك"
                        >
                          <Facebook className="w-3 h-3 text-blue-600" />
                          <span>فيسبوك</span>
                        </a>
                      )}
                      {selectedAnnouncement.instagramUrl && (
                        <a 
                          href={selectedAnnouncement.instagramUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-2 py-1 bg-pink-600/10 hover:bg-pink-600/20 border border-pink-500/20 text-pink-600 rounded-md transition duration-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer select-none"
                          title="منشور انستغرام"
                        >
                          <Instagram className="w-3 h-3 text-pink-600" />
                          <span>انستغرام</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-gray-50 pt-2 text-[11px] text-gray-400 font-bold">
                  {!isVisitor && (
                    <button 
                      onClick={() => startEditing(selectedAnnouncement)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-md cursor-pointer transition"
                    >
                      تعديل التبليغ
                    </button>
                  )}
                  <div className="flex items-center gap-1">
                    <span>توقيع شعبة العلاقات العامة بالقسم</span>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="py-16 text-center text-gray-400 flex flex-col items-center justify-center gap-3">
              <MessageSquare className="w-10 h-10 text-gray-300 stroke-1" />
              <p className="text-xs max-w-xs font-semibold leading-relaxed">
                حدد أحد الأخبار أو التبليغات المنشورة من القائمة لعرض تفاصيلها ونصوصها التوجيهية الكاملة في هذه القارئ الإداري.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
