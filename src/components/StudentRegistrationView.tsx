import React, { useState, useEffect } from 'react';
import { 
  StudentRegistration, 
  StudentBranch, 
  StudentShift, 
  StudentStatus,
  SiteSettings,
  RegistrationAdmin
} from '../types';
import { 
  GraduationCap, 
  Search, 
  Plus, 
  Check, 
  X, 
  AlertCircle, 
  FileCheck2, 
  Phone, 
  Mail, 
  Trash2, 
  Clock,
  Printer,
  FolderEdit,
  Lock,
  User,
  Key,
  Building2,
  Download,
  Eye,
  EyeOff,
  ClipboardCheck,
  CheckCircle2,
  Users,
  TrendingUp,
  FileSpreadsheet,
  LogOut,
  SlidersHorizontal,
  ChevronDown,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudentRegistrationViewProps {
  students: StudentRegistration[];
  onAddStudent: (student: Omit<StudentRegistration, 'id' | 'registrationDate'>) => void;
  onUpdateStatus: (id: string, status: StudentStatus) => void;
  onDeleteStudent: (id: string) => void;
  onEditStudent?: (id: string, updated: Partial<StudentRegistration>) => void;
  isVisitor?: boolean;
  settings?: SiteSettings;
}

export const StudentRegistrationView: React.FC<StudentRegistrationViewProps> = ({
  students = [],
  onAddStudent,
  onUpdateStatus,
  onDeleteStudent,
  onEditStudent,
  isVisitor = false,
  settings
}) => {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<'register' | 'track' | 'admin'>('register');

  // Registration Admin Authentication states
  const [loggedRegAdmin, setLoggedRegAdmin] = useState<RegistrationAdmin | null>(null);
  const [adminLoginUsername, setAdminLoginUsername] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');
  const [showAdminLoginPassword, setShowAdminLoginPassword] = useState(false);

  // Registration Form states
  const [studentName, setStudentName] = useState('');
  const [studentGpa, setStudentGpa] = useState<number | ''>('');
  const [selectedDept, setSelectedDept] = useState('');
  const [studentUsername, setStudentUsername] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [regCode, setRegCode] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);

  // Registration Success state
  const [registeredStudentInfo, setRegisteredStudentInfo] = useState<{
    name: string;
    gpa: number;
    department: string;
    username: string;
    password: string;
    registrationCode: string;
    phone1: string;
    phone2: string;
    notes?: string;
  } | null>(null);

  // Tracking State
  const [trackUsername, setTrackUsername] = useState('');
  const [trackPassword, setTrackPassword] = useState('');
  const [showTrackPassword, setShowTrackPassword] = useState(false);
  const [trackedStudent, setTrackedStudent] = useState<StudentRegistration | null>(null);
  const [trackErrorMessage, setTrackErrorMessage] = useState('');

  // Admin section states
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminDeptFilter, setAdminDeptFilter] = useState('all');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminGpaFilter, setAdminGpaFilter] = useState('all'); // 'all', '90+', '80+', '70+', 'below70'
  const [sortBy, setSortBy] = useState<'date' | 'gpa'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Editing Modals States
  const [editingStudent, setEditingStudent] = useState<StudentRegistration | null>(null);
  const [editName, setEditName] = useState('');
  const [editGpa, setEditGpa] = useState<number | ''>('');
  const [editDept, setEditDept] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editPhone1, setEditPhone1] = useState('');
  const [editPhone2, setEditPhone2] = useState('');
  const [editRegCode, setEditRegCode] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);

  // Helper: Generate a highly unique 6-digit registration code
  const generateRegistrationCode = () => {
    const digits = '0123456789';
    let code = 'REG-';
    for (let i = 0; i < 6; i++) {
      code += digits.charAt(Math.floor(Math.random() * digits.length));
    }
    return code;
  };

  // Auto-generate verification code on mount and when success screen closes
  useEffect(() => {
    setRegCode(generateRegistrationCode());
  }, []);

  // Helper: Retrieve combined dynamic departments built from SiteSettings defaults and customized options
  const getDepartments = () => {
    const customDepts = settings?.aboutDepartmentsList || [];
    const defaultDepts = [
      { id: '1', name: 'قسم تقنيات المختبرات الطبية' },
      { id: '2', name: 'قسم هندسة تقنيات الوقود والطاقة' },
      { id: '3', name: 'قسم المحاسبة' },
      { id: '4', name: 'قسم القانون' },
      { id: '5', name: 'قسم الصيدلة' },
      { id: '6', name: 'قسم تقنيات إدارة الأعمال' },
      { id: '7', name: 'قسم تقنيات الهندسة الكهربائية' },
      { id: '8', name: 'قسم تكنولوجيا المعلومات' },
      { id: '9', name: 'قسم هندسة تقنيات الحاسوب' }
    ];

    const uniqueDepts: { id: string; name: string }[] = [];
    let counter = 1;
    
    // Add custom departments if defined
    customDepts.forEach(d => {
      if (d.name && !uniqueDepts.some(u => u.name === d.name)) {
        uniqueDepts.push({ id: `dept-${counter++}`, name: d.name });
      }
    });

    // Fallback to default college departments
    defaultDepts.forEach(d => {
      if (d.name && !uniqueDepts.some(u => u.name === d.name)) {
        uniqueDepts.push({ id: `dept-${counter++}`, name: d.name });
      }
    });

    return uniqueDepts;
  };

  const departments = getDepartments();

  // Set default department on component mount or reset
  useEffect(() => {
    if (departments.length > 0 && !selectedDept) {
      setSelectedDept(departments[0].name);
    }
  }, [departments]);

  // Form submission: Student Registration
  const handleStudentFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!studentName || !studentGpa || !studentUsername || !studentPassword || !phone1) {
      alert('الرجاء تعبئة كافة الحقول الإجبارية التي تحتوي على علامة (*)');
      return;
    }

    const gpaNum = Number(studentGpa);
    if (isNaN(gpaNum) || gpaNum < 50 || gpaNum > 100) {
      alert('المعدل والنسبة المئوية يجب أن تتراوح القيمة بين 50.00% و 100.00%');
      return;
    }

    const minGpaAllowed = settings?.minRegistrationGpa ?? 50;
    if (gpaNum < minGpaAllowed) {
      alert(`عذراً، لا يمكن إتمام التقديم لأن معدلك الحالي (${gpaNum.toFixed(2)}%) يقل عن الحد الأدنى المسموح به للقبول والبالغ (${minGpaAllowed.toFixed(2)}%).`);
      return;
    }

    // Prepare student payload matching the StudentRegistration interface
    const studentPayload: Omit<StudentRegistration, 'id' | 'registrationDate'> = {
      name: studentName.trim(),
      gpa: gpaNum,
      phone: phone1.trim(),
      phoneSecondary: phone2.trim() || undefined,
      username: studentUsername.trim(),
      password: studentPassword,
      registrationCode: regCode,
      department: selectedDept,
      notes: studentNotes.trim() || undefined,
      // Fallback values for backward compatible fields
      examRollNo: regCode,
      branch: 'scientific',
      email: `${studentUsername}@uoalhuda.edu.iq`,
      shift: 'morning',
      status: 'pending'
    };

    onAddStudent(studentPayload);

    // Save registration info to show the beautiful confirmation receipt screen
    setRegisteredStudentInfo({
      name: studentPayload.name,
      gpa: studentPayload.gpa,
      department: selectedDept,
      username: studentPayload.username!,
      password: studentPayload.password!,
      registrationCode: regCode,
      phone1: studentPayload.phone,
      phone2: phone2.trim(),
      notes: studentPayload.notes
    });

    // Clear form inputs and generate a new code for the next registration
    setStudentName('');
    setStudentGpa('');
    setStudentUsername('');
    setStudentPassword('');
    setPhone1('');
    setPhone2('');
    setStudentNotes('');
    setRegCode(generateRegistrationCode());
  };

  // Inquiry/Tracking Form trigger
  const handleTrackInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackErrorMessage('');
    setTrackedStudent(null);

    if (!trackUsername || !trackPassword) {
      setTrackErrorMessage('يرجى إدخال اسم المستخدم أو كود التسجيل بالإضافة إلى كلمة المرور الاستعلامية.');
      return;
    }

    const cleanUserVal = trackUsername.trim().toLowerCase();
    const cleanPassVal = trackPassword;

    // Search in students collection for matching record
    const match = students.find(s => {
      const matchUsername = s.username?.toLowerCase() === cleanUserVal || s.registrationCode?.toLowerCase() === cleanUserVal;
      const matchPassword = s.password === cleanPassVal;
      return matchUsername && matchPassword;
    });

    if (match) {
      setTrackedStudent(match);
    } else {
      setTrackErrorMessage('معذرة، البيانات المدخلة غير صحيحة أو لا تطابق أي سجل في قاعدة بيانات القبول الإلكتروني.');
    }
  };

  // Admin Submit edit modal updates
  const handleAdminEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const gpaNum = Number(editGpa);
    if (isNaN(gpaNum) || gpaNum < 50 || gpaNum > 100) {
      alert('المعدل والنسبة المئوية يجب أن تتراوح القيمة بين 50% و 100%');
      return;
    }

    if (onEditStudent) {
      onEditStudent(editingStudent.id, {
        name: editName.trim(),
        gpa: gpaNum,
        department: editDept,
        username: editUsername.trim(),
        password: editPassword,
        phone: editPhone1.trim(),
        phoneSecondary: editPhone2.trim() || undefined,
        registrationCode: editRegCode.trim(),
        notes: editNotes.trim() || undefined
      });
    }

    setEditingStudent(null);
    alert('تم تحديث وحفظ بيانات الطالب بنجاح في قاعدة البيانات.');
  };

  // Admin editing trigger
  const triggerEditing = (std: StudentRegistration) => {
    setEditingStudent(std);
    setEditName(std.name);
    setEditGpa(std.gpa);
    setEditDept(std.department || std.branch || '');
    setEditUsername(std.username || '');
    setEditPassword(std.password || '');
    setEditPhone1(std.phone);
    setEditPhone2(std.phoneSecondary || '');
    setEditRegCode(std.registrationCode || std.id);
    setEditNotes(std.notes || '');
  };

  // Registration Admin Login handler
  const handleRegAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    if (!adminLoginUsername || !adminLoginPassword) {
      setAdminLoginError('يرجى إدخال اسم المستخدم وكلمة المرور.');
      return;
    }

    const admins = settings?.registrationAdmins || [];
    const matchedAdmin = admins.find(
      (adm) =>
        adm.username.toLowerCase() === adminLoginUsername.trim().toLowerCase() &&
        adm.password === adminLoginPassword
    );

    if (matchedAdmin) {
      setLoggedRegAdmin(matchedAdmin);
      setAdminLoginPassword('');
      setAdminLoginUsername('');
      setAdminLoginError('');
    } else {
      setAdminLoginError('خطأ: اسم المستخدم أو كلمة المرور غير صحيحة، أو ليس لديك صلاحية الولوج.');
    }
  };

  const handleRegAdminLogout = () => {
    setLoggedRegAdmin(null);
  };

  // Excel exporter with Arabic compatibility
  const handleExportToExcel = () => {
    const headers = [
      'كود التسجيل',
      'اسم الطالب',
      'القسم الدراسي',
      'المعدل %',
      'اسم المستخدم',
      'كلمة المرور',
      'رقم الهاتف الأول',
      'رقم الهاتف الثاني',
      'تاريخ التقديم',
      'حالة القبول',
      'الملاحظات'
    ];

    let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
    html += `<head><meta charset="utf-8" /><style>
      table { border-collapse: collapse; direction: rtl; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; }
      th { background-color: #1e1b4b; color: #ffffff; font-weight: bold; padding: 10px; border: 1px solid #334155; }
      td { padding: 8px; border: 1px solid #1e293b; text-align: right; }
      .title { font-size: 18px; font-weight: bold; text-align: center; color: #10b981; padding: 12px; }
    </style></head><body>`;
    html += `<table>`;
    html += `<tr><td colspan="${headers.length}" class="title">سجل تسجيل طلبة كلية الهدى الجامعة - نظام التسجيل والقبول المطور</td></tr>`;
    html += `<tr>`;
    headers.forEach(h => {
      html += `<th>${h}</th>`;
    });
    html += `</tr>`;

    sortedAndFilteredStudents.forEach(item => {
      const statusMap: Record<string, string> = {
        accepted: 'مقبول مستوفي',
        pending: 'قيد المطابقة والتثبيت',
        rejected: 'مرفوض'
      };
      html += `<tr>`;
      html += `<td>${item.registrationCode || item.id || ''}</td>`;
      html += `<td>${item.name || ''}</td>`;
      html += `<td>${item.department || item.branch || ''}</td>`;
      html += `<td>${item.gpa ? item.gpa.toFixed(2) : '0.00'}%</td>`;
      html += `<td>${item.username || ''}</td>`;
      html += `<td>${item.password || ''}</td>`;
      html += `<td>${item.phone || ''}</td>`;
      html += `<td>${item.phoneSecondary || ''}</td>`;
      html += `<td>${item.registrationDate || ''}</td>`;
      html += `<td>${statusMap[item.status] || item.status}</td>`;
      html += `<td>${item.notes || ''}</td>`;
      html += `</tr>`;
    });

    html += `</table></body></html>`;

    const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `سجل_القبول_والتسجيل_${new Date().toISOString().split('T')[0]}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Dynamic filter lists for Admin View
  const sortedAndFilteredStudents = students
    .filter(student => {
      // 1. Search Query
      const query = adminSearchQuery.toLowerCase();
      const matchesSearch = 
        student.name.toLowerCase().includes(query) || 
        student.phone.includes(query) || 
        (student.phoneSecondary && student.phoneSecondary.includes(query)) ||
        (student.registrationCode && student.registrationCode.toLowerCase().includes(query)) || 
        (student.username && student.username.toLowerCase().includes(query));

      // 2. Department filter
      const matchesDept = 
        adminDeptFilter === 'all' || 
        student.department === adminDeptFilter || 
        student.branch === adminDeptFilter;

      // 3. Status filter
      const matchesStatus = adminStatusFilter === 'all' || student.status === adminStatusFilter;

      // 4. GPA filter
      let matchesGpa = true;
      if (adminGpaFilter === '90+') {
        matchesGpa = student.gpa >= 90;
      } else if (adminGpaFilter === '80+') {
        matchesGpa = student.gpa >= 80 && student.gpa < 90;
      } else if (adminGpaFilter === '70+') {
        matchesGpa = student.gpa >= 70 && student.gpa < 80;
      } else if (adminGpaFilter === 'below70') {
        matchesGpa = student.gpa < 70;
      }

      return matchesSearch && matchesDept && matchesStatus && matchesGpa;
    })
    .sort((a, b) => {
      // Sort logic
      if (sortBy === 'gpa') {
        return sortOrder === 'desc' ? b.gpa - a.gpa : a.gpa - b.gpa;
      } else {
        const dateA = new Date(a.registrationDate).getTime();
        const dateB = new Date(b.registrationDate).getTime();
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      }
    });

  const getStatusBadgeAndText = (status: StudentStatus) => {
    switch (status) {
      case 'accepted':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
          dots: 'bg-emerald-400',
          icon: <FileCheck2 className="w-3.5 h-3.5" />,
          text: 'مقبول ومستوفي'
        };
      case 'rejected':
        return {
          bg: 'bg-red-500/10 text-red-400 border border-red-500/20',
          dots: 'bg-red-400',
          icon: <X className="w-3.5 h-3.5" />,
          text: 'مرفوض'
        };
      default:
        return {
          bg: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
          dots: 'bg-amber-400',
          icon: <Clock className="w-3.5 h-3.5 animate-pulse" />,
          text: 'قيد المطابقة'
        };
    }
  };

  const getGpaColorClass = (gpa: number) => {
    if (gpa >= 90) return 'text-emerald-400 font-extrabold';
    if (gpa >= 80) return 'text-sky-400 font-bold';
    if (gpa >= 70) return 'text-purple-400 font-semibold';
    return 'text-slate-300';
  };

  return (
    <div className="space-y-6 text-right font-sans bg-white text-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm" dir="rtl">

      {/* Header and customizable details */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-blue-700 text-3xs font-extrabold uppercase tracking-wide mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>بوابة القبول والمفاضلة الفرعية</span>
          </div>
          <h2 
            className="text-2xl sm:text-3xl font-black tracking-tight filter drop-shadow-sm font-sans"
            style={{ color: settings?.registrationTitleColor || settings?.pageCustomizations?.['student-registration']?.titleColor || '#1e40af' }}
          >
            {settings?.registrationPageTitle || settings?.pageCustomizations?.['student-registration']?.title || 'نظام تسجيل واستعلامات الطلبة'}
          </h2>
          <p 
            className="text-xs sm:text-sm font-medium max-w-3xl mt-1 leading-relaxed"
            style={{ color: settings?.registrationDescColor || settings?.pageCustomizations?.['student-registration']?.descriptionColor || '#475569' }}
          >
            {settings?.registrationPageDesc || settings?.pageCustomizations?.['student-registration']?.description || 'نظام ذكي متكامل لتسجيل ومتابعة قبول طلبة الثانوية العامة الجدد الراغبين في حجز مقاعدهم الدراسية بأقسام الكلية للعام الدراسي القادم.'}
          </p>
        </div>

        {/* Action controls or visitor mode warnings */}
        {isVisitor && (
          <div className="self-start md:self-auto bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl text-amber-700 text-xs font-bold leading-relaxed flex items-center gap-1.5 shadow-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>عرض بصفة زائر (القراءة والمحاكاة فقط)</span>
          </div>
        )}
      </div>

      {/* Navigation sub-bar / tabs */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-1.5 flex flex-wrap gap-1 max-w-fit" id="student-portal-tabs">
        <button
          onClick={() => { setActiveTab('register'); setRegisteredStudentInfo(null); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'register' 
              ? 'bg-blue-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-blue-700 hover:bg-slate-200/50'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>استمارة التقديم الإلكتروني</span>
        </button>

        <button
          onClick={() => { setActiveTab('track'); setTrackedStudent(null); setTrackErrorMessage(''); }}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'track' 
              ? 'bg-blue-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-blue-700 hover:bg-slate-200/50'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>متابعة حالة الطلب</span>
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'admin' 
              ? 'bg-blue-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-blue-700 hover:bg-slate-200/50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>لوحة شؤون التدقيق والمطابقة</span>
        </button>
      </div>

      {/* TAB CONTENT AREA */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: NEW STUDENT APPLICATION FORM */}
        {activeTab === 'register' && (
          <motion.div
            key="register-tab-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {settings?.isActiveRegistration === false ? (
              <div className="bg-amber-50/50 border border-amber-200 text-amber-955 rounded-3xl p-6 sm:p-8 space-y-4 text-center max-w-xl mx-auto shadow-xs">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-amber-955">التقديم مغلق حالياً</h3>
                <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                  {settings?.registrationClosedMsg || 'عذراً، باب التقديم والقبول الإلكتروني مغلق حالياً بقرار من عمادة الكلية.'}
                </p>
                <div className="mt-2 text-xs text-slate-500 font-semibold pt-1 border-t border-amber-200/40">
                  يمكنك مراجعة حالة قبولك واستعلام طلباتك السابقة عبر تبويب <span className="text-blue-600 font-bold">"متابعة حالة الطلب"</span> في الأعلى.
                </div>
              </div>
            ) : !registeredStudentInfo ? (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none" />
                
                {/* Guidelines or instructions banner */}
                <div className="bg-blue-50/40 border border-blue-100/70 p-4 rounded-2xl text-xs text-slate-700 space-y-2 text-right">
                  <span className="font-extrabold text-blue-800 flex items-center gap-1.5 text-2xs uppercase tracking-wide">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    <span>💡 تعليمات وإرشادات مهمة قبل البدء بالتسجيل:</span>
                  </span>
                  <div className="whitespace-pre-line leading-relaxed text-slate-600 pr-5">
                    {settings?.registrationInstructions || 
                      '١. يرجى ملاء البيانات بدقة بالغة.\n٢. يرجى الاحتفاظ بكود التسجيل لمتابعة حالة الطلب.'
                    }
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-blue-850">استمارة التقديم والقبول للإعداديات الوطنية</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">يرجى كتابة وتدوين البيانات بدقة بالغة تمهيداً لفرزها بمجلس العمادة</p>
                    </div>
                  </div>
                  
                  {/* Generated Registration code visualizer */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-1.5 text-right max-w-xs self-start sm:self-auto">
                    <span className="text-[10px] text-slate-500 block font-bold">كود التسجيل المولد تلقائياً</span>
                    <span className="text-xs font-mono font-black text-emerald-700 tracking-wider">{regCode}</span>
                  </div>
                </div>

                <form onSubmit={handleStudentFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  
                  {/* Student Fullname */}
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-slate-700">الاسم الرباعي واللقب للطالب كالمذكور بالهوية الوطنية *</label>
                    <div className="relative">
                      <input 
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="مثال: أحمد عبد الرضا حسن المياحي"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-right placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  {/* GPA/Average */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700">معدل شهادة الثانوية العامة % (بدون إضافات) *</label>
                    <div className="relative">
                      <input 
                        type="number"
                        step="0.01"
                        min="50"
                        max="100"
                        value={studentGpa}
                        onChange={(e) => setStudentGpa(e.target.value !== '' ? Number(e.target.value) : '')}
                        placeholder="مثال: 87.40"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all font-mono"
                      />
                      <TrendingUp className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  {/* College Department list selection */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700">القسم الدراسي المفضل للقبول والالتحاق به *</label>
                    <div className="relative">
                      <select 
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-right appearance-none"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.name} className="bg-white text-slate-900">
                            {d.name}
                          </option>
                        ))}
                      </select>
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    </div>
                  </div>

                  {/* Phone primary */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700">رقم الهاتف الأول (رئيسي للتنسيق) *</label>
                    <div className="relative">
                      <input 
                        type="tel"
                        value={phone1}
                        onChange={(e) => setPhone1(e.target.value)}
                        placeholder="مثال: 07701234567"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-left font-mono"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  {/* Phone secondary (optional) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700">رقم الهاتف الثاني (احتياطي للطوارئ)</label>
                    <div className="relative">
                      <input 
                        type="tel"
                        value={phone2}
                        onChange={(e) => setPhone2(e.target.value)}
                        placeholder="مثال: 07809876543"
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-left font-mono"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  {/* Student Username (NO LIMIT/RESTRICTION AT ALL) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">اسم مستخدم الطالب للتسجيل والمتابعة *</label>
                      <span className="text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">بدون قيود مطلقا</span>
                    </div>
                    <div className="relative">
                      <input 
                        type="text"
                        value={studentUsername}
                        onChange={(e) => setStudentUsername(e.target.value)}
                        placeholder="أدخل أي حرف أو رقم (على سبيل المثال: 1 أو a)"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-left"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                    <p className="text-[10px] text-slate-500">يمكن أن يتكون من حرف واحد أو رقم واحد فقط، لا يوجد أي قيد تعقيدي.</p>
                  </div>

                  {/* Student Password (NO LIMIT/RESTRICTION AT ALL) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700">كلمة المرور الخاصة بالطالب *</label>
                      <span className="text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">بدون قيود مطلقا</span>
                    </div>
                    <div className="relative">
                      <input 
                        type={showFormPassword ? "text" : "password"}
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        placeholder="أدخل أي كلمة مرور (حرف أو رقم واحد متاح)"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-left"
                      />
                      <button
                        type="button"
                        onClick={() => setShowFormPassword(!showFormPassword)}
                        className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-650 transition-colors"
                      >
                        {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500">يمكنك تهيئة أي تسلسل كلمة مرور أو رمز تريده دون أي حظر أو إلزام.</p>
                  </div>

                  {/* Additional Remarks */}
                  <div className="flex flex-col gap-1.5 md:col-span-2">
                    <label className="text-xs font-bold text-slate-700">ملاحظات إضافية أو رغبات تنسيقية</label>
                    <textarea 
                      rows={3}
                      value={studentNotes}
                      onChange={(e) => setStudentNotes(e.target.value)}
                      placeholder="اكتب هنا أي تفاصيل تود إبلاغ شعبة شؤون الدراسة والمطاببقة بها، مثل: رغبة بالدراسة المسائية، أو الكفالة..."
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-950 transition-all text-right placeholder:text-slate-400"
                    />
                  </div>

                  {/* Main submit buttons */}
                  <div className="md:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-blue-700 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-extrabold text-sm rounded-xl shadow-xs transition-all transform active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>إرسال وتوثيق ملف التقديم الإلكتروني للكلية</span>
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <motion.div
                key="register-receipt"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 relative text-slate-800"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[60px] rounded-full pointer-events-none" />
                
                <div className="text-center space-y-1 pb-4 border-b border-slate-150">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-250 flex items-center justify-center text-emerald-600 mx-auto mb-3">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-blue-800">تم تسجيل وتوثيق الطلب بنجاح</h3>
                  <p className="text-2xs sm:text-xs text-slate-500">تم إرسال بيانات الطالب لهيئة التدقيق والعمادة، تمنياتنا لكم بالتوفيق</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-5 rounded-2xl border border-slate-150">
                  <div>
                    <span className="text-slate-500 block font-semibold">اسم الطالب المتقدم:</span>
                    <span className="text-slate-900 font-black text-sm block mt-0.5">{registeredStudentInfo.name}</span>
                  </div>

                    <div>
                      <span className="text-slate-500 block font-semibold">القسم الدراسي المفضل:</span>
                      <span className="text-blue-700 font-bold block mt-0.5">{registeredStudentInfo.department || 'غير محدد'}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block font-semibold">معدل الإعدادية الكلي:</span>
                      <span className="text-emerald-700 font-black font-mono text-sm block mt-0.5">{registeredStudentInfo.gpa.toFixed(2)}%</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block font-semibold">كود التسجيل والمتابعة الفريد:</span>
                      <span className="text-emerald-800 font-mono font-black border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-md mt-0.5 inline-block tracking-wider">
                        {registeredStudentInfo.registrationCode}
                      </span>
                    </div>

                    <div className="border-t border-slate-150 pt-3 md:col-span-2">
                      <span className="text-amber-800 font-bold flex items-center gap-1.5 text-2xs mb-2">
                        <Lock className="w-3.5 h-3.5" />
                        <span>بيانات متابعة حالة قبولك (يرجى حفظها جيداً للاستعلام!)</span>
                      </span>
                      
                      <div className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xl font-mono">
                        <div>
                          <span className="text-slate-500 text-3xs block">اسم المستخدم:</span>
                          <span className="text-slate-900 font-bold text-xs">{registeredStudentInfo.username}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 text-3xs block">كلمة المرور:</span>
                          <span className="text-slate-900 font-bold text-xs">{registeredStudentInfo.password}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-2 grid grid-cols-2 gap-3 border-t border-slate-150 pt-3">
                      <div>
                        <span className="text-slate-500 block">رقم الهاتف الأول:</span>
                        <span className="text-slate-800 mt-0.5 block font-mono">{registeredStudentInfo.phone1}</span>
                      </div>
                      {registeredStudentInfo.phone2 && (
                        <div>
                          <span className="text-slate-500 block">رقم الهاتف الثاني:</span>
                          <span className="text-slate-800 mt-0.5 block font-mono">{registeredStudentInfo.phone2}</span>
                        </div>
                      )}
                    </div>

                    {registeredStudentInfo.notes && (
                      <div className="border-t border-slate-150 pt-3 sm:col-span-2">
                        <span className="text-slate-500 block">ملاحظات مدونة:</span>
                        <p className="text-slate-700 mt-0.5 text-xs text-justify">{registeredStudentInfo.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => window.print()}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>طباعة وصل التقديم الإلكتروني</span>
                  </button>

                  <button 
                    onClick={() => {
                      setTrackUsername(registeredStudentInfo.registrationCode);
                      setTrackPassword(registeredStudentInfo.password);
                      // Set simulated submit
                      setActiveTab('track');
                      setTrackedStudent({
                        id: `std-temp`,
                        name: registeredStudentInfo.name,
                        gpa: registeredStudentInfo.gpa,
                        examRollNo: registeredStudentInfo.registrationCode,
                        branch: 'scientific',
                        email: `${registeredStudentInfo.username}@uoalhuda.edu.iq`,
                        phone: registeredStudentInfo.phone1,
                        phoneSecondary: registeredStudentInfo.phone2 || undefined,
                        shift: 'morning',
                        status: 'pending',
                        registrationDate: new Date().toISOString().split('T')[0],
                        notes: registeredStudentInfo.notes,
                        username: registeredStudentInfo.username,
                        password: registeredStudentInfo.password,
                        registrationCode: registeredStudentInfo.registrationCode,
                        department: registeredStudentInfo.department
                      });
                    }}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>الذهاب المباشر لتتبع حالة الطلب</span>
                  </button>

                  <button 
                    onClick={() => setRegisteredStudentInfo(null)}
                    className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    تسجيل طالب آخر
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* TAB 2: INQUIRY AND ADMISSION TRACKER */}
        {activeTab === 'track' && (
          <motion.div
            key="track-tab-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="max-w-xl mx-auto"
          >
            {!trackedStudent ? (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 relative overflow-hidden text-slate-800">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none" />
                
                <div className="text-center space-y-1 pb-2">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-250 flex items-center justify-center text-blue-600 mx-auto mb-3">
                    <Key className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-blue-800">بوابة تتبع طلبات الطلاب التفاعلية</h3>
                  <p className="text-2xs sm:text-xs text-slate-600">أدخل اسم المستخدم للطلب الخاص بك أو كود التسجيل لمتابعة قرار العمادة</p>
                </div>

                <form onSubmit={handleTrackInquiry} className="space-y-4">
                  
                  {/* Username */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700">اسم المستخدم أو كود التسجيل (مثال: REG-749502) *</label>
                    <div className="relative">
                      <input 
                        type="text"
                        value={trackUsername}
                        onChange={(e) => setTrackUsername(e.target.value)}
                        placeholder="أدخل اسم المستخدم أو الكود"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-900 transition-all text-left font-mono"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-xs font-bold text-slate-700">كلمة المرور الخاصة بالطالب *</label>
                    <div className="relative">
                      <input 
                        type={showTrackPassword ? "text" : "password"}
                        value={trackPassword}
                        onChange={(e) => setTrackPassword(e.target.value)}
                        placeholder="أدخل كلمة المرور"
                        required
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-900 transition-all text-left font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowTrackPassword(!showTrackPassword)}
                        className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-650 transition-colors"
                      >
                        {showTrackPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-505 text-white font-extrabold text-sm rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Search className="w-4 h-4" />
                      <span>تتبع حالة الطلب</span>
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <motion.div
                key="track-result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 relative text-slate-800"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none" />

                <div className="text-center space-y-1 pb-4 border-b border-slate-150">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-250 flex items-center justify-center text-blue-600 mx-auto mb-3">
                    <Key className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-blue-800">نتيجة تدقيق وموازنة الطلب</h3>
                  <p className="text-2xs sm:text-xs text-slate-500">حالة ملفك الدراسي والقبول الأولي كما تم وميضها في سيرفرات الكلية</p>
                </div>

                {/* PROGRESS FLOW STEP CHART */}
                <div className="bg-[#f8fafc] p-4 rounded-2xl border border-slate-200 space-y-4">
                  <span className="text-[10px] text-slate-500 font-black block">مراحل استيفاء المستندات ومعالجة الطلب:</span>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-2 pt-2">
                    
                    {/* Step 1: Request received */}
                    <div className="flex items-center gap-2.5 sm:flex-1">
                      <div className="w-6.5 h-6.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 flex items-center justify-center text-[10px] font-mono font-bold">1</div>
                      <div>
                        <span className="text-xs text-slate-900 font-bold block leading-none">تلقي الطلب</span>
                        <span className="text-[9px] text-emerald-600 font-medium">مكتمل ومؤرشف</span>
                      </div>
                    </div>

                    <div className="hidden sm:block w-8 border-t border-slate-200" />

                    {/* Step 2: Verification */}
                    <div className="flex items-center gap-2.5 sm:flex-1">
                      <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        trackedStudent.status === 'pending'
                          ? 'bg-amber-50 border border-amber-300 text-amber-700 animate-pulse'
                          : 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                      }`}>2</div>
                      <div>
                        <span className="text-xs text-slate-900 font-bold block leading-none">التدقيق والمطابقة</span>
                        <span className={`text-[9px] font-medium ${trackedStudent.status === 'pending' ? 'text-amber-700' : 'text-emerald-700'}`}>
                          {trackedStudent.status === 'pending' ? 'جاري الفحص والمفاضلة' : 'مكتمل وموافَـق'}
                        </span>
                      </div>
                    </div>

                    <div className="hidden sm:block w-8 border-t border-slate-200" />

                    {/* Step 3: Decision */}
                    <div className="flex items-center gap-2.5 sm:flex-1">
                      <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                        trackedStudent.status === 'accepted' ? 'bg-emerald-50 border border-emerald-300 text-emerald-700' :
                        trackedStudent.status === 'rejected' ? 'bg-red-50 border border-red-300 text-red-700' :
                        'bg-slate-100 border border-slate-300 text-slate-500'
                      }`}>3</div>
                      <div>
                        <span className="text-xs text-slate-900 font-bold block leading-none">القرار النهائي للقبول</span>
                        <span className="text-[9px] font-medium block">
                          {trackedStudent.status === 'accepted' ? 'مقبول رسمياً' :
                           trackedStudent.status === 'rejected' ? 'مرفوض وغير مستوفي' : 'قيد الانتظار لمجلس الكلية'}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* DETAILED DECISION TEXT BLOCK CARD */}
                <div className={`p-5 rounded-2xl border ${
                  trackedStudent.status === 'accepted' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                  trackedStudent.status === 'rejected' ? 'bg-red-50 border-red-250 text-red-800' :
                  'bg-amber-50 border-amber-250 text-amber-800'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {trackedStudent.status === 'accepted' && <FileCheck2 className="w-5 h-5 text-emerald-700" />}
                      {trackedStudent.status === 'rejected' && <X className="w-5 h-5 text-red-700" />}
                      {trackedStudent.status === 'pending' && <Clock className="w-5 h-5 text-amber-700 animate-pulse" />}
                    </div>
                    
                    <div className="space-y-1.5">
                      <span className="text-xs font-black">
                        {trackedStudent.status === 'accepted' && 'تم قبول قبولك بصفة نهائية ومصادقتك بالكلية !'}
                        {trackedStudent.status === 'rejected' && 'طلب القبول الإلكتروني غير مستوفي الشروط أو مرفوض'}
                        {trackedStudent.status === 'pending' && 'ملفك قيد الموازنة والمطابقة الفنية حالياً'}
                      </span>
                      
                      <p className="text-2xs sm:text-xs text-slate-600 leading-relaxed text-justify">
                        {trackedStudent.status === 'accepted' && `نحن سعداء بإبلاغ العائلة الكريمة بقبول الطالب المستوفي لمتطلبات القبول التام الأستاذ (${trackedStudent.name}) في (${trackedStudent.department || trackedStudent.branch}). يرجى مراجعة وتجهيز الوثائق الأصلية لعمادة شؤون الطلاب.`}
                        {trackedStudent.status === 'rejected' && `عذراً، تبين للجنة القبول عدم ملاءمة المعدل كلياً للحد الأدنى من الرتب الدراسية والخطط التنموية للعام الدراسي الحالي. ملاحظة الكلية: ${trackedStudent.notes || 'لا يوجد تفاصيل إضافية'}`}
                        {trackedStudent.status === 'pending' && `أهلاً بك طالبنا العزيز، تم حفظ ملفك بنجاح بمعدل (${trackedStudent.gpa.toFixed(2)}%) ونحن الآن في صدد فرز الملفات للمجموعات والدرجات العليا لإعلامكم بالنتائج فور توثيق محضر العمادة.`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* RECORD DETAILS SUMMARY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-white p-4 rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-slate-500 block">اسم الطالب المتقدم:</span>
                    <span className="text-slate-900 font-extrabold mt-0.5 block">{trackedStudent.name}</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">القسم والفرع الدراسي:</span>
                    <span className="text-blue-700 font-extrabold mt-0.5 block">{trackedStudent.department || trackedStudent.branch}</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">المعدل المكافئ:</span>
                    <span className="text-slate-900 font-mono font-black mt-0.5 block">{trackedStudent.gpa.toFixed(2)}%</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">كود التسجيل:</span>
                    <span className="text-emerald-700 font-mono font-black mt-0.5 block tracking-wider">{trackedStudent.registrationCode || trackedStudent.id}</span>
                  </div>

                  <div className="sm:col-span-2 border-t border-slate-200 pt-3 flex justify-between text-2xs text-slate-500">
                    <span>تاريخ تسجيل الطلب: {trackedStudent.registrationDate}</span>
                    <span>قناة التقديم: صباحي</span>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* TAB 3: REGISTRARA / SUPERVISOR / ADMINISTRATIVE CONTROL TABLE */}
        {activeTab === 'admin' && !loggedRegAdmin && (
          <motion.div
            key="admin-login-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xl text-right space-y-6"
            dir="rtl"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-600">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-sans font-black text-slate-900 text-sm sm:text-base">بوابة مدراء اللجنة الامتحانية وموظفي التسجيل</h3>
              <p className="text-2xs text-slate-500 leading-normal">
                يرجى تسجيل الدخول بحسابك الفرعي لمطابقة وتدقيق استمارات الطلبة المتقدمين.
              </p>
            </div>

            {adminLoginError && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-2xs font-bold leading-normal flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                <span>{adminLoginError}</span>
              </div>
            )}

            <form onSubmit={handleRegAdminLogin} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-2xs font-extrabold text-slate-700">اسم المستخدم للتدقيق (Username)</label>
                <div className="relative">
                  <span className="absolute right-3 top-3 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    type="text"
                    value={adminLoginUsername}
                    onChange={(e) => setAdminLoginUsername(e.target.value)}
                    placeholder="maytham_it"
                    className="w-full text-xs px-3 py-3 pr-9.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-905 font-mono text-left focus:border-blue-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-2xs font-extrabold text-slate-700 font-sans">كلمة المرور السرية (Password)</label>
                <div className="relative">
                  <span className="absolute right-3 top-3 text-slate-400">
                    <Key className="w-4 h-4" />
                  </span>
                  <input 
                    type={showAdminLoginPassword ? "text" : "password"}
                    value={adminLoginPassword}
                    onChange={(e) => setAdminLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs px-3 py-3 pr-9.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl text-slate-905 text-left font-mono focus:border-blue-500 focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminLoginPassword(!showAdminLoginPassword)}
                    className="absolute left-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showAdminLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 border border-blue-600 text-white font-extrabold text-xs rounded-xl shadow transition-colors cursor-pointer"
              >
                مصادقة الدخول والولوج للوحة التدقيق
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <span className="text-[10px] text-slate-400">
                تُنشأ هذه الحسابات وتُحدد صلاحياتها حصرياً بواسطة مدير النظام في صفحة الإعدادات العامة للبوابة.
              </span>
            </div>
          </motion.div>
        )}

        {/* TAB 3: REGISTRARA / SUPERVISOR / ADMINISTRATIVE CONTROL TABLE */}
        {activeTab === 'admin' && loggedRegAdmin && (
          <motion.div
            key="admin-tab-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* LOGGED SUB-ADMIN PROFILE BANNER */}
            <div className="bg-[#050b1d] border border-slate-900 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3 text-right w-full sm:w-auto" dir="rtl">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                  <span className="font-extrabold text-xs font-mono">{loggedRegAdmin.name.charAt(0)}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-sans font-black text-xs sm:text-sm text-yellow-500">مرحباً بك: {loggedRegAdmin.name}</span>
                    <span className="text-[9px] bg-amber-500/15 border border-amber-500/35 text-amber-400 px-2 py-0.5 rounded-full font-bold">
                      حساب مسؤول تسجيل فرعي
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1 text-[9px] text-slate-450 items-center">
                    <span className="font-bold">رخصك النشطة:</span>
                    {loggedRegAdmin.permissions.viewRegistry && <span className="bg-slate-950 text-emerald-400 px-2 py-0.5 rounded border border-slate-900">سجل الطلبة</span>}
                    {loggedRegAdmin.permissions.editStatus && <span className="bg-slate-950 text-blue-400 px-2 py-0.5 rounded border border-slate-900 font-bold">تعديل الملفات والقبول</span>}
                    {loggedRegAdmin.permissions.exportData && <span className="bg-slate-950 text-indigo-400 px-2 py-0.5 rounded border border-slate-900">تصدير Excel/طباعة</span>}
                    {loggedRegAdmin.permissions.deleteRegistration && <span className="bg-slate-950 text-red-400 px-2 py-0.5 rounded border border-slate-900 font-black">حذف الطلبات</span>}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRegAdminLogout}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-350 hover:text-white transition-colors border border-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>تسجيل الخروج الآمن</span>
              </button>
            </div>
            
            {!loggedRegAdmin.permissions.viewRegistry ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-500 space-y-3" dir="rtl">
                <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
                <h4 className="font-extrabold text-sm sm:text-base text-slate-900 font-sans">صلاحية معطلة في النظام</h4>
                <p className="text-2xs sm:text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  عذراً، هذا الحساب التابع لمدير التسجيل لا يحمل رخصة استعراض كشوفات وسجلات الطلبة حالياً. يرجى مراجعة عمادة الكلية أو مسؤول تكنولوجيا المعلومات لترقية الحساب.
                </p>
              </div>
            ) : (
              <>
                {/* SEARCH AND COMPLEX FILTER SYSTEM */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 space-y-4 text-slate-800">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 pb-3">
                <span className="text-xs font-black text-blue-800 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-blue-600" />
                  <span>محرك الفرز الذكي والتصفية والأرشفة</span>
                </span>
                
                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  {/* Excel Export Button */}
                  {loggedRegAdmin.permissions.exportData && (
                    <button
                      onClick={handleExportToExcel}
                      className="px-4 py-2 bg-emerald-55 border border-emerald-250 text-emerald-800 hover:bg-emerald-100 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      title="تصدير السجل الكامل على هيئة ملف إكسل منسق"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>تصدير Excel مرتب</span>
                    </button>
                  )}

                  {/* PDF report trigger */}
                  {loggedRegAdmin.permissions.exportData && (
                    <button
                      onClick={() => window.print()}
                      className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-xl transition-all"
                      title="طباعة التقرير"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Filtering Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Text query search */}
                <div className="flex flex-col gap-1">
                  <span className="text-3xs text-slate-500 font-bold">ابحث بالاسم، الهاتف، كود التسجيل</span>
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="ابحث هنا..."
                      value={adminSearchQuery}
                      onChange={(e) => setAdminSearchQuery(e.target.value)}
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-hidden focus:border-blue-500 placeholder:text-slate-400"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-450 absolute left-3 top-3.5" />
                  </div>
                </div>

                {/* Filter Departments */}
                <div className="flex flex-col gap-1">
                  <span className="text-3xs text-slate-500 font-bold">القسم الدراسي للكليات</span>
                  <select
                    value={adminDeptFilter}
                    onChange={(e) => setAdminDeptFilter(e.target.value)}
                    className="text-xs px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="all">كل الأقسام</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filter Admission Rates (GPA) */}
                <div className="flex flex-col gap-1">
                  <span className="text-3xs text-slate-500 font-bold">معدلات ونسب القبول</span>
                  <select
                    value={adminGpaFilter}
                    onChange={(e) => setAdminGpaFilter(e.target.value)}
                    className="text-xs px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="all">كل شرائح المعدلات</option>
                    <option value="90+">الممتازون (معدل 90% فما فوق)</option>
                    <option value="80+">من 80% إلى 89.99%</option>
                    <option value="70+">من 70% إلى 79.99%</option>
                    <option value="below70">الطلبة دون الـ 70%</option>
                  </select>
                </div>

                {/* Filter Status */}
                <div className="flex flex-col gap-1">
                  <span className="text-3xs text-slate-500 font-bold">حالة تدقيق قبول الطلبات</span>
                  <select
                    value={adminStatusFilter}
                    onChange={(e) => setAdminStatusFilter(e.target.value)}
                    className="text-xs px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="all">كل الحالات الدراسية</option>
                    <option value="pending">قيد التدقيق والتثبيت</option>
                    <option value="accepted">مقبول مستوفي</option>
                    <option value="rejected">مرفوض ومستبعد</option>
                  </select>
                </div>

              </div>

              {/* Sorting and Summary info bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 text-2xs text-slate-500">
                <div className="flex items-center gap-1">
                  <span>تم تصفية:</span>
                  <span className="text-slate-900 font-mono font-bold bg-slate-100 px-2 py-0.5 rounded-md">
                    {sortedAndFilteredStudents.length} طالب
                  </span>
                  <span>من أصل {students.length} طلبات كليّة</span>
                </div>

                <div className="flex items-center gap-3">
                  <span>ترتيب وتصنيف حسب:</span>
                  
                  <div className="flex gap-1.5 bg-slate-100 border border-slate-200 rounded-lg p-0.5 animate-none">
                    <button
                      onClick={() => setSortBy('date')}
                      className={`px-2 py-1 rounded-md transition-colors ${sortBy === 'date' ? 'bg-blue-600 text-white font-bold text-3xs shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      تاريخ التقديم
                    </button>
                    <button
                      onClick={() => setSortBy('gpa')}
                      className={`px-2 py-1 rounded-md transition-colors ${sortBy === 'gpa' ? 'bg-blue-600 text-white font-bold text-3xs shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      معدل الدرجات
                    </button>
                  </div>

                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="hover:text-slate-800 hover:bg-slate-200 text-slate-600 transition-colors flex items-center gap-1 text-[10px] bg-slate-100 border border-slate-250 px-2 py-1 rounded-md"
                  >
                    <span>{sortOrder === 'desc' ? 'تنازلي (الأكبر أولا)' : 'تصاعدي (الأصغر أولا)'}</span>
                    <ChevronDown className={`w-3 h-3 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

            </div>

            {/* ADMISSON REGISTRATIONS DATA TABLE VIEW */}
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
              {sortedAndFilteredStudents.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs sm:text-sm">
                  لا توجد أي سجلات طلابية أو طلبات تطابق شروط التصفية أو الفرز حالياً.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right" dir="rtl">
                    <thead className="bg-[#f8fafc] border-b border-slate-200 text-slate-600 font-extrabold text-2xs uppercase tracking-wide">
                      <tr>
                        <th className="px-5 py-4">معلومات وتفاصيل الطالب</th>
                        <th className="px-5 py-4">القسم الدراسي المفضل</th>
                        <th className="px-2 py-4">المعدل والتقييم</th>
                        <th className="px-5 py-4">أكواد المرور والتتبع</th>
                        <th className="px-5 py-4">الاتصال والتواصل</th>
                        <th className="px-5 py-4">تاريخ التقديم</th>
                        <th className="px-5 py-4 text-center">حالة الملف والمطابقة والتحكم</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-2xs text-slate-700">
                      {sortedAndFilteredStudents.map((std) => {
                        return (
                          <tr key={std.id} className="hover:bg-slate-50/80 transition-all">
                            
                            {/* Student Base Info */}
                            <td className="px-5 py-4">
                              <span className="font-extrabold text-slate-950 sm:text-xs block leading-snug">{std.name}</span>
                              {std.notes ? (
                                <p className="text-[10px] text-slate-500 mt-1 max-w-xs truncate text-justify">{std.notes}</p>
                              ) : (
                                <span className="text-[10px] text-slate-400 block mt-0.5">لا يوجد ملاحظات إضافية</span>
                              )}
                            </td>

                            {/* Preferred College department */}
                            <td className="px-5 py-4">
                              <span className="text-slate-900 font-bold leading-relaxed">{std.department || std.branch || 'غير محدد'}</span>
                            </td>

                            {/* GPA Ratio */}
                            <td className="px-2 py-4">
                              <span className={`font-mono font-black border border-slate-200 px-2 py-1 rounded bg-slate-50 inline-block ${getGpaColorClass(std.gpa)}`}>
                                {std.gpa ? std.gpa.toFixed(2) : '0.00'}%
                              </span>
                            </td>

                            {/* Tracking Credentials (Case Unrestricted Username & Password!) */}
                            <td className="px-5 py-4 space-y-1">
                              <div className="flex items-center gap-1.5 font-mono">
                                <span className="text-[10px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded tracking-wider">
                                  {std.registrationCode || std.id}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[10px]">
                                <span className="block">حساب:</span>
                                <span className="text-amber-700 font-bold">{std.username || 'بلا'}</span>
                                <span className="mx-0.5">/</span>
                                <span className="text-blue-700 font-bold">{std.password || 'بلا'}</span>
                              </div>
                            </td>

                            {/* Phones & Contacts */}
                            <td className="px-5 py-4 space-y-1">
                              <div className="flex items-center gap-1 text-slate-700 font-mono">
                                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{std.phone}</span>
                              </div>
                              {std.phoneSecondary && (
                                <div className="flex items-center gap-1 text-slate-500 font-mono">
                                  <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span>{std.phoneSecondary}</span>
                                </div>
                              )}
                            </td>

                            {/* Registration Dates */}
                            <td className="px-5 py-4 text-slate-500 font-mono">{std.registrationDate}</td>

                            {/* Actions & Status Control Cell */}
                            <td className="px-5 py-4">
                              <div className="flex flex-col gap-2 items-center justify-center">
                                {/* Status select dropdown with editStatus permission check */}
                                <div className="flex items-center gap-1.5 justify-center">
                                  <select
                                    value={std.status}
                                    onChange={(e) => onUpdateStatus(std.id, e.target.value as any)}
                                    disabled={!loggedRegAdmin.permissions.editStatus || isVisitor}
                                    className={`text-[10px] font-extrabold px-2 py-1 rounded bg-white border outline-none text-center cursor-pointer transition-all ${
                                      std.status === 'accepted' ? 'border-emerald-300 text-emerald-800 bg-emerald-50/50 hover:bg-emerald-50' :
                                      std.status === 'rejected' ? 'border-rose-300 text-rose-800 bg-rose-50/50 hover:bg-rose-50' :
                                      'border-amber-300 text-amber-800 bg-amber-50/50 hover:bg-amber-55'
                                    }`}
                                  >
                                    <option value="pending">📄 معلق</option>
                                    <option value="accepted">✅ مقبول</option>
                                    <option value="rejected">❌ مرفوض</option>
                                  </select>
                                  
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    std.status === 'accepted' ? 'bg-emerald-500 animate-pulse' :
                                    std.status === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
                                  }`} />
                                </div>

                                {/* Action controls (Edit, Delete) with permission checks */}
                                <div className="flex items-center gap-1.5 justify-center">
                                  {loggedRegAdmin.permissions.editStatus && (
                                    <button
                                      type="button"
                                      onClick={() => triggerEditing(std)}
                                      disabled={isVisitor}
                                      className="p-1 px-1.5 text-blue-600 hover:text-blue-800 bg-blue-50/50 hover:bg-blue-50 border border-blue-200 text-[9px] font-black rounded transition-all flex items-center gap-1 cursor-pointer"
                                      title="تعديل تفاصيل استمارة الطالب"
                                    >
                                      <FolderEdit className="w-3.5 h-3.5 text-blue-500" />
                                      <span>تعديل</span>
                                    </button>
                                  )}

                                  {loggedRegAdmin.permissions.deleteRegistration && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (window.confirm(`هل أنت متأكد من رغبتك في حذف ملف الطالب (${std.name}) والترشيح بالكامل؟`)) {
                                          onDeleteStudent(std.id);
                                        }
                                      }}
                                      disabled={isVisitor}
                                      className="p-1 px-1.5 text-rose-600 hover:text-rose-800 bg-rose-50/50 hover:bg-rose-50 border border-rose-200 text-[9px] font-black rounded transition-all flex items-center gap-1 cursor-pointer"
                                      title="حذف الطالب من البوابة نهائياً"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                      <span>حذف</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            </>
            )}
          </motion.div>
        )}

      </AnimatePresence>

      {/* POPUP FULL INTEGRATED MODAL FOR EDITING STUDENT DETAILS */}
      <AnimatePresence>
        {editingStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl relative max-h-[92vh] overflow-y-auto space-y-4 text-right" 
              dir="rtl"
            >
              
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
                <h3 className="font-black text-sm sm:text-base text-white font-sans flex items-center gap-2">
                  <FolderEdit className="w-5 h-5 text-indigo-400" />
                  <span>تحديث وتعديل ملف بيانات الطالب الجديد</span>
                </h3>
                <button 
                  type="button" 
                  onClick={() => setEditingStudent(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold p-1 bg-slate-800 rounded-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAdminEditSubmit} className="space-y-4">
                
                {/* Name description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">الاسم الرباعي واللقب للطالب *</label>
                  <input 
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white"
                    required
                  />
                </div>

                {/* GPA and Custom Code */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">المعدل الكلي لشهادة الإعدادية % *</label>
                    <input 
                      type="number"
                      step="0.01"
                      min="50"
                      max="100"
                      value={editGpa}
                      onChange={(e) => setEditGpa(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white font-mono"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">كود التسجيل الممنوح لملفه للتتبع *</label>
                    <input 
                      type="text"
                      value={editRegCode}
                      onChange={(e) => setEditRegCode(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white font-mono font-bold tracking-wider"
                      required
                    />
                  </div>
                </div>

                {/* Combobox Departments selection list */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">القسم الدراسي المخصص له كملف قبول *</label>
                  <select 
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white appearance-none text-right"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Username and Password edit without lock constraint */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">اسم مستخدم الطالب (بلا شروط) *</label>
                    <input 
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white text-left font-mono"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">كلمة المرور (بلا قيود أو حظر) *</label>
                    <div className="relative">
                      <input 
                        type={showEditPassword ? "text" : "password"}
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white text-left font-mono"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditPassword(!showEditPassword)}
                        className="absolute left-3.5 top-3 text-slate-500 hover:text-slate-200 transition-colors"
                      >
                        {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Double phone numbers editing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">رقم الهاتف الأول للمكالمات *</label>
                    <input 
                      type="tel"
                      value={editPhone1}
                      onChange={(e) => setEditPhone1(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white text-left font-mono"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-300">رقم الهاتف الثاني (احتياطي)</label>
                    <input 
                      type="tel"
                      value={editPhone2}
                      onChange={(e) => setEditPhone2(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white text-left font-mono"
                    />
                  </div>
                </div>

                {/* Custom Notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-300">تفاصيل وسند تدقيق المعاملات والمستندات</label>
                  <textarea 
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 text-white font-sans text-right placeholder:text-slate-600"
                    placeholder="ملاحظات صحة الصدور، والكفيل، والمستندات..."
                  />
                </div>

                {/* Submissions buttons */}
                <div className="flex items-center gap-3 pt-3.5 border-t border-slate-800">
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    حفظ وتصديق تعديلات الملف
                  </button>
                  <button 
                    type="button"
                    onClick={() => setEditingStudent(null)}
                    className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    إلغاء التراجع
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
