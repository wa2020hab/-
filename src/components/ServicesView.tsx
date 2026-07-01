import React, { useState, useEffect } from 'react';
import { SupportTicket, SiteSettings } from '../types';
import { db, saveDocument, deleteDocument } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { 
  Plus, 
  HelpCircle, 
  UploadCloud, 
  X, 
  Trash2, 
  ExternalLink,
  Sparkles,
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Ticket, 
  Check,
  Award,
  GraduationCap,
  ShieldAlert,
  Terminal,
  Settings,
  Flame,
  Globe,
  FolderEdit,
  Calendar,
  Wrench,
  Shield,
  BookOpen,
  Cpu,
  CreditCard,
  FileSignature,
  Layers,
  MessageSquare,
  School,
  Activity,
  Edit3
} from 'lucide-react';

interface ServicesViewProps {
  tickets: SupportTicket[];
  onAddTicket: (ticket: Omit<SupportTicket, 'id' | 'date'>) => void;
  onUpdateTicketStatus: (id: string, status: 'pending' | 'in_progress' | 'resolved') => void;
  settings: SiteSettings;
  isVisitor?: boolean;
  onSaveSettings?: (settings: SiteSettings) => Promise<void> | void;
}

export interface CustomService {
  id: string;
  title: string;
  description: string;
  link?: string;
  target: 'student' | 'staff';
  iconType: 'upload' | 'ai';
  iconUrl?: string; // Standard base64 uploaded image url
  aiSvg?: string; // Procedurally generated stylized vector markup
}

