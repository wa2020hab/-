import React, { useState, useRef } from 'react';
import { StaffMember, SiteSettings } from '../types';
import { 
  Users, 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  Trash2, 
  FolderEdit, 
  Check, 
  X, 
  Upload, 
  Sparkles, 
  User,
  Image as ImageIcon
} from 'lucide-react';

interface StaffViewProps {
  staffList: StaffMember[];
  onAddStaff: (member: Omit<StaffMember, 'id' | 'hireDate'>) => void;
  onDeleteStaff: (id: string) => void;
  onEditStaff?: (id: string, updated: Partial<StaffMember>) => void;
  isVisitor?: boolean;
  settings?: SiteSettings;
}

export const StaffView: React.FC<StaffViewProps> = ({
  staffList,
  onAddStaff,
  onDeleteStaff,
  onEditStaff,
  isVisitor = false,
  settings
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [title, setTitle] = useState(''); // الصفة (manual text write-up)
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Edit popups State
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editDragActive, setEditDragActive] = useState(false);

  // File Input Refs
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Parse files to Base64
  const handlePhotoFile = (file: File, isEdit: boolean) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('يرجى اختيار ملف صورة صالح (png, jpg, jpeg, webp)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Str = e.target?.result as string;
      if (isEdit) {
        setEditImageUrl(base64Str);
      } else {
        setImageUrl(base64Str);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent, isActive: boolean, isEdit: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEdit) {
      setEditDragActive(isActive);
    } else {
      setDragActive(isActive);
    }
  };

  const handleDrop = (e: React.DragEvent, isEdit: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (isEdit) {
      setEditDragActive(false);
    } else {
      setDragActive(false);
    }
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoFile(e.dataTransfer.files[0], isEdit);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    if (e.target.files && e.target.files[0]) {
      handlePhotoFile(e.target.files[0], isEdit);
    }
  };

  // Submission handler
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('الرجاء إدخال الاسم بالكامل');
      return;
    }
    if (!title.trim()) {
      alert('الرجاء إدخال الصفة أو المسمى الوظيفي');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      alert('الرجاء إدخال بريد إلكتروني رسمي صحيح');
      return;
    }

    // Call onAddStaff with the collected fields and default dummy fields for the remaining system properties
    onAddStaff({
      name,
      title, // الصفة
      email,
      phone: phone || '',
      imageUrl: imageUrl || undefined,
      specialty: '', // Dummy value
      scientificRank: 'assistant_lecturer', // Dummy default
      publicationsCount: 0 // Dummy default
    });

    // Reset Form
    setName('');
    setTitle('');
    setEmail('');
    setPhone('');
    setImageUrl('');
    setShowAddForm(false);
  };

  const startEditing = (member: StaffMember) => {
    setEditingMember(member);
    setEditName(member.name);
    setEditTitle(member.title);
    setEditEmail(member.email);
    setEditPhone(member.phone || '');
    setEditImageUrl(member.imageUrl || '');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    if (!editName.trim() || !editTitle.trim()) {
      alert('يرجى إكمال الحقول الإلزامية');
      return;
    }

    if (onEditStaff) {
      onEditStaff(editingMember.id, {
        name: editName,
        title: editTitle, // الصفة
        email: editEmail,
        phone: editPhone,
        imageUrl: editImageUrl || undefined
      });
    }
    setEditingMember(null);
  };

  // Filter list by simple text search matching Name and Title(الصفة) and Email
  const filteredStaff = staffList.filter(member => {
    const query = searchQuery.toLowerCase();
    return member.name.toLowerCase().includes(query) || 
           member.title.toLowerCase().includes(query) ||
           member.email.toLowerCase().includes(query);
  });

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-right font-sans text-slate-100" dir="rtl">
      
      {/* Title Header with Glowing Identity Alignment */}
      <div className="text-center space-y-3 pb-6 border-b border-indigo-950 relative">
        <div className="absolute -top-10 left-1/3 w-64 h-32 bg-blue-500/10 blur-[90px] rounded-full pointer-events-none" />
        
        <h2 
          className="text-2xl sm:text-3xl font-black text-white leading-tight font-sans"
          style={{ color: settings?.pageCustomizations?.['staff']?.titleColor || undefined }}
        >
          {settings?.pageCustomizations?.['staff']?.title || 'ملاكار الكادر الوظيفي والأكاديمي'}
        </h2>
        <p 
          className="text-xs sm:text-sm text-slate-400 font-medium max-w-2xl mx-auto"
          style={{ color: settings?.pageCustomizations?.['staff']?.descriptionColor || undefined }}
        >
          {settings?.pageCustomizations?.['staff']?.description || 'المنصة الرسمية المعتمدة لعرض وتنظيم بيانات وبطاقات تواصل كوادر الهيئة الإدارية والأكاديمية'}
        </p>

        {/* Action button in header */}
        <div className="pt-4 flex items-center justify-center gap-3">
          {isVisitor ? (
            <div className="bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl text-amber-500 text-xs font-bold leading-relaxed flex items-center gap-1.5 font-sans">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>الوضع للقراءة فقط للزوار</span>
            </div>
          ) : (
            !showAddForm ? (
              <button 
                id="show-add-staff-form-btn"
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl text-xs transition-all shadow-lg shadow-blue-500/10 cursor-pointer hover:-translate-y-0.5"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة عضو ملاك جديد</span>
              </button>
            ) : (
              <button 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 transition-colors cursor-pointer"
              >
                إلغاء وإغلاق الاستمارة
              </button>
            )
          )}
        </div>
      </div>

      {/* Adding form containing requested fields cleanly */}
      {showAddForm && (
        <div className="bg-indigo-950/25 backdrop-blur-xl text-white rounded-3xl p-6 md:p-8 border border-indigo-500/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none" />
          
          <h3 className="font-black text-sm sm:text-base text-slate-100 pb-3 border-b border-slate-900 mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-550" />
            <span>تسجيل عضو كادر جديد لقسم تقنيات هندسة الحاسوب</span>
          </h3>

          <form onSubmit={handleAddSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">الاسم الكامل (الثلاثي واللقب) *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="مثال: د. مصطفى رعد السلامي" 
                  className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950/80 border border-slate-850 rounded-xl focus:border-blue-500/70 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all text-white placeholder-slate-600"
                  required
                />
              </div>

              {/* Title (الصفة - written manually) */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">الصفة (تكتب يدوياً) *</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="مثال: مقرر الشعبة الإدارية والتقنية، مدرس أول" 
                  className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950/80 border border-slate-850 rounded-xl focus:border-blue-500/70 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all text-white placeholder-slate-600"
                  required
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">البريد الإلكتروني الرسمي *</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="example@uoalhuda.edu.iq" 
                  className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950/80 border border-slate-850 rounded-xl focus:border-blue-500/70 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all text-white placeholder-slate-600 text-left font-mono"
                  required
                />
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">رقم الهاتف الفعال</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  placeholder="مثال: +964 770 000 0000" 
                  className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950/80 border border-slate-850 rounded-xl focus:border-blue-500/70 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all text-white placeholder-slate-600 text-left font-mono"
                />
              </div>

            </div>

            {/* Photo: Link or Upload File */}
            <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-5 space-y-4">
              <label className="text-xs font-bold text-slate-300 block">صورة الشخص (أدخل رابطاً مباشراً أو ارفع ملفاً)</label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. URL Path */}
                <div className="flex flex-col gap-2">
                  <span className="text-3xs text-slate-400 font-bold block">إدخال كرابط مباشر / URL:</span>
                  <input 
                    type="text" 
                    value={imageUrl} 
                    onChange={(e) => setImageUrl(e.target.value)} 
                    placeholder="https://example.com/photo.jpg" 
                    className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-950/80 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-left font-mono"
                  />
                  <span className="text-3xs text-slate-500">في حالة لصق رابط الويب تظهر مباشرة بالهوية والبطاقة الدراسية.</span>
                </div>

                {/* 2. Drag/Drop File Upload */}
                <div className="flex flex-col gap-2">
                  <span className="text-3xs text-slate-400 font-bold block bg-transparent">تحميل كملف مرفق:</span>
                  
                  <div 
                    onDragEnter={(e) => handleDrag(e, true, false)}
                    onDragOver={(e) => handleDrag(e, true, false)}
                    onDragLeave={(e) => handleDrag(e, false, false)}
                    onDrop={(e) => handleDrop(e, false)}
                    onClick={() => addFileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                      dragActive 
                        ? 'border-blue-500 bg-blue-500/5 text-blue-400' 
                        : imageUrl && imageUrl.startsWith('data:') 
                          ? 'border-emerald-500/40 bg-emerald-500/2 text-emerald-400' 
                          : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <input 
                      ref={addFileInputRef}
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, false)}
                      className="hidden" 
                    />
                    
                    {imageUrl && imageUrl.startsWith('data:') ? (
                      <>
                        <Check className="w-5 h-5 text-emerald-400" />
                        <span className="text-3xs font-extrabold text-emerald-300 block text-center">تم إرفاق ملف الهوية وحفظه محلياً بنجاح</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span className="text-3xs font-medium block text-center">اسحب الصورة وأفلتها هنا أو انقر لاختيار ملف</span>
                      </>
                    )}
                  </div>
                </div>

              </div>

              {imageUrl && (
                <div className="pt-3 border-t border-slate-900 flex items-center gap-3">
                  <span className="text-3xs font-black text-slate-400">معاينة الصورة المرفقة:</span>
                  <img 
                    src={imageUrl} 
                    alt="معاينة الملاك" 
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 object-cover rounded-lg border border-slate-800"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="mr-auto text-2xs font-extrabold text-rose-500 hover:underline cursor-pointer"
                  >
                    إلغاء الصورة مرفق ✕
                  </button>
                </div>
              )}
            </div>

            {/* Sumitting controls */}
            <div className="pt-2">
              <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/15 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>تسجيل وتعميم التدريسي وعضو الكادر</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Interactive Quick Search */}
      <div className="bg-indigo-950/20 backdrop-blur-xl rounded-2xl p-4 border border-indigo-500/15 shadow-xl flex items-center relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-32 h-16 bg-blue-500/3 blur-xl pointer-events-none" />
        <div className="relative w-full">
          <input 
            id="staff-search-input"
            type="text" 
            placeholder="ابحث سريعا عن عضو ملاك بالاسم، الصفة الوظيفية، البريد..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs sm:text-sm pl-4 pr-11 py-3 bg-slate-950 border border-slate-850 text-right rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
          />
          <Search className="w-4 h-4 text-slate-500 absolute right-4 top-3.5" />
        </div>
      </div>

      {/* Grid of beautifully designed Profiles / Cards (Sleek Space slate/dark blue layout) */}
      {filteredStaff.length === 0 ? (
        <div className="bg-indigo-950/20 backdrop-blur-xl text-slate-400 p-12 text-center text-xs rounded-2xl border border-indigo-500/15">
          لم يتم العثور على أي كوادر مطابقة لخيارات البحث المذكورة.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStaff.map((member) => (
            <div 
              key={member.id} 
              className="bg-indigo-950/20 backdrop-blur-xl text-white rounded-3xl border border-indigo-500/15 shadow-md hover:border-blue-500/35 transition-all duration-300 flex flex-col justify-between overflow-hidden relative group"
            >
              {/* Blur gradient accent inside individual profile cards */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-blue-600/2 blur-2xl rounded-full pointer-events-none transition-all group-hover:bg-blue-600/5" />

              <div className="p-6 space-y-4 relative z-10">
                
                {/* Visual Avatar block next to Title name */}
                <div className="flex items-center gap-4">
                  {member.imageUrl ? (
                    <div className="relative shrink-0">
                      <img 
                        src={member.imageUrl} 
                        alt={member.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-800 bg-slate-900 transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#040815]" title="نشط ومثبت" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-blue-950/30 border border-blue-500/10 flex items-center justify-center text-blue-455 shrink-0 select-none relative transition-transform duration-300 group-hover:scale-105">
                      <User className="w-6 h-6 text-blue-400" />
                      <div className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#040815]" />
                    </div>
                  )}

                  <div className="flex-1 space-y-1 text-right min-w-0">
                    <h3 className="font-extrabold text-sm sm:text-base text-white font-sans leading-snug truncate">
                      {member.name}
                    </h3>
                    <p className="text-2xs sm:text-xs text-blue-400 font-bold leading-normal bg-blue-500/5 px-2 py-0.5 rounded-lg border border-blue-500/10 w-fit truncate">
                      {member.title}
                    </p>
                  </div>
                </div>

                {/* Instant contacts links Details in high-polish dark boxes */}
                <div className="space-y-2 text-[11px] text-slate-300 font-semibold bg-slate-950/65 p-3.5 rounded-2xl border border-slate-900/80">
                  <a 
                    href={`mailto:${member.email}`}
                    className="flex items-center gap-2.5 hover:text-blue-400 transition-colors truncate block"
                    title="إرسال بريد الكتروني"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="font-mono text-[10.5px] truncate select-all">{member.email}</span>
                  </a>
                  
                  {member.phone ? (
                    <a 
                      href={`tel:${member.phone}`}
                      className="flex items-center gap-2.5 hover:text-blue-450 transition-colors block"
                      title="المكالمة السريعة"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="font-mono text-[10.5px] select-all">{member.phone}</span>
                    </a>
                  ) : (
                    <div className="flex items-center gap-2.5 text-slate-600 block">
                      <Phone className="w-3.5 h-3.5 text-slate-800 shrink-0" />
                      <span className="font-sans text-[10px] italic">رقم الهاتف غير متاح</span>
                    </div>
                  )}
                </div>

              </div>

              {/* Action tools footer only for authorized supervisors */}
              <div className="px-6 py-3.5 bg-slate-950/70 border-t border-slate-900 flex items-center justify-between relative z-10">
                <span className="text-[10px] text-slate-500 font-mono">الخيارات الإدارية</span>
                
                {isVisitor ? (
                  <span className="text-[10px] text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-900">مسجل ومعتمد</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => startEditing(member)}
                      className="px-2.5 py-1.5 text-xs text-blue-400 hover:text-white bg-blue-500/15 hover:bg-blue-600/30 rounded-lg transition-all font-bold flex items-center gap-1 cursor-pointer border border-blue-500/10"
                      title="تعديل تفاصيل الملاك"
                    >
                      <FolderEdit className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>
                    
                    <button 
                      onClick={() => {
                        if (confirm(`هل أنت متأكد من رغبتك في حذف التدريسي: ${member.name}؟`)) {
                          onDeleteStaff(member.id);
                        }
                      }}
                      className="px-2.5 py-1.5 text-xs text-rose-450 hover:text-white bg-rose-500/15 hover:bg-rose-600/30 rounded-lg transition-all font-bold flex items-center gap-1 cursor-pointer border border-rose-500/10"
                      title="حذف التدريسي"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Modern Pop-up modal for editing Staff Member */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-slate-950/95 backdrop-blur-2xl text-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative border border-indigo-500/20 max-h-[90vh] overflow-y-auto space-y-4 text-right" dir="rtl">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-900">
              <h3 className="font-extrabold text-base text-slate-100 font-sans flex items-center gap-2">
                <FolderEdit className="w-5 h-5 text-blue-400" />
                <span>تعديل وحفظ بيانات التدريسي</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-white text-sm font-bold p-1 bg-slate-950 hover:bg-slate-900 rounded-full w-7 h-7 flex items-center justify-center border border-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-5 pt-2">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">الاسم الكامل (الثلاثي واللقب) *</label>
                <input 
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-semibold"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300">الصفة (تكتب يدوياً) *</label>
                <input 
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">البريد الإلكتروني الرسمي *</label>
                  <input 
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-left font-mono"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300 font-sans">رقم الهاتف الفعال</label>
                  <input 
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-left font-mono"
                  />
                </div>
              </div>

              {/* Image selector */}
              <div className="bg-[#050b1d] border border-slate-900 rounded-2xl p-4 space-y-4">
                <label className="text-xs font-bold text-slate-300 block">صورة الملاك (رابط مباشر أو تحميل مرفق جديد)</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-3xs text-slate-400 block">إدخال كرابط مباشر / URL:</span>
                    <input 
                      type="text"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-white text-left font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-3xs text-slate-400 block">تحميل ملف جديد:</span>
                    <div 
                      onDragEnter={(e) => handleDrag(e, true, true)}
                      onDragOver={(e) => handleDrag(e, true, true)}
                      onDragLeave={(e) => handleDrag(e, false, true)}
                      onDrop={(e) => handleDrop(e, true)}
                      onClick={() => editFileInputRef.current?.click()}
                      className={`border border-dashed rounded-xl p-2.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all text-xs ${
                        editDragActive 
                          ? 'border-blue-500 bg-blue-500/5' 
                          : editImageUrl && editImageUrl.startsWith('data:') 
                            ? 'border-emerald-500/40 bg-emerald-500/2 text-emerald-400' 
                            : 'border-slate-850 hover:border-slate-700 bg-slate-950'
                      }`}
                    >
                      <input 
                        ref={editFileInputRef}
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, true)}
                        className="hidden" 
                      />
                      <ImageIcon className="w-4 h-4 text-slate-500" />
                      <span className="text-3xs font-medium text-slate-400">إفلات الملف أو اضغط للاختيار</span>
                    </div>
                  </div>
                </div>

                {editImageUrl && (
                  <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-3xs text-slate-400">معاينة:</span>
                      <img 
                        src={editImageUrl} 
                        alt="معاينة" 
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 object-cover rounded border border-slate-800"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <button 
                      type="button"
                      onClick={() => setEditImageUrl('')}
                      className="text-3xs font-black text-rose-500 hover:underline cursor-pointer"
                    >
                      حذف الصورة ✕
                    </button>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-900">
                <button 
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>تعديل السجل الآن</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-400 rounded-xl text-xs transition-colors cursor-pointer border border-slate-800"
                >
                  إلغاء
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
