import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserPlus, 
  User,
  Shield, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Check, 
  Lock, 
  Unlock, 
  Mail, 
  UserCheck, 
  AlertTriangle,
  Info,
  ShieldAlert,
  Sliders,
  Sparkles
} from 'lucide-react';
import { Supervisor } from '../types';

interface SupervisorsViewProps {
  supervisors: Supervisor[];
  currentUserEmail: string;
  onAddSupervisor: (supervisor: Omit<Supervisor, 'id' | 'addedDate'>) => void;
  onUpdatePermissions: (id: string, permissions: Supervisor['permissions']) => void;
  onUpdateStatus: (id: string, status: 'active' | 'suspended') => void;
  onDeleteSupervisor: (id: string) => void;
  onUpdatePassword: (id: string, password: string) => void;
  onUpdateUsername?: (id: string, username: string) => void;
}

export const SupervisorsView: React.FC<SupervisorsViewProps> = ({
  supervisors,
  currentUserEmail,
  onAddSupervisor,
  onUpdatePermissions,
  onUpdateStatus,
  onDeleteSupervisor,
  onUpdatePassword,
  onUpdateUsername
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<'supervisor' | 'assistant'>('supervisor');
  const [newPassword, setNewPassword] = useState('123456');
  
  // Password inline editing states
  const [editingSupId, setEditingSupId] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState('');
  const [tempUsername, setTempUsername] = useState('');
  const [editingUsernameSupId, setEditingUsernameSupId] = useState<string | null>(null);
  
  // Custom permissions state for new supervisor
  const [newPerms, setNewPerms] = useState({
    manageDocuments: true,
    manageStudents: true,
    manageStaff: false,
    manageSettings: false,
    manageSupervisors: false
  });

  const [errorMsg, setErrorMsg] = useState('');

  // Is current logged in user the primary admin?
  const primaryAdmin = supervisors.find(s => s.role === 'primary_admin');
  const isCurrentUserPrimary = currentUserEmail.toLowerCase() === (primaryAdmin?.email.toLowerCase() || 'wa2020hab@gmail.com');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!newName.trim() || !newEmail.trim() || !newUsername.trim()) {
      setErrorMsg('يرجى ملء جميع الحقول المطلوبة (الاسم والبريد واسم المستخدم) لمتابعة الإجراء.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(newEmail)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    const cleanUsername = newUsername.trim().toLowerCase();
    const usernamePattern = /^[a-zA-Z0-9_]+$/;
    if (!usernamePattern.test(cleanUsername)) {
      setErrorMsg('اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام وعلامة _ فقط بدون مسافات أو رموز خاصة.');
      return;
    }

    // Check if duplicate email
    if (supervisors.some(s => s.email.toLowerCase() === newEmail.toLowerCase())) {
      setErrorMsg('هذا البريد الإلكتروني مسجل بالفعل كمشرف أو مساعد في المنصة.');
      return;
    }

    // Check if duplicate username
    if (supervisors.some(s => (s.username && s.username.toLowerCase() === cleanUsername) || s.email.toLowerCase() === cleanUsername)) {
      setErrorMsg('اسم المستخدم هذا محجوز ومسجل بالفعل في المنصة كبريد أو اسم مستخدم.');
      return;
    }

    onAddSupervisor({
      name: newName,
      email: newEmail.toLowerCase(),
      username: cleanUsername,
      role: newRole,
      status: 'active',
      password: newPassword,
      permissions: {
        ...newPerms,
        // Only primary admins can potentially manage other supervisors unless explicitly given
        manageSupervisors: newRole === 'supervisor' ? newPerms.manageSupervisors : false
      }
    });

    // Reset Form
    setNewName('');
    setNewEmail('');
    setNewUsername('');
    setNewRole('supervisor');
    setNewPassword('123456');
    setNewPerms({
      manageDocuments: true,
      manageStudents: true,
      manageStaff: false,
      manageSettings: false,
      manageSupervisors: false
    });
    setShowAddModal(false);
  };

  const togglePerm = (supervisorId: string, permKey: keyof Supervisor['permissions']) => {
    const supervisor = supervisors.find(s => s.id === supervisorId);
    if (!supervisor) return;

    // Protection logic for primary admin
    if (supervisor.role === 'primary_admin') {
      alert('لا يمكن تعديل صلاحيات المالك المشرف الرئيسي لحماية أمن النظام.');
      return;
    }

    // User is updating other supervisors, check permission
    const updatedPerms = {
      ...supervisor.permissions,
      [permKey]: !supervisor.permissions[permKey]
    };
    onUpdatePermissions(supervisorId, updatedPerms);
  };

  const handleStatusToggle = (supervisor: Supervisor) => {
    if (supervisor.role === 'primary_admin') {
      alert('لا يمكن إيقاف الحساب الرئيسي للمالك في البوابة.');
      return;
    }
    const newStatus = supervisor.status === 'active' ? 'suspended' : 'active';
    onUpdateStatus(supervisor.id, newStatus);
  };

  const handleSavePassword = (id: string) => {
    if (!tempPassword.trim()) {
      alert('الرجاء عدم إبقاء حقل الرمز السري فارغاً.');
      return;
    }
    onUpdatePassword(id, tempPassword);
    setEditingSupId(null);
  };

  const handleSaveUsername = (id: string) => {
    const cleanUser = tempUsername.trim().toLowerCase();
    if (!cleanUser) {
      alert('الرجاء عدم إبقاء حقل اسم المستخدم فارغاً.');
      return;
    }
    const usernamePattern = /^[a-zA-Z0-9_]+$/;
    if (!usernamePattern.test(cleanUser)) {
      alert('اسم المستخدم يجب أن يحتوي على أحرف إنجليزية وأرقام وعلامة _ فقط بدون مسافات أو رموز خاصة.');
      return;
    }
    // Check duplicate
    if (supervisors.some(s => s.id !== id && ((s.username && s.username.toLowerCase() === cleanUser) || s.email.toLowerCase() === cleanUser))) {
      alert('اسم المستخدم هذا محجوز ومسجل بالفعل لمشرف أو بريد آخر.');
      return;
    }
    if (onUpdateUsername) {
      onUpdateUsername(id, cleanUser);
    }
    setEditingUsernameSupId(null);
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <Shield className="w-5 h-5 animate-pulse" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">إدارة المشرفين والصلاحيات الأكاديمية</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-medium">
            تمنحك هذه اللوحة الأداة الكاملة لتسجيل الكوادر الإدارية والتحكم بمستوى الوصول لصناديق البريد والطلبة.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/20 text-white font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer self-start md:self-center"
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة مشرف/مساعد جديد</span>
        </button>
      </div>

      {/* Info Notice about Google Principal Admin */}
      <div className="bg-blue-950/20 border border-blue-900/35 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-right">
        <div className="flex gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400 mt-0.5 shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-xs font-extrabold text-blue-200">المالك الرئيسي للبوابة: <span className="font-mono text-cyan-400">wa2020hab@gmail.com</span></h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              تم تحديد هذا البريد المعتمد كـ <span className="text-emerald-400 font-bold">الادمن الرئيسي ذو الصلاحية المطلقة</span> المرتبط بتسجيل الدخول عن طريق حسابات Google.
            </p>
          </div>
        </div>
        <div className="text-[10px] bg-blue-900/30 text-blue-300 font-extrabold px-2.5 py-1 rounded-md border border-blue-800/40 shrink-0 font-mono">
          Google Auto-Auth Verified
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RIGHT 2 COLUMNS: Supervisors List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
              <span className="text-xs font-black text-slate-300 uppercase">قائمة المشرفين المسجلين بالمجلس</span>
              <span className="text-[10px] font-mono font-bold text-slate-500">{supervisors.length} حسابات إجمالية</span>
            </div>

            <div className="p-4 sm:p-6 space-y-6">
              {supervisors.map((sup) => {
                const isPrimary = sup.role === 'primary_admin';
                const isSuspended = sup.status === 'suspended';
                const isSelf = sup.email.toLowerCase() === currentUserEmail.toLowerCase();
                
                return (
                  <div 
                    key={sup.id} 
                    className={`p-6 rounded-2xl border transition-all duration-350 space-y-5 relative overflow-hidden ${
                      isSuspended 
                        ? 'bg-slate-950/20 border-slate-900/60 opacity-75' 
                        : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/60 shadow-lg shadow-black/10 hover:shadow-black/20'
                    }`}
                  >
                    {/* Card Header: Name, Avatar, Role badge & Action controls */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/50">
                      <div className="flex items-center gap-3">
                        {/* Modern Character Avatar */}
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm uppercase shrink-0 shadow-inner ${
                          isPrimary 
                            ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                            : sup.role === 'supervisor'
                            ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                            : 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {sup.name.charAt(0)}
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm sm:text-base text-slate-100">{sup.name}</span>
                            {isSelf && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-black">
                                أنت
                              </span>
                            )}
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-1.5">
                            {/* Role Tag */}
                            {isPrimary ? (
                              <span className="text-[9px] px-2 py-0.5 rounded font-extrabold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                المالك الرئيسي للبوابة
                              </span>
                            ) : sup.role === 'supervisor' ? (
                              <span className="text-[9px] px-2 py-0.5 rounded font-extrabold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                مشرف معتمد
                              </span>
                            ) : (
                              <span className="text-[9px] px-2 py-0.5 rounded font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                مساعد إداري
                              </span>
                            )}

                            {/* Status Tag */}
                            {isSuspended ? (
                              <span className="text-[9px] px-2 py-0.5 rounded font-extrabold bg-red-500/15 text-red-400 border border-red-500/20 flex items-center gap-1">
                                <XCircle className="w-3 h-3 text-red-400" />
                                <span>موقف مؤقتاً</span>
                              </span>
                            ) : (
                              <span className="text-[9px] px-2 py-0.5 rounded font-extrabold bg-cyan-500/15 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3 text-cyan-400 animate-pulse" />
                                <span>نشط</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons on the side */}
                      <div className="flex items-center gap-2 self-start sm:self-center">
                        {!isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleStatusToggle(sup)}
                            disabled={!isCurrentUserPrimary}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              isSuspended 
                                ? 'bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 border-emerald-900/30'
                                : 'bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border-rose-900/30'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {isSuspended ? 'تنشيط الحساب' : 'إيقاف الحساب'}
                          </button>
                        )}

                        {!isPrimary && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من سحب صلاحيات وحذف المشرف [${sup.name}] نهائياً من البوابة؟`)) {
                                onDeleteSupervisor(sup.id);
                              }
                            }}
                            disabled={!isCurrentUserPrimary}
                            className="p-2 rounded-xl bg-red-950/15 hover:bg-red-950/45 text-rose-500 hover:text-rose-450 border border-red-900/20 hover:border-red-900/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="حذف وحظر فوري للمشرف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Card Body Grid: Info Details vs Permissions Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                      
                      {/* Left Block: Account Details */}
                      <div className="space-y-3.5 bg-slate-950/40 p-4 rounded-xl border border-slate-800/45 text-right">
                        <div className="pb-1.5 border-b border-slate-850 flex items-center gap-2 text-xs font-bold text-slate-300">
                          <User className="w-4 h-4 text-slate-500" />
                          <span>بيانات تسجيل الدخول</span>
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-500 font-extrabold">البريد الإلكتروني المخصص:</span>
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            <span className="font-mono text-xs text-slate-350 select-all leading-normal break-all">{sup.email}</span>
                          </div>
                        </div>

                        {/* Username */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-500 font-extrabold">اسم المستخدم البديل:</span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <User className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            {editingUsernameSupId === sup.id ? (
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="text"
                                  value={tempUsername}
                                  onChange={(e) => setTempUsername(e.target.value)}
                                  className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-xs font-mono focus:outline-hidden focus:border-blue-500 text-center w-36"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveUsername(sup.id)}
                                  className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingUsernameSupId(null)}
                                  className="p-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-md transition-colors cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs text-cyan-400 bg-cyan-950/40 px-2.5 py-0.5 rounded-lg border border-cyan-900/30">
                                  {sup.username || 'لم يحدد'}
                                </span>
                                {isCurrentUserPrimary && !isPrimary && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingUsernameSupId(sup.id);
                                      setTempUsername(sup.username || '');
                                    }}
                                    className="text-[10px] text-cyan-500 hover:text-cyan-400 hover:underline cursor-pointer font-bold"
                                  >
                                    (تعديل اسم المستخدم)
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-500 font-extrabold">الرمز السري الخاص بالحساب:</span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            {editingSupId === sup.id ? (
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="text"
                                  value={tempPassword}
                                  onChange={(e) => setTempPassword(e.target.value)}
                                  className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 text-xs font-mono focus:outline-hidden focus:border-blue-500 text-center w-36"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSavePassword(sup.id)}
                                  className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingSupId(null)}
                                  className="p-1.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-md transition-colors cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs text-blue-400 bg-blue-950/40 px-2.5 py-0.5 rounded-lg border border-blue-900/30">
                                  {sup.password || '123456'}
                                </span>
                                {isCurrentUserPrimary && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSupId(sup.id);
                                      setTempPassword(sup.password || '123456');
                                    }}
                                    className="text-[10px] text-blue-500 hover:text-blue-400 hover:underline cursor-pointer font-bold"
                                  >
                                    (تعديل الرمز)
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Joined Date */}
                        <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[10px] text-slate-500">
                          <span>تاريخ الانضمام للبوابة:</span>
                          <span className="font-mono text-slate-400">{sup.addedDate}</span>
                        </div>
                      </div>

                      {/* Right Block: Permissions Matrix */}
                      <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-800/45 flex flex-col justify-between">
                        <div>
                          <div className="pb-1.5 border-b border-slate-850 flex items-center gap-2 text-xs font-bold text-slate-300 mb-3">
                            <Sliders className="w-4 h-4 text-slate-500" />
                            <span>منظومة الصلاحيات ومستوى الوصول للأنظمة</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {[
                              { key: 'manageDocuments', label: 'البريد والوارد' },
                              { key: 'manageStudents', label: 'تسجيل الطلبة' },
                              { key: 'manageStaff', label: 'شؤون التدريسيين' },
                              { key: 'manageSettings', label: 'الإعدادات والاعتماد' },
                              { key: 'manageSupervisors', label: 'إدارة المشرفين' }
                            ].map((perm) => {
                              const hasIt = sup.permissions[perm.key as keyof Supervisor['permissions']];
                              return (
                                <button
                                  key={perm.key}
                                  type="button"
                                  disabled={isPrimary || !isCurrentUserPrimary}
                                  onClick={() => togglePerm(sup.id, perm.key as keyof Supervisor['permissions'])}
                                  className={`text-[11px] px-3 py-2 rounded-xl border font-bold transition-all flex items-center justify-between gap-2 leading-none w-full ${
                                    isPrimary 
                                      ? 'bg-slate-900/50 border-slate-850 text-slate-500 cursor-not-allowed'
                                      : hasIt
                                      ? 'bg-blue-600/10 text-blue-400 border-blue-500/20 hover:bg-blue-600/15'
                                      : 'bg-slate-900/20 text-slate-500 border-slate-800 hover:bg-slate-800/20'
                                  }`}
                                >
                                  <span>{perm.label}</span>
                                  {hasIt ? (
                                    <span className="flex items-center gap-0.5 text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded-md font-bold border border-blue-500/15 shrink-0">
                                      <span>مفعل</span>
                                      <Check className="w-2.5 h-2.5 shrink-0" />
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-0.5 text-[9px] bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded-md font-bold border border-slate-850 shrink-0">
                                      <span>معطل</span>
                                      <Lock className="w-2.5 h-2.5 shrink-0" />
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {isPrimary && (
                          <div className="mt-3 text-[10px] text-indigo-400 bg-indigo-950/20 p-2.5 rounded-xl border border-indigo-900/30 text-center font-bold">
                            مالك البوابة يمتلك صلاحيات إدارة البنية التحتية والوصول الكامل لجميع الأنظمة افتراضياً.
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>


        {/* LEFT COLUMN: Educational & Access instructions */}
        <div className="space-y-4">
          
          <div className="bg-gradient-to-tr from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800/80 space-y-4 shadow-xs">
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
              <ShieldAlert className="w-5 h-5 text-indigo-400" />
              <span>مستويات الأمان والصلاحيات</span>
            </h3>

            <div className="space-y-3.5 text-xs text-slate-300 font-medium leading-relaxed">
              <div className="flex gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                <p>
                  <strong className="text-indigo-400">المالك (Primary Admin):</strong> يملك الصلاحية لتسجيل مشرفين إضافيين وتعديل أو إلغاء صلاحياتهم في أي وقت.
                </p>
              </div>

              <div className="flex gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                <p>
                  <strong className="text-blue-400">المشرف (Supervisor):</strong> يتم منحه أدوار محددة للقيام بالعمليات اليومية مثل أرشفة الملفات وإدارة البيانات.
                </p>
              </div>

              <div className="flex gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <p>
                  <strong className="text-emerald-400">المساعد (Assistant):</strong> يقتصر وصوله عموماً على الصناديق الخدمية والرد على طلبات الطلاب دون القدرة على تعديل الإعدادات.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800/85 pt-4">
              <div className="flex items-start gap-2 bg-yellow-950/20 text-amber-400 p-3 rounded-xl border border-yellow-900/30 text-[11px] leading-relaxed">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  ملاحظة هامة: لا يمكن لأي مشرف لا يملك صلاحية <strong>"إدارة المشرفين بالمنصة"</strong> إبرام أي تعديلات على المشرفين الآخرين أو ترقيتهم.
                </span>
              </div>
            </div>
          </div>

          {/* Quick instructions on how to simulate other accounts */}
          <div className="bg-slate-900/45 border border-slate-850 p-5 rounded-2xl space-y-3">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1">
              <Info className="w-4 h-4 text-slate-400" />
              <span>كيفية اختبار الدخول السحابي؟</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              لاستعراض البوابة بأي من الصلاحيات المخصصة للمشرفين أعلاه، توجه لدليل صفحة <strong>"تسجيل الدخول"</strong> واختر بوابتك المفضلة أو سجل الدخول السريع بحساب Google.
            </p>
          </div>

        </div>

      </div>

      {/* Add Supervisor Dialog Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 w-full max-w-xl overflow-hidden shadow-2xl relative"
            >
              
              <div className="p-6 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-blue-500" />
                  <h3 className="font-extrabold text-base">إضافة مشرف إداري معتمد بالكلية</h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 px-2.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-red-950/40 border border-red-900 text-xs text-red-400 font-bold rounded-xl text-right">
                    <span>⚠️ {errorMsg}</span>
                  </div>
                )}

                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-350">الاسم الكامل للمشرف المعتمد *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="مثال: أ.م.د. عمار حميد العبيدي"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-slate-200 text-right focus:outline-hidden transition-all"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-350">البريد الإلكتروني الرسمي أو الشخصي *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="example@gmail.com أو alhuda.edu.iq"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-slate-200 text-right focus:outline-hidden transition-all font-mono"
                  />
                  <p className="text-[10px] text-slate-500">سيتمكن هذا الموظف من استخدام هذا البريد لتسجيل الدخول السحابي.</p>
                </div>

                {/* Username */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-350">اسم المستخدم الفريد للدخول *</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="مثال: amar_it"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-slate-200 text-right focus:outline-hidden transition-all font-mono"
                  />
                  <p className="text-[10px] text-slate-500">سيتمكن هذا الموظف من استخدام هذا الاسم لتسجيل الدخول كبديل عن بريده الإلكتروني (أحرف إنجليزية وأرقام وعلامة _ فقط).</p>
                </div>

                {/* Role */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-350">رتبة الحساب في البوابة الموحدة</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-slate-200 text-right focus:outline-hidden transition-all"
                  >
                    <option value="supervisor">مشرف أكاديمي (Supervisor)</option>
                    <option value="assistant">مساعد شؤون إدارية (Assistant)</option>
                  </select>
                </div>

                {/* Initial Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-350">الرمز السري المبدئي للدخول *</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="ضع رمز سري مبدئي للمشرف (مثال: 123456)"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:border-blue-500 text-slate-200 text-right focus:outline-hidden transition-all font-mono"
                  />
                  <p className="text-[10px] text-slate-500">سيتم تدوين هذا الرمز في حساب المشرف الجديد مباشرة ويمكنه استخدامه لتسجيل الدخول الفوري.</p>
                </div>

                {/* Setup Permissions */}
                <div className="border-t border-slate-800 pt-3 space-y-3">
                  <span className="text-xs font-bold text-slate-300 block">تحديد الصلاحيات المبدئية:</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { key: 'manageDocuments', label: 'أرشفة المكاتبات والبريد الصادر والوارد' },
                      { key: 'manageStudents', label: 'إدارة ملفات وتسجيل الطلاب الجدد' },
                      { key: 'manageStaff', label: 'تعديل بيانات الكاتب الوظيفي والتدريسي' },
                      { key: 'manageSettings', label: 'التحكم بإعدادات البوابة وشروط الاعتماد' },
                      { key: 'manageSupervisors', label: 'إدارة شؤون وإلغاء صلاحيات المشرفين' }
                    ].map((item) => (
                      <label 
                        key={item.key} 
                        className="flex items-center gap-2 p-2.5 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-800 transition-all cursor-pointer text-right text-[11px]"
                      >
                        <input
                          type="checkbox"
                          checked={newPerms[item.key as keyof typeof newPerms]}
                          onChange={(e) => setNewPerms(prev => ({ ...prev, [item.key]: e.target.checked }))}
                          className="rounded text-blue-600 focus:ring-0 bg-slate-900 border-slate-800 h-4 w-4 shrink-0"
                        />
                        <span className="text-slate-300 font-medium leading-tight">{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                  >
                    إلغاء الأمر
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
                  >
                    حفظ الحساب والصلاحيات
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