// Procedural AI-Themed SVG Generator based on prompt keywords (enhanced with beautiful dark-theme compliant attributes)
export const getAiIconSvg = (prompt: string): string => {
  const p = prompt.toLowerCase();
  
  // 1. Graduation / Study / Academy
  if (p.includes('تخرج') || p.includes('شهادة') || p.includes('دراسة') || p.includes('طالب') || p.includes('جامع') || p.includes('كلية') || p.includes('أكاديم') || p.includes('وثيقة') || p.includes('grad') || p.includes('study') || p.includes('student')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-emerald-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-cap-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#34d399" />
            <stop offset="100%" stop-color="#059669" />
          </linearGradient>
        </defs>
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" stroke="url(#grad-cap-glow)" stroke-width="2"/>
        <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
        <circle cx="12" cy="12" r="1.5" fill="#34d399"/>
      </svg>
    `;
  }
  
  // 2. Networks / Connection / Cloud / Cyber / Web / IT
  if (p.includes('شبكة') || p.includes('اتصال') || p.includes('سحاب') || p.includes('سيبران') || p.includes('خادم') || p.includes('ويب') || p.includes('تكنو') || p.includes('net') || p.includes('connect') || p.includes('cloud') || p.includes('server') || p.includes('web')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-teal-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-web-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2dd4bf" />
            <stop offset="100%" stop-color="#0f766e" />
          </linearGradient>
        </defs>
        <rect x="16" y="16" width="6" height="6" rx="1.5" stroke="url(#grad-web-glow)" stroke-width="2" />
        <rect x="2" y="16" width="6" height="6" rx="1.5" stroke="url(#grad-web-glow)" stroke-width="2" />
        <rect x="9" y="2" width="6" height="6" rx="1.5" stroke="url(#grad-web-glow)" stroke-width="2" />
        <path d="M12 8v8M5 16v-4h14v4" stroke="url(#grad-web-glow)" stroke-width="1.5" />
      </svg>
    `;
  }
  
  // 3. Hardware / Software / Computer / Coding / Programming
  if (p.includes('حاسوب') || p.includes('جهاز') || p.includes('برمج') || p.includes('تقني') || p.includes('كود') || p.includes('برمجة') || p.includes('شاشة') || p.includes('comp') || p.includes('code') || p.includes('soft') || p.includes('prog')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-cyan-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-code-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#22d3ee" />
            <stop offset="100%" stop-color="#0891b2" />
          </linearGradient>
        </defs>
        <rect x="2" y="3" width="20" height="14" rx="2" stroke="url(#grad-code-glow)" stroke-width="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <path d="m7 7 3 3-3 3M13 13h4" stroke="#22d3ee" stroke-width="2" />
      </svg>
    `;
  }
  
  // 4. Leave / Date / Calendar / Time / Clock
  if (p.includes('إجازة') || p.includes('زمن') || p.includes('وقت') || p.includes('تاريخ') || p.includes('يوم') || p.includes('ساعة') || p.includes('كالند') || p.includes('leave') || p.includes('time') || p.includes('date') || p.includes('cal') || p.includes('clock') || p.includes('غياب')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-amber-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-time-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
        </defs>
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="url(#grad-time-glow)" stroke-width="2" />
        <line x1="16" y1="2" x2="16" y2="6" stroke="url(#grad-time-glow)" stroke-width="2" />
        <line x1="8" y1="2" x2="8" y2="6" stroke="url(#grad-time-glow)" stroke-width="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="m9 16 2 2 4-4" stroke="#fbbf24" stroke-width="2" />
      </svg>
    `;
  }
  
  // 5. Maintenance / Tools / Support / Wrench / Hardware Troubleshooting
  if (p.includes('صيانة') || p.includes('دعم') || p.includes('معدات') || p.includes('أداة') || p.includes('عطل') || p.includes('تصليح') || p.includes('maint') || p.includes('fix') || p.includes('tool') || p.includes('gear')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-blue-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-tools-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#60a5fa" />
            <stop offset="100%" stop-color="#2563eb" />
          </linearGradient>
        </defs>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="url(#grad-tools-glow)" stroke-width="2"/>
        <circle cx="12" cy="12" r="3" />
      </svg>
    `;
  }
  
  // 6. Security / Protection / Verify / Badge / Shield / Validation
  if (p.includes('حماية') || p.includes('أمن') || p.includes('تصديق') || p.includes('وثوق') || p.includes('صحة') || p.includes('فحص') || p.includes('قفل') || p.includes('sec') || p.includes('protect') || p.includes('shield') || p.includes('verify')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-indigo-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-sec-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#818cf8" />
            <stop offset="100%" stop-color="#4f46e5" />
          </linearGradient>
        </defs>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="url(#grad-sec-glow)" stroke-width="2"/>
        <path d="m9 12 2 2 4-4" stroke="#818cf8" stroke-width="2" />
      </svg>
    `;
  }
  
  // 7. Research / Book / Library / Studies
  if (p.includes('بحث') || p.includes('كتاب') || p.includes('مكتبة') || p.includes('مخطط') || p.includes('قراءة') || p.includes('أطروحة') || p.includes('درس') || p.includes('read') || p.includes('book') || p.includes('library') || p.includes('research')) {
    return `
      <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-rose-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <defs>
          <linearGradient id="grad-research-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fb7185" />
            <stop offset="100%" stop-color="#e11d48" />
          </linearGradient>
        </defs>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="url(#grad-research-glow)" stroke-width="2"/>
        <line x1="8" y1="6" x2="16" y2="6" stroke="#fb7185" />
        <line x1="8" y1="10" x2="16" y2="10" stroke="#fb7185" />
      </svg>
    `;
  }

  // DEFAULT Abstract Dynamic Glowing Core
  return `
    <svg viewBox="0 0 24 24" fill="none" class="w-10 h-10 text-emerald-400" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="grad-default" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#34d399" />
          <stop offset="100%" stop-color="#0d9488" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" stroke="url(#grad-default)" stroke-width="2"/>
      <circle cx="12" cy="12" r="3" fill="url(#grad-default)"/>
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#34d399" />
    </svg>
  `;
};

// Automatic Intelligent Icon Determiner mapping common service titles to glowing Lucide components
export const getServiceIconByTitle = (title: string) => {
  const p = title.toLowerCase();
  
  // 1. Graduation / Degrees / Certificates / Academy
  if (p.includes('تخرج') || p.includes('شهادة') || p.includes('دراسة') || p.includes('طالب') || p.includes('جامع') || p.includes('كلية') || p.includes('أكاديم') || p.includes('وثيقة') || p.includes('معدل') || p.includes('grad') || p.includes('study') || p.includes('student')) {
    return {
      Icon: GraduationCap,
      colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      glow: 'shadow-emerald-500/10 hover:border-emerald-500/30'
    };
  }
  
  // 2. Leave / Absence / Calendar / Timing
  if (p.includes('إجازة') || p.includes('زمن') || p.includes('وقت') || p.includes('تاريخ') || p.includes('يوم') || p.includes('ساعة') || p.includes('كالند') || p.includes('غياب') || p.includes('leave') || p.includes('time') || p.includes('date') || p.includes('cal') || p.includes('clock')) {
    return {
      Icon: Calendar,
      colorClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      glow: 'shadow-cyan-500/10 hover:border-cyan-500/30'
    };
  }

  // 3. Maintenance / Technical Services / Fixing
  if (p.includes('صيانة') || p.includes('دعم') || p.includes('معدات') || p.includes('أداة') || p.includes('عطل') || p.includes('تصليح') || p.includes('maint') || p.includes('fix') || p.includes('tool') || p.includes('gear')) {
    return {
      Icon: Wrench,
      colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      glow: 'shadow-amber-500/10 hover:border-amber-500/30'
    };
  }

  // 4. Security / Verification / Permissions / Protection
  if (p.includes('حماية') || p.includes('أمن') || p.includes('تصديق') || p.includes('وثوق') || p.includes('صحة') || p.includes('فحص') || p.includes('قفل') || p.includes('هوية') || p.includes('باج') || p.includes('id') || p.includes('sec') || p.includes('protect') || p.includes('shield') || p.includes('verify')) {
    return {
      Icon: Shield,
      colorClass: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      glow: 'shadow-indigo-500/10 hover:border-indigo-500/30'
    };
  }

  // 5. Research / Library / Books / Science
  if (p.includes('بحث') || p.includes('كتاب') || p.includes('مكتبة') || p.includes('مخطط') || p.includes('قراءة') || p.includes('أطروحة') || p.includes('درس') || p.includes('علم') || p.includes('read') || p.includes('book') || p.includes('library') || p.includes('research')) {
    return {
      Icon: BookOpen,
      colorClass: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
      glow: 'shadow-rose-500/10 hover:border-rose-500/30'
    };
  }

  // 6. Cyber / Website / Portals / Emails / Online
  if (p.includes('شبكة') || p.includes('اتصال') || p.includes('سحاب') || p.includes('سيبران') || p.includes('خادم') || p.includes('ويب') || p.includes('تكنو') || p.includes('net') || p.includes('connect') || p.includes('cloud') || p.includes('server') || p.includes('web') || p.includes('بريد') || p.includes('موقع')) {
    return {
      Icon: Globe,
      colorClass: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
      glow: 'shadow-teal-500/10 hover:border-teal-500/30'
    };
  }

  // 7. Systems / Processors / Hardware / IT / Electronics
  if (p.includes('حاسوب') || p.includes('جهاز') || p.includes('برمج') || p.includes('تقني') || p.includes('كود') || p.includes('برمجة') || p.includes('شاشة') || p.includes('معالج') || p.includes('comp') || p.includes('code') || p.includes('soft') || p.includes('prog') || p.includes('cpu')) {
    return {
      Icon: Cpu,
      colorClass: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      glow: 'shadow-purple-500/10 hover:border-purple-500/30'
    };
  }

  // 8. Finance / Payment / Installments / Fees
  if (p.includes('مالي') || p.includes('دفع') || p.includes('رسوم') || p.includes('قسط') || p.includes('أقساط') || p.includes('حسابات') || p.includes('راتب') || p.includes('pay') || p.includes('card') || p.includes('fee')) {
    return {
      Icon: CreditCard,
      colorClass: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
      glow: 'shadow-yellow-500/10 hover:border-yellow-500/30'
    };
  }

  // 9. Official Letters / Documents / Appraisals / Requests / Applications
  if (p.includes('خطاب') || p.includes('تأييد') || p.includes('براءة') || p.includes('كتاب') || p.includes('طلب') || p.includes('استمارة') || p.includes('رسالة') || p.includes('تعهد') || p.includes('مخاطبة') || p.includes('توصية') || p.includes('letter') || p.includes('form') || p.includes('confirm')) {
    return {
      Icon: FileSignature,
      colorClass: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      glow: 'shadow-blue-500/10 hover:border-blue-500/30'
    };
  }

  // 10. General School / Dept Services
  if (p.includes('مدرسة') || p.includes('معهد') || p.includes('قسم') || p.includes('رئاسة') || p.includes('كلية')) {
    return {
      Icon: School,
      colorClass: 'text-indigo-350 bg-indigo-500/10 border-indigo-500/20',
      glow: 'shadow-indigo-500/10'
    };
  }

  // Default Glow Smart Core
  return {
    Icon: Sparkles,
    colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    glow: 'shadow-emerald-500/10'
  };
};

export const ServicesView: React.FC<ServicesViewProps> = ({
  tickets,
  onAddTicket,
  onUpdateTicketStatus,
  settings,
  isVisitor = false,
  onSaveSettings
}) => {
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);

  // States for services page header inline edit
  const [isEditingPageHeader, setIsEditingPageHeader] = useState(false);
  const [pageTitle, setPageTitle] = useState(settings.servicesPageTitle || "بوابة الخدمات والطلبات الإلكترونية الكلية");
  const [pageDesc, setPageDesc] = useState(settings.servicesPageDesc || "تقديم الطلبات الورقية، إصدار الوثائق وتمرير الإجازات والتقييمات للقسم بشكل رقمي تماماً عبر المنظومة.");

  useEffect(() => {
    setPageTitle(settings.servicesPageTitle || "بوابة الخدمات والطلبات الإلكترونية الكلية");
    setPageDesc(settings.servicesPageDesc || "تقديم الطلبات الورقية، إصدار الوثائق وتمرير الإجازات والتقييمات للقسم بشكل رقمي تماماً عبر المنظومة.");
  }, [settings]);

  // Dynamic services states synced with Firestore
  const [services, setServices] = useState<CustomService[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'custom_services'), (s) => {
      const list: CustomService[] = [];
      s.forEach(d => list.push(d.data() as CustomService));
      list.sort((a, b) => b.id.localeCompare(a.id));
      setServices(list);
    });
    return () => unsub();
  }, []);

  // Submit support ticket form state elements
  const [requesterName, setRequesterName] = useState('');
  const [role, setRole] = useState<'student' | 'staff'>('student');
  const [ticketType, setTicketType] = useState<string>('طلب وثيقة تخرج');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  // Add Service Form State Elements
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceLink, setNewServiceLink] = useState('');
  const [newServiceTarget, setNewServiceTarget] = useState<'student' | 'staff'>('student');
  
  const [iconMode, setIconMode] = useState<'upload' | 'ai'>('upload');
  const [uploadedIcon, setUploadedIcon] = useState<string | null>(null);
  
  // AI Generation States
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiStep, setAiStep] = useState('');
  const [aiProgress, setAiProgress] = useState(0);
  const [generatedAiSvg, setGeneratedAiSvg] = useState<string | null>(null);

  // Custom Service Editing States
  const [editingService, setEditingService] = useState<CustomService | null>(null);
  const [editServiceTitle, setEditServiceTitle] = useState('');
  const [editServiceDesc, setEditServiceDesc] = useState('');
  const [editServiceLink, setEditServiceLink] = useState('');
  const [editServiceTarget, setEditServiceTarget] = useState<'student' | 'staff'>('student');
  const [editIconMode, setEditIconMode] = useState<'upload' | 'ai'>('upload');
  const [editUploadedIcon, setEditUploadedIcon] = useState<string | null>(null);

  const startEditingService = (service: CustomService) => {
    setEditingService(service);
    setEditServiceTitle(service.title);
    setEditServiceDesc(service.description);
    setEditServiceLink(service.link || '');
    setEditServiceTarget(service.target);
    setEditIconMode(service.iconType);
    setEditUploadedIcon(service.iconUrl || null);
  };

  const handleEditServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    if (!editServiceTitle.trim() || !editServiceDesc.trim()) {
      alert('اسم الخدمة والوصف حقلان إلزاميان لإتاحة الخدمة في المنظومة.');
      return;
    }

    const brandSvg = editIconMode === 'ai' ? getAiIconSvg(editServiceTitle) : undefined;

    const updated: CustomService = {
      ...editingService,
      title: editServiceTitle,
      description: editServiceDesc,
      link: editServiceLink.trim() ? editServiceLink : undefined,
      target: editServiceTarget,
      iconType: editIconMode,
      iconUrl: editIconMode === 'upload' && editUploadedIcon ? editUploadedIcon : undefined,
      aiSvg: editIconMode === 'ai' ? brandSvg : undefined
    };

    saveDocument('custom_services', editingService.id, updated);
    setEditingService(null);
    alert('تم تعديل وحفظ الخدمة بنجاح.');
  };

  const handleFileChangeEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditUploadedIcon(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requesterName || !subject || !description) {
      alert('يرجى ملء كافة الحقول المطلوبة للمتابعة الإدارية بالقسم.');
      return;
    }
    onAddTicket({
      requesterName,
      role,
      type: ticketType,
      subject,
      description
    });
    // Reset ticket fields
    setRequesterName('');
    setSubject('');
    setDescription('');
    setShowApplyForm(false);
    alert('تم إرسال طلبكم الخدمي بنجاح إلى وحدة الشؤون الإدارية الأكاديمية بالقسم.');
  };

  // Convert uploaded image to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedIcon(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // AI Prompt SVG Generator Sequence Animation
  const handleGenerateAiIcon = () => {
    if (!aiPrompt.trim()) {
      alert('يرجى إدخال وصف رمزي أولاً لتوليد مصفوفة الأيقونة.');
      return;
    }
    
    setIsGeneratingAi(true);
    setAiProgress(10);
    setAiStep('بانتظار نموذج الذكاء الاصطناعي لتأويل الوصف...');

    setTimeout(() => {
      setAiProgress(40);
      setAiStep('برمجة ورسم الأشكال الاتجاهية الهندسية والـ Vectors...');
    }, 450);

    setTimeout(() => {
      setAiProgress(75);
      setAiStep('تحسين تدرج الألوان التفاعلية للهوية الجامعية...');
    }, 950);

    setTimeout(() => {
      const svgOutput = getAiIconSvg(aiPrompt);
      setGeneratedAiSvg(svgOutput);
      setAiProgress(100);
      setAiStep('اكتمل التوليد بنجاح المتجهات جاهزة!');
      setTimeout(() => {
        setIsGeneratingAi(false);
      }, 300);
    }, 1450);
  };

  // Create new Custom Service Submission
  const handleCreateServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceTitle.trim() || !newServiceDesc.trim()) {
      alert('اسم الخدمة والوصف حقلان إلزاميان لإتاحة الخدمة في المنظومة.');
      return;
    }

    const brandSvg = iconMode === 'ai' && generatedAiSvg ? generatedAiSvg : getAiIconSvg(newServiceTitle);

    const newServiceCustom: CustomService = {
      id: `custom-srv-${Date.now()}`,
      title: newServiceTitle,
      description: newServiceDesc,
      link: newServiceLink.trim() ? newServiceLink : undefined,
      target: newServiceTarget,
      iconType: iconMode,
      iconUrl: iconMode === 'upload' && uploadedIcon ? uploadedIcon : undefined,
      aiSvg: iconMode === 'ai' ? brandSvg : undefined
    };

    saveDocument('custom_services', newServiceCustom.id, newServiceCustom);

    // Cleanup and reset states
    setNewServiceTitle('');
    setNewServiceDesc('');
    setNewServiceLink('');
    setNewServiceTarget('student');
    setUploadedIcon(null);
    setAiPrompt('');
    setGeneratedAiSvg(null);
    setShowAddServiceForm(false);
    
    alert('تم إضافة الخدمة والمصادقة على نشرها بنجاح للطلاب أو التدريسيين.');
  };

  // Delete Service Item Action
  const handleDeleteService = (id: string, title: string) => {
    if (confirm(`هل تؤكد حذف وإلغاء استعراض الخدمة الأكاديمية: "${title}" من البوابة كلياً؟`)) {
      deleteDocument('custom_services', id);
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Title block with control buttons - Redesigned to cyber glow themed header */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-4">
          {isEditingPageHeader ? (
            <div className="flex-1 space-y-3">
              <div className="flex flex-col gap-1 text-right">
                <label className="text-[10px] sm:text-xs text-slate-400 font-extrabold mr-1">عنوان صفحة الخدمات</label>
                <input 
                  type="text" 
                  value={pageTitle} 
                  onChange={(e) => setPageTitle(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-emerald-500 focus:outline-none text-white font-sans text-right"
                  placeholder="عنوان الصفحة الرئيسي"
                />
              </div>
              <div className="flex flex-col gap-1 text-right">
                <label className="text-[10px] sm:text-xs text-slate-400 font-extrabold mr-1">الوصف التعريفي للخدمات</label>
                <textarea 
                  rows={2} 
                  value={pageDesc} 
                  onChange={(e) => setPageDesc(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-emerald-500 focus:outline-none text-white font-sans text-right resize-none"
                  placeholder="الوصف أو الشرح التعريفي المكتوب أسفل العنوان"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button 
                  onClick={async () => {
                    if (!pageTitle.trim()) {
                      alert("يرجى كتابة عنوان للتسمية.");
                      return;
                    }
                    if (onSaveSettings) {
                      try {
                        await onSaveSettings({
                          ...settings,
                          servicesPageTitle: pageTitle,
                          servicesPageDesc: pageDesc
                        });
                        setIsEditingPageHeader(false);
                      } catch (err) {
                        alert("حدث خطأ أثناء حفظ التعديلات.");
                      }
                    }
                  }}
                  className="flex items-center gap-1.5 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-2xs rounded-lg transition-all cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ نصوص الصفحة</span>
                </button>
                <button 
                  onClick={() => {
                    setPageTitle(settings.servicesPageTitle || "بوابة الخدمات والطلبات الإلكترونية الكلية");
                    setPageDesc(settings.servicesPageDesc || "تقديم الطلبات الورقية، إصدار الوثائق وتمرير الإجازات والتقييمات للقسم بشكل رقمي تماماً عبر المنظومة.");
                    setIsEditingPageHeader(false);
                  }}
                  className="flex items-center gap-1.5 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-2xs rounded-lg transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إلغاء</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1 flex-1">
              <h2 
                className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2"
                style={{ color: settings?.pageCustomizations?.['services']?.titleColor || undefined }}
              >
                <Activity className="w-6 h-6 text-emerald-400 shrink-0" />
                <span>{pageTitle}</span>
                {!isVisitor && (
                  <button 
                    onClick={() => setIsEditingPageHeader(true)}
                    className="text-slate-400 hover:text-emerald-400 p-1 rounded hover:bg-slate-800/60 transition-all cursor-pointer mr-1"
                    title="تعديل نصوص الصفحة"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
              </h2>
              <p 
                className="text-xs sm:text-sm text-slate-400 font-medium"
                style={{ color: settings?.pageCustomizations?.['services']?.descriptionColor || undefined }}
              >
                {pageDesc}
              </p>
            </div>
          )}
          
          {isVisitor ? (
            <div className="bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl text-amber-400 text-xs font-bold leading-relaxed flex items-center gap-1.5 shrink-0">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              <span>للقراءة والمتابعة فقط للزوار</span>
            </div>
          ) : (
            <button 
              onClick={() => setShowAddServiceForm(!showAddServiceForm)}
              className="flex items-center gap-1.5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-emerald-555/20 cursor-pointer shrink-0 w-fit self-start md:self-center"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddServiceForm ? 'إغلاق نافذة الإضافة' : 'إضافة خدمة جديدة للقسم'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Add New Service Panel Form (Redesigned into highly polished Dark Theme popup modal) */}
      {showAddServiceForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#0b1329] text-white rounded-3xl p-6 border border-slate-800 shadow-2xl text-right max-w-lg w-full relative space-y-5 animate-scale-in max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-row-reverse" dir="rtl">
              <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-1.5">
                <Plus className="w-5 h-5 text-emerald-400" />
                <span>إضافة خدمة جديدة</span>
              </h3>
              <button 
                onClick={() => setShowAddServiceForm(false)} 
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all p-1.5 rounded-lg cursor-pointer border border-slate-800 font-bold"
                title="إغلاق النافذة"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateServiceSubmit} className="space-y-4 text-right" dir="rtl">
              {/* 1. اسم الخدمة * */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">اسم الخدمة *</label>
                <input 
                  type="text" 
                  value={newServiceTitle}
                  onChange={(e) => setNewServiceTitle(e.target.value)}
                  placeholder="مثال: طلب وثيقة تخرج، تأييد استمرار..."
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-555 focus:outline-none transition-all text-right font-sans text-white placeholder-slate-500"
                  required
                />
              </div>

              {/* 2. الوصف * */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">الوصف وتفاصيل الخدمة *</label>
                <textarea 
                  rows={3} 
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  placeholder="وصف الإجراءات والمرفقات المطلوبة بوضوح..."
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-555 focus:outline-none transition-all text-right font-sans text-white resize-y placeholder-slate-500"
                  required
                />
              </div>

              {/* 3. رابط الخدمة */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">رابط الخدمة الخارجي (اختياري)</label>
                <input 
                  type="text" 
                  value={newServiceLink}
                  onChange={(e) => setNewServiceLink(e.target.value)}
                  placeholder="https://example.edu.iq"
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-555 focus:outline-none transition-all text-left font-mono text-white placeholder-slate-650"
                />
              </div>

              {/* 5. أيقونة الخدمة (صورة) مع خيار توليد بالذكاء الاصطناعي */}
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  {/* Buttons group on the left */}
                  <div className="flex items-center gap-2">
                    {/* Standard Upload File Trigger */}
                    <label className="border border-slate-850 bg-slate-900 hover:bg-slate-850 rounded-xl px-3 py-2 text-xs flex items-center gap-1.5 cursor-pointer text-slate-300 select-none shadow-3xs font-black border-solid hover:border-emerald-500 transition-all">
                      <UploadCloud className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span>رفع صورة</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange} 
                      />
                    </label>

                    {/* AI Icon Generator Toggle Option */}
                    <button
                      type="button"
                      onClick={() => {
                        setIconMode('ai');
                        if (!aiPrompt && newServiceTitle) {
                          setAiPrompt(newServiceTitle);
                        }
                      }}
                      className={`flex items-center gap-1.5 py-2 px-3 border rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                        iconMode === 'ai' 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' 
                          : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>توليد ذكي (AI)</span>
                    </button>
                  </div>

                  <label className="text-xs sm:text-sm font-bold text-slate-300">تصميم وأيقونة الخدمة</label>
                </div>

                {/* Sub-panels for selection modes */}
                {iconMode === 'upload' ? (
                  uploadedIcon && (
                    <div className="flex items-center justify-between bg-emerald-900/10 p-2.5 rounded-xl border border-emerald-500/20 animate-fade-in">
                      <div className="flex items-center gap-2">
                        <img src={uploadedIcon} alt="Uploaded preview" className="w-8 h-8 rounded-lg object-contain bg-slate-950 p-0.5 border border-emerald-500/20" />
                        <span className="text-xs text-emerald-400 font-bold">تم إرفاق الأيقونة بنجاح!</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setUploadedIcon(null)}
                        className="text-red-400 p-1 hover:bg-red-500/10 rounded-lg cursor-pointer"
                        title="إلغاء الصورة المرفوعة"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )
                ) : (
                  <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800 space-y-3 animate-fade-inShared">
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="صف شكل الأيقونة المطلوبة (مثال: وثيقة، تخرج، مفتاح)..."
                        className="flex-1 text-xs px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white focus:outline-none placeholder-slate-500"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateAiIcon}
                        disabled={isGeneratingAi}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-slate-800 font-extrabold text-xs px-3.5 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>توليد</span>
                      </button>
                    </div>

                    {/* Fast presets */}
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="text-[10px] text-slate-500 font-bold">كلمات مساعدة:</span>
                      {['الشهادات والمعدل', 'شبكة اتصالات ويب', 'صيانة وأدوات', 'إجازة وتاريخ ووقت', 'أمن وحماية'].map(tag => (
                        <button 
                          type="button"
                          key={tag}
                          onClick={() => setAiPrompt(tag)}
                          className="text-[9px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 hover:border-emerald-500/40 rounded hover:text-white transition-all font-bold cursor-pointer"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>

                    {isGeneratingAi && (
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 flex flex-col gap-1.5 shadow-3xs">
                        <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-extrabold">
                          <div className="w-3.5 h-3.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                          <span>{aiStep}</span>
                        </div>
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: aiProgress + '%' }} />
                        </div>
                      </div>
                    )}

                    {generatedAiSvg && !isGeneratingAi && (
                      <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800 shadow-3xs">
                        <div className="flex items-center gap-2.5">
                          <div 
                            className="w-10 h-10 bg-slate-950 rounded-lg flex items-center justify-center text-emerald-400 border border-slate-850 shrink-0 p-1"
                            dangerouslySetInnerHTML={{ __html: generatedAiSvg }}
                          />
                          <div className="text-right">
                            <span className="text-[10px] text-emerald-400 font-black block leading-tight">معاينة المتجه المنتج (AI SVG)</span>
                            <span className="text-[9px] text-slate-500">تصميم متناغم ملون ومتوافق تلقائياً</span>
                          </div>
                        </div>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-md font-bold">نشط ✔</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Submit Button */}
              <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-3">
                <button 
                  type="submit" 
                  className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all cursor-pointer text-center"
                >
                  حفظ ونشر الخدمة الكلية
                </button>
                <button 
                  type="button"
                  onClick={() => setShowAddServiceForm(false)}
                  className="py-2.5 bg-slate-805 hover:bg-slate-800 text-slate-350 border border-slate-800 font-extrabold text-xs sm:text-sm rounded-xl transition-all cursor-pointer text-center"
                >
                  إلغاء التعديل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Available Service Grid Cards Section - Redesigned to Premium Dark-Themed Bento Grid with Glowing Icons */}
      {services.length === 0 ? (
        <div className="bg-slate-900/40 p-12 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 shadow-2xs backdrop-blur-md">
          <HelpCircle className="w-12 h-12 text-slate-700 mx-auto mb-3 animate-pulse" />
          <p className="text-sm font-bold text-slate-300">لا تتوفر أي خدمات مخصصة مسجلة حالياً.</p>
          <p className="text-xs text-slate-500 mt-1">اضغط على زر "إضافة خدمة جديدة للقسم" بالأعلى لبدء تعبئة قائمة خدماتك المخصصة.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => {
            const matched = getServiceIconByTitle(service.title);
            const MatchedIcon = matched.Icon;

            return (
              <div 
                key={service.id}
                className="bg-slate-900/65 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300 flex flex-col justify-between gap-4 relative group overflow-hidden"
              >
                {/* Visual Accent Glow Layer on hover */}
                <div className="absolute -top-12 -left-12 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                {/* Delete/Edit custom services option overlay */}
                {!isVisitor && (
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      onClick={() => startEditingService(service)}
                      className="text-slate-400 hover:text-emerald-400 hover:bg-slate-850 p-1.5 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-800"
                      title="تعديل تفاصيل الخدمة"
                    >
                      <FolderEdit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteService(service.id, service.title)}
                      className="text-slate-400 hover:text-rose-450 hover:bg-slate-850 p-1.5 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-800"
                      title="حذف الخدمة وغلق التسجيل عليها"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Dynamic Harmonized Glowing Icon Core */}
                  <div className="flex items-start">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 select-none p-2 ${matched.colorClass} ${matched.glow} transition-all duration-350`}>
                      {service.iconType === 'upload' && service.iconUrl ? (
                        <img src={service.iconUrl} alt={service.title} className="w-full h-full object-contain bg-transparent rounded" />
                      ) : service.aiSvg ? (
                        <div className="w-full h-full flex items-center justify-center animate-fade-in" dangerouslySetInnerHTML={{ __html: service.aiSvg }} />
                      ) : (
                        <MatchedIcon className="w-6 h-6 shrink-0 transition-transform group-hover:scale-110 duration-300" />
                      )}
                    </div>
                  </div>

                  {/* Text descriptions blocks - optimized layout */}
                  <div className="space-y-1.5 text-right">
                    <h3 className="font-extrabold text-sm text-white group-hover:text-emerald-400 transition-colors leading-snug">{service.title}</h3>
                    <p className="text-xs text-slate-400 group-hover:text-slate-350 leading-relaxed font-sans line-clamp-3 min-h-[50px]">{service.description}</p>
                  </div>
                </div>

                <div className="flex items-center pt-2 w-full mt-auto">
                  {service.link ? (
                    <a 
                      href={service.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full text-center py-2.5 px-4 bg-emerald-600/10 hover:bg-emerald-600 border border-emerald-500/20 hover:border-emerald-500 text-emerald-400 hover:text-white font-bold text-xs rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer duration-200 active:scale-95"
                    >
                      <span>الدخول للخدمة الحية</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ) : (
                    <button 
                      onClick={() => {
                        setTicketType(service.title);
                        setRole(service.target);
                        setShowApplyForm(true);
                      }}
                      className="w-full py-2.5 px-4 bg-emerald-600/10 hover:bg-emerald-600 border border-emerald-500/20 hover:border-emerald-500 text-emerald-400 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer text-center duration-200 active:scale-95"
                    >
                      الدخول وحجز طلب بالمنظومة
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Request Form Container modal-like - Redesigned to Premium Dark Aesthetic Card */}
      {showApplyForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl max-w-2xl mx-auto space-y-5 backdrop-blur-md relative overflow-hidden text-right animate-scale-in">
          <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/5 blur-2xl rounded-full pointer-events-none" />
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-850">
            <h3 className="font-extrabold text-sm sm:text-base text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>استمارة ملء طلب إلكتروني: </span>
              <span className="text-emerald-400">[{ticketType}]</span>
            </h3>
            <button 
              onClick={() => setShowApplyForm(false)} 
              className="text-xs text-rose-400 hover:text-white hover:bg-rose-950/20 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-rose-900/30 transition-all cursor-pointer font-bold"
            >
              إلغاء وتراجع
            </button>
          </div>

          <form onSubmit={handleTicketSubmit} className="grid grid-cols-1 gap-4 text-right">
            
            {/* Requester Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-350 block text-right">الاسم الكامل لطالب الخدمة *</label>
              <input 
                type="text" 
                value={requesterName} 
                onChange={(e) => setRequesterName(e.target.value)} 
                placeholder="الاسم الرباعي أو الاسم الثلاثي الرسمي..." 
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-right text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
                required
              />
            </div>

            {/* Role select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-350 block text-right">الصفة والانتساب الأكاديمي *</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value as 'student' | 'staff')}
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-right font-sans"
              >
                <option value="student" className="bg-[#0b1329]">طالب (دراسة صباحية / مسائية)</option>
                <option value="staff" className="bg-[#0b1329]">تدريسي أساسي / تدريسي محاضر</option>
              </select>
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-350 block text-right">عنوان ومقصد كتاب الطلب الموجه *</label>
              <input 
                type="text" 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)} 
                placeholder="مثال: وثيقة تخرج بالدرجات معنونة إلى عمادة المعهد التقني..." 
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-right text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
                required
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-350 block text-right">توضيح أسباب وتفاصيل الطلب بالتفصيل *</label>
              <textarea 
                rows={3} 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="صف طلبك كاملاً هنا مع تدوين أرقام الهاتف وأية إشارات للتحقق..." 
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-right text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-550 transition-all font-sans"
                required
              />
            </div>

            <button 
              type="submit" 
              className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-emerald-600/10 transition-all cursor-pointer duration-200"
            >
              تقديم هذا الطلب إلكترونياً لوحدة الديوان بالقسم
            </button>
          </form>
        </div>
      )}

      {/* Pop-up modal for editing Custom Service - Beautiful Dark Cyber Theme Modal */}
      {editingService && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#0b1329] text-white rounded-3xl p-6 border border-slate-800 shadow-2xl text-right max-w-lg w-full relative space-y-5 animate-scale-in max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-row-reverse" dir="rtl">
              <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-1.5">
                <FolderEdit className="w-5 h-5 text-emerald-400" />
                <span>تعديل الخدمة المخصصة</span>
              </h3>
              <button 
                onClick={() => setEditingService(null)} 
                className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all p-1.5 rounded-lg cursor-pointer font-bold border border-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditServiceSubmit} className="space-y-4 text-right" dir="rtl">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">اسم الخدمة *</label>
                <input 
                  type="text" 
                  value={editServiceTitle}
                  onChange={(e) => setEditServiceTitle(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-right font-sans text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">الوصف وتفاصيل الخدمة *</label>
                <textarea 
                  rows={3} 
                  value={editServiceDesc}
                  onChange={(e) => setEditServiceDesc(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-right font-sans text-white resize-y focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs sm:text-sm font-bold text-slate-300 block text-right">رابط الاستهداف الخارجي للخدمة</label>
                <input 
                  type="text" 
                  value={editServiceLink}
                  onChange={(e) => setEditServiceLink(e.target.value)}
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:bg-slate-950 text-left font-mono text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  placeholder="https://..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-300 block text-right">نوع وهندسة الأيقونة</label>
                <select 
                  value={editIconMode} 
                  onChange={(e) => setEditIconMode(e.target.value as 'upload' | 'ai')}
                  className="w-full text-xs sm:text-sm px-3.5 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
                >
                  <option value="upload" className="bg-[#0b1329]">ملف صورة مرفع</option>
                  <option value="ai" className="bg-[#0b1329]">توليد متجهات ذكي (AI SVG)</option>
                </select>
              </div>

              {editIconMode === 'upload' && (
                <div className="flex flex-col gap-1.5 p-3 bg-slate-950/60 border border-dashed border-slate-800 rounded-xl">
                  <label className="text-xs font-bold text-slate-300 text-right block">رفع صورة جديدة كأيقونة للخدمة</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChangeEdit}
                    className="text-xs text-slate-400 bg-slate-900 border border-slate-800 p-1.5 rounded-lg w-full"
                  />
                  {editUploadedIcon && (
                    <img src={editUploadedIcon} alt="Preview" className="w-10 h-10 object-contain rounded border border-slate-800 bg-slate-900 mt-1" />
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-slate-850 flex items-center gap-2">
                <button 
                  type="submit" 
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer text-center"
                >
                  حفظ وتطبيق تعديل الخدمة
                </button>
                <button 
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2.5 bg-slate-805 hover:bg-slate-800 text-slate-350 border border-slate-800 font-extrabold text-xs rounded-xl transition-all cursor-pointer text-center"
                >
                  تراجع
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
