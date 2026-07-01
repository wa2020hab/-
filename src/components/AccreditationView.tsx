import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AccreditationStandard, SiteSettings } from '../types';
import { db, saveDocument, deleteDocument } from '../firebase';
import { collection, onSnapshot, getDocs } from 'firebase/firestore';
import { 
  Award, 
  Plus, 
  X, 
  Trash2, 
  Edit2, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  FolderOpen,
  Paperclip,
  Check,
  CheckCircle,
  BarChart as BarIcon,
  PieChart as PieIcon,
  Settings
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface AccreditationViewProps {
  standards: AccreditationStandard[];
  onUpdateStandardProgress: (id: number, progress: number, status: 'satisfied' | 'partially_satisfied' | 'not_satisfied') => void;
  onAddEvidenceFile: (id: number, fileName: string) => void;
  isVisitor?: boolean;
  settings?: SiteSettings;
  onSaveSettings?: (settings: SiteSettings) => Promise<void>;
}

export interface ElementIndicator {
  id: string;
  sequence: number;
  name: string;
  totalScore: number;
  rating: number; // dynamically evaluated 0 to totalScore
  pdfUrl?: string;
}

export interface ElementEvidence {
  id: string;
  sequence: number;
  name: string;
  pdfUrl?: string;
}

export interface AccreditationElement {
  id: string;
  title: string;
  sequenceAr: string; // "الأول", "الثاني"
  sequenceNum: number; // 1, 2, 3
  indicators: ElementIndicator[];
  evidences: ElementEvidence[];
}

const ARABIC_NUMERALS_MAP = [
  'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 
  'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
  'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر'
];

const SEED_ELEMENTS: AccreditationElement[] = [
  {
    id: 'el-1',
    title: 'القيادة والإدارة',
    sequenceAr: 'الأول',
    sequenceNum: 1,
    indicators: [
      { id: 'ind-1', sequence: 1, name: 'توجد هياكل تنظيمية كلية وجزئية ويتم مراجعتها بصورة دورية.', totalScore: 6, rating: 1, pdfUrl: '' },
      { id: 'ind-2', sequence: 2, name: 'تعمل المؤسسة على تطبيق قانون الجامعات بشكل كامل ودقيق.', totalScore: 10, rating: 5, pdfUrl: '' },
      { id: 'ind-3', sequence: 3, name: 'يتوفر دليل مسؤوليات المجالس الأكاديمية وصلاحياتها (الجامعة، الكليات، الأقسام).', totalScore: 8, rating: 6, pdfUrl: 'https://huda.edu.iq/files/ دليل-المجالس.pdf' },
      { id: 'ind-4', sequence: 4, name: 'تمثيل أرباب العمل في مجالس المؤسسة وبنيتها الاستشارية.', totalScore: 6, rating: 2, pdfUrl: '' },
      { id: 'ind-5', sequence: 5, name: 'يوجد توصيف وظيفي موثق للمؤسسة وتشكيلاتها وتجري مراجعته بصورة دورية.', totalScore: 6, rating: 3, pdfUrl: '' },
      { id: 'ind-6', sequence: 6, name: 'توجد خطة معتمدة لتحسين وتطوير الأداء الأكاديمي.', totalScore: 8, rating: 4, pdfUrl: 'https://huda.edu.iq/files/خطة-التحسين.pdf' }
    ],
    evidences: [
      { id: 'ev-1', sequence: 1, name: 'دليل الصلاحيات والواجبات ودليل التوصيف الوظيفي للكوادر.', pdfUrl: 'https://huda.edu.iq/docs/manual-1.pdf' },
      { id: 'ev-2', sequence: 2, name: 'استمارات مقننة لآراء الطلبة المقيمين والخريجين بالجامعة.', pdfUrl: '' },
      { id: 'ev-3', sequence: 3, name: 'استمارات قياس واكتشاف استطلاع رأي الموظفين الإداريين.', pdfUrl: '' },
      { id: 'ev-4', sequence: 4, name: 'الكامل للهيكل التنظيمي والعلمي للقسم ومجالسه الرسمية.', pdfUrl: 'https://huda.edu.iq/docs/structure-final.pdf' }
    ]
  },
  {
    id: 'el-2',
    title: 'المرافق والخدمات الجامعية',
    sequenceAr: 'الثاني',
    sequenceNum: 2,
    indicators: [
      { id: 'ind-7', sequence: 1, name: 'ملاءمة القاعات الأكاديمية والمقاعد لأعداد الطلبة المقبولين بالكلية.', totalScore: 10, rating: 8, pdfUrl: 'https://huda.edu.iq/files/مراجعة-القاعات.pdf' },
      { id: 'ind-8', sequence: 2, name: 'توفير البنية التحتية والشبكية المتطورة لمختبرات الحاسوب والأنظمة الرقمية.', totalScore: 8, rating: 6, pdfUrl: '' },
      { id: 'ind-9', sequence: 3, name: 'تأمين أنظمة إطفاء الحرائق ومخارج الطوارئ لسلامة الدارسين والكوادر.', totalScore: 6, rating: 5, pdfUrl: '' }
    ],
    evidences: [
      { id: 'ev-5', sequence: 1, name: 'تقارير فحص ومعايرة أجهزة الحواسيب وشبكات السيسكو بالقسم الأكاديمي.', pdfUrl: '' },
      { id: 'ev-6', sequence: 2, name: 'سجلات تفتيش الدفاع المدني وعقود تزويد مواد السلامة العامة.', pdfUrl: 'https://huda.edu.iq/docs/civildefense.pdf' }
    ]
  },
  {
    id: 'el-3',
    title: 'البحث العلمي والمناهج التكنولوجية',
    sequenceAr: 'الثالث',
    sequenceNum: 3,
    indicators: [
      { id: 'ind-10', sequence: 1, name: 'نسبة البحوث المنشورة لملاكات القسم في المجلات المعتمدة بمستوعبات سكوبس.', totalScore: 10, rating: 7, pdfUrl: '' },
      { id: 'ind-11', sequence: 2, name: 'توفر مخصصات مالية مرصودة وحوافز لتشجيع الابتكار والريادة البرمجية.', totalScore: 8, rating: 4, pdfUrl: 'https://huda.edu.iq/files/منح-البحث.pdf' }
    ],
    evidences: [
      { id: 'ev-7', sequence: 1, name: 'قوائم روابط وكشاف النشر العلمي لهيئة التدريس للعام الجاري.', pdfUrl: '' },
      { id: 'ev-8', sequence: 2, name: 'إحصائيات تفصيلية لمشاركة الملاك في المؤتمرات الخارجية والداخلية.', pdfUrl: 'https://huda.edu.iq/docs/conferences.pdf' }
    ]
  }
];

export const AccreditationView: React.FC<AccreditationViewProps> = ({
  standards,
  onUpdateStandardProgress,
  onAddEvidenceFile,
  isVisitor = false,
  settings,
  onSaveSettings
}) => {
  // Elements state synced with Firestore with automatic seeding
  const [elements, setElements] = useState<AccreditationElement[]>([]);

  useEffect(() => {
    const seedAndSubscribe = async () => {
      try {
        const snap = await getDocs(collection(db, 'accreditation_elements'));
        if (snap.empty) {
          for (const el of SEED_ELEMENTS) {
            await saveDocument('accreditation_elements', el.id, el);
          }
        }
      } catch (err) {
        console.error('Error seeding accreditation elements:', err);
      }
    };
    seedAndSubscribe();

    const unsub = onSnapshot(collection(db, 'accreditation_elements'), (s) => {
      const list: AccreditationElement[] = [];
      s.forEach(d => list.push(d.data() as AccreditationElement));
      list.sort((a, b) => a.sequenceNum - b.sequenceNum);
      setElements(list);
    });
    return () => unsub();
  }, []);

  // Track expanded cards
  const [expandedElementId, setExpandedElementId] = useState<string | null>(null);

  // States to track the clicked item to display its full details in a custom modal (resolves sandbox iframe limitations)
  const [selectedIndicatorDetail, setSelectedIndicatorDetail] = useState<{
    indicator: ElementIndicator;
    elementId: string;
    elementTitle: string;
    elementSequenceAr: string;
    elementSequenceNum: number;
  } | null>(null);

  const [selectedEvidenceDetail, setSelectedEvidenceDetail] = useState<{
    evidence: ElementEvidence;
    elementId: string;
    elementTitle: string;
    elementSequenceAr: string;
    elementSequenceNum: number;
  } | null>(null);

  // Form toggles
  const [showAddElement, setShowAddElement] = useState(false);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);

  // Modals for Indicator edit & Required documents editing
  const [activeIndicatorForm, setActiveIndicatorForm] = useState<{
    mode: 'add' | 'edit';
    elementId: string;
    indicatorId?: string;
    sequence?: number; // default sequence
    name: string;
    totalScore: number;
    rating: number;
    pdfUrl: string;
  } | null>(null);

  const [activeEvidenceForm, setActiveEvidenceForm] = useState<{
    mode: 'add' | 'edit';
    elementId: string;
    evidenceId?: string;
    sequence?: number;
    name: string;
    pdfUrl: string;
  } | null>(null);

  // New element state
  const [newElemTitle, setNewElemTitle] = useState('');
  const [newElemSeqNum, setNewElemSeqNum] = useState<number>(() => elements.length + 1);

  // Live Metrics calculations
  const totalElements = elements.length;
  const totalIndicators = elements.reduce((sum, e) => sum + e.indicators.length, 0);
  
  // PDF Indicator attachment count
  const indicatorsWithPdf = elements.reduce((sum, e) => 
    sum + e.indicators.filter(ind => ind.pdfUrl && ind.pdfUrl.trim() !== '').length, 0);
  const pdfPercentage = totalIndicators > 0 ? Math.round((indicatorsWithPdf / totalIndicators) * 100) : 0;

  // Evaluated indicators count (rating > 0)
  const evaluatedIndicatorsCount = elements.reduce((sum, e) => 
    sum + e.indicators.filter(ind => ind.rating > 0).length, 0);
  const evaluatedPercentage = totalIndicators > 0 ? Math.round((evaluatedIndicatorsCount / totalIndicators) * 100) : 0;

  // Average Rating
  // Let's compute average rating directly from evaluated indicators
  const totalRatingsSum = elements.reduce((sum, e) => 
    sum + e.indicators.reduce((iSum, ind) => iSum + ind.rating, 0), 0);
  const averageRatingVal = evaluatedIndicatorsCount > 0 
    ? parseFloat((totalRatingsSum / evaluatedIndicatorsCount).toFixed(1)) 
    : 0;

  // Data for BarChart: "مؤشرات ومتوسط درجات كل عنصر"
  const barChartData = elements.map(e => {
    const totalRated = e.indicators.filter(i => i.rating > 0).length;
    const ratingSum = e.indicators.reduce((acc, curr) => acc + curr.rating, 0);
    const avgRating = totalRated > 0 ? parseFloat((ratingSum / totalRated).toFixed(1)) : 0;

    return {
      name: `عنصر ${e.sequenceNum}`,
      title: e.title,
      'إجمالي المؤشرات': e.indicators.length,
      'متوسط التقييم': avgRating
    };
  });

  // Data for PieChart: "توزيع التقييمات"
  // Classify all indicators: 
  // Unrated (0) / Under Evaluation (1-4) / High Performance (>=5)
  let unratedCount = 0;
  let partialCount = 0;
  let highCount = 0;

  elements.forEach(e => {
    e.indicators.forEach(ind => {
      if (ind.rating === 0) {
        unratedCount++;
      } else if (ind.rating < ind.totalScore / 2) {
        partialCount++;
      } else {
        highCount++;
      }
    });
  });

  const pieChartData = [
    { name: 'غير مقيَّم (تقييم 0)', value: unratedCount === 0 && partialCount === 0 && highCount === 0 ? 1 : unratedCount, color: '#94a3b8' },
    { name: 'مستوفٍ جزئياً', value: partialCount, color: '#f59e0b' },
    { name: 'مستوفٍ كلياً (عالي الأداء)', value: highCount, color: '#10b981' }
  ].filter(item => item.value > 0);

  // --- Element CRUD ---
  const handleAddElement = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم إضافة أي عناصر.');
      return;
    }
    if (!newElemTitle.trim()) {
      alert('يرجى تحديد عنوان العنصر الموفر للاعتماد.');
      return;
    }

    const arabicSeq = ARABIC_NUMERALS_MAP[(newElemSeqNum - 1) % ARABIC_NUMERALS_MAP.length] || 'الجديد';
    const newElement: AccreditationElement = {
      id: `elem-${Date.now()}`,
      title: newElemTitle.trim(),
      sequenceAr: arabicSeq,
      sequenceNum: newElemSeqNum,
      indicators: [],
      evidences: []
    };

    saveDocument('accreditation_elements', newElement.id, newElement);
    setNewElemTitle('');
    setNewElemSeqNum(elements.length + 2);
    setShowAddElement(false);
    setExpandedElementId(newElement.id);
    alert('تم إضافة عنصر الاعتماد المؤسسي بنجاح في مصفوفة الهيكل.');
  };

  const handleDeleteElement = (id: string, name: string) => {
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم إجراء أي حذف.');
      return;
    }
    if (confirm(`هل أنت متأكد من رغبتك في حذف عنصر الجودة بالكامل: "${name}" بجميع المؤشرات والأدلة المترابطة معه؟`)) {
      deleteDocument('accreditation_elements', id);
      if (expandedElementId === id) {
        setExpandedElementId(null);
      }
    }
  };

  const handleEditElementTitle = (id: string, currentTitle: string) => {
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم تعديل العناوين.');
      return;
    }
    const newTitle = prompt('تعديل اسم أو تسمية عنصر الاعتماد المؤسسي:', currentTitle);
    if (newTitle !== null && newTitle.trim() !== '') {
      const match = elements.find(e => e.id === id);
      if (match) {
        saveDocument('accreditation_elements', id, { ...match, title: newTitle.trim() });
      }
    }
  };

  // --- Indicators CRUD ---
  const saveIndicator = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم إضافة أو تعديل المؤشرات.');
      return;
    }
    if (!activeIndicatorForm) return;

    const { mode, elementId, indicatorId, sequence, name, totalScore, rating, pdfUrl } = activeIndicatorForm;

    if (!name.trim()) {
      alert('الرجاء كتابة تفاصيل أو غاية المؤشر.');
      return;
    }
    if (rating > totalScore) {
      alert('التقييم الحالي يجب ألا يتجاوز الدرجة الكلية المخصصة للمؤشر الأكاديمي.');
      return;
    }

    const elem = elements.find(el => el.id === elementId);
    if (!elem) return;

    let updatedIndicators = [...elem.indicators];

    if (mode === 'add') {
      const nextSeq = sequence || (updatedIndicators.length + 1);
      updatedIndicators.push({
        id: `ind-${Date.now()}`,
        sequence: nextSeq,
        name: name.trim(),
        totalScore,
        rating,
        pdfUrl: pdfUrl.trim() ? pdfUrl.trim() : undefined
      });
    } else {
      updatedIndicators = updatedIndicators.map(ind => 
        ind.id === indicatorId 
          ? { ...ind, name: name.trim(), totalScore, rating, pdfUrl: pdfUrl.trim() ? pdfUrl.trim() : undefined }
          : ind
      );
    }

    // Re-index sequences strictly
    updatedIndicators = updatedIndicators.map((ind, idx) => ({
      ...ind,
      sequence: idx + 1
    }));

    saveDocument('accreditation_elements', elementId, { ...elem, indicators: updatedIndicators });
    setActiveIndicatorForm(null);
  };

  const deleteIndicator = (elementId: string, indicatorId: string) => {
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم حذف المؤشرات.');
      return;
    }
    if (confirm('هل ترغب حقاً في إزالة هذا المؤشر من مصفوفة هذا العنصر؟')) {
      const elem = elements.find(el => el.id === elementId);
      if (!elem) return;
      const filtered = elem.indicators.filter(ind => ind.id !== indicatorId)
        .map((ind, idx) => ({ ...ind, sequence: idx + 1 }));
      saveDocument('accreditation_elements', elementId, { ...elem, indicators: filtered });
    }
  };

  // --- Evidences CRUD ---
  const saveEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم إضافة أو تعديل الأدلة.');
      return;
    }
    if (!activeEvidenceForm) return;

    const { mode, elementId, evidenceId, sequence, name, pdfUrl } = activeEvidenceForm;

    if (!name.trim()) {
      alert('الرجاء توضيح الدليل أو الوثيقة المطلوبة.');
      return;
    }

    const elem = elements.find(el => el.id === elementId);
    if (!elem) return;

    let updatedEvidences = [...elem.evidences];

    if (mode === 'add') {
      const nextSeq = sequence || (updatedEvidences.length + 1);
      updatedEvidences.push({
        id: `ev-${Date.now()}`,
        sequence: nextSeq,
        name: name.trim(),
        pdfUrl: pdfUrl.trim() ? pdfUrl.trim() : undefined
      });
    } else {
      updatedEvidences = updatedEvidences.map(ev => 
        ev.id === evidenceId 
          ? { ...ev, name: name.trim(), pdfUrl: pdfUrl.trim() ? pdfUrl.trim() : undefined }
          : ev
      );
    }

    // Re-index sequences
    updatedEvidences = updatedEvidences.map((ev, idx) => ({
      ...ev,
      sequence: idx + 1
    }));

    saveDocument('accreditation_elements', elementId, { ...elem, evidences: updatedEvidences });
    setActiveEvidenceForm(null);
  };

  const deleteEvidence = (elementId: string, evidenceId: string) => {
    if (isVisitor) {
      alert('عذراً، الزوار لا يمكنهم حذف الأدلة.');
      return;
    }
    if (confirm('هل تؤكد رغبتك في حذف هذا الدليل/الوثيقة المطلوبة؟')) {
      const elem = elements.find(el => el.id === elementId);
      if (!elem) return;
      const filtered = elem.evidences.filter(ev => ev.id !== evidenceId)
        .map((ev, idx) => ({ ...ev, sequence: idx + 1 }));
      saveDocument('accreditation_elements', elementId, { ...elem, evidences: filtered });
    }
  };

  const handleEditCommitteeTasksPdf = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const currentUrl = settings?.committeeTasksPdfUrl || '';
    const newUrl = prompt('يرجى إدخال رابط ملف PDF الخاص بمهام اللجنة:', currentUrl);
    if (newUrl !== null) {
      if (onSaveSettings && settings) {
        try {
          await onSaveSettings({
            ...settings,
            committeeTasksPdfUrl: newUrl.trim()
          });
          alert('تم حفظ رابط مهام اللجنة بنجاح!');
        } catch (err) {
          console.error(err);
          alert('حدث خطأ أثناء حفظ الرابط.');
        }
      } else {
        alert('ميزة الحفظ غير متوفرة حالياً.');
      }
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* 1. Header Banner */}
      <div className="bg-white text-slate-900 rounded-3xl p-6 border border-gray-100 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shrink-0 select-none">
            <Award className="w-8 h-8 font-bold" />
          </div>
          <div>
             <h2 
               className="text-lg sm:text-2xl font-black text-slate-900 font-sans tracking-tight"
               style={{ color: settings?.pageCustomizations?.['accreditation']?.titleColor || undefined }}
             >
               {settings?.pageCustomizations?.['accreditation']?.title || 'منظومة معايير الاعتماد المؤسسي الوطني'}
             </h2>
             <p 
               className="text-xs sm:text-sm text-gray-500 font-medium leading-relaxed"
               style={{ color: settings?.pageCustomizations?.['accreditation']?.descriptionColor || undefined }}
             >
               {settings?.pageCustomizations?.['accreditation']?.description || 'رقمنة وحوسبة دليل تقييم الأداء المؤسسي، تتبع الشواهد والأدلة والوثائق الثبوتية لجامعة الهدى.'}
             </p>
          </div>
        </div>

        {/* Actions section */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Committee Tasks PDF Button */}
          {settings?.committeeTasksPdfUrl ? (
            <a 
              href={settings.committeeTasksPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 py-2.5 px-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer shrink-0"
              title="عرض ملف PDF الخاص بمهام اللجنة"
            >
              <FileText className="w-4 h-4 text-white" />
              <span>مهام اللجنة</span>
            </a>
          ) : (
            <button
              onClick={() => {
                if (!isVisitor) {
                  handleEditCommitteeTasksPdf();
                } else {
                  alert('لم يتم إرفاق ملف مهام اللجنة بعد من قبل الإدارة.');
                }
              }}
              className="flex items-center gap-1.5 py-2.5 px-4 bg-gray-100 hover:bg-gray-150 text-gray-500 font-extrabold text-xs sm:text-sm rounded-xl transition-all shrink-0 cursor-pointer"
              title="ملف مهام اللجنة لم يتم إرفاقه بعد"
            >
              <FileText className="w-4 h-4 text-gray-400" />
              <span>مهام اللجنة (لم يُرفق)</span>
            </button>
          )}

          {/* Edit Button for Admin when PDF URL is already set */}
          {!isVisitor && settings?.committeeTasksPdfUrl && (
            <button
              onClick={(e) => handleEditCommitteeTasksPdf(e)}
              className="p-2.5 border border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-gray-50 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
              title="تعديل رابط ملف مهام اللجنة"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}

          {/* Add Element or Read-Only Banner */}
          {isVisitor ? (
            <div className="bg-amber-100/80 border border-amber-200 px-4 py-2 rounded-xl text-amber-800 text-xs font-bold leading-relaxed flex items-center gap-1.5 font-sans shrink-0">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>للقراءة والمتابعة فقط للزوار</span>
            </div>
          ) : (
            <button 
              onClick={() => {
                setNewElemSeqNum(elements.length + 1);
                setShowAddElement(!showAddElement);
              }}
              className="flex items-center gap-1.5 py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer shrink-0 w-fit self-start md:self-center"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddElement ? 'إغلاق الإضافة' : 'إضافة عنصر تقييم جديد'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Adding Element Form Card */}
      {showAddElement && (
        <div className="bg-white rounded-2xl p-6 border border-emerald-200 shadow-xl max-w-xl mx-auto space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-extrabold text-sm sm:text-base text-emerald-800">إضافة عنصر اعتماد مؤسسي جديد</h3>
            <button 
              onClick={() => setShowAddElement(false)} 
              className="text-gray-400 hover:text-red-500 font-bold text-xs"
            >
              إلغاء التعديل
            </button>
          </div>

          <form onSubmit={handleAddElement} className="space-y-4 text-right">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">تسمية العنصر الرئيسي *</label>
              <input 
                type="text" 
                value={newElemTitle}
                onChange={(e) => setNewElemTitle(e.target.value)}
                placeholder="مثال: التدريس والتعلم، الطلبة، شؤون الخريجين..."
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-emerald-650 focus:outline-none text-right font-sans text-slate-900 font-medium"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">رقم التسلسل / الترتيب بالمستند</label>
              <input 
                type="number" 
                value={newElemSeqNum}
                onChange={(e) => setNewElemSeqNum(parseInt(e.target.value) || 1)}
                min="1"
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none text-right font-mono text-slate-800"
              />
              <span className="text-[10px] text-gray-400 font-medium">سوف يكتب تلقائياً باللغة العربية: "العنصر {ARABIC_NUMERALS_MAP[(newElemSeqNum - 1) % ARABIC_NUMERALS_MAP.length] || 'الجديد'}"</span>
            </div>

            <button 
              type="submit" 
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer"
            >
              إدراج وإلحاق العنصر بمصفوفة الاعتماد
            </button>
          </form>
        </div>
      )}

      {/* 2. KPI Metrics Layout */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        
        {/* Metric 1 */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-2xs">
          <div className="text-right">
            <span className="text-2xs text-gray-400 font-bold block">إجمالي العناصر</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tracking-tight">{totalElements}</span>
          </div>
          <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-2xs">
          <div className="text-right">
            <span className="text-2xs text-gray-400 font-bold block">إجمالي المؤشرات</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tracking-tight">{totalIndicators}</span>
          </div>
          <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-2xs">
          <div className="text-right">
            <span className="text-2xs text-gray-400 font-bold block">مؤشرات مرفق PDF</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono tracking-tight">{pdfPercentage}%</span>
            <span className="text-[9px] text-gray-400 block font-mono">النسبة من الإجمالي ({indicatorsWithPdf})</span>
          </div>
          <div className="w-10 h-10 bg-teal-50 text-teal-500 rounded-xl flex items-center justify-center shrink-0">
            <Paperclip className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-2xs">
          <div className="text-right">
            <span className="text-2xs text-gray-400 font-bold block">متوسط الدرجات</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-600 font-mono tracking-tight">{averageRatingVal}</span>
            <span className="text-[9px] text-gray-400 block">للمؤشرات المقيّمة</span>
          </div>
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 5 */}
        <div className="bg-white p-4 col-span-2 lg:col-span-1 rounded-2xl border border-gray-100 flex items-center justify-between shadow-2xs">
          <div className="text-right">
            <span className="text-2xs text-gray-400 font-bold block">مؤشرات مقيّمة</span>
            <span className="text-xl sm:text-2xl font-black text-orange-600 font-mono tracking-tight">{evaluatedIndicatorsCount}</span>
            <span className="text-[9px] text-gray-400 block font-mono">بنسبة امتثال {evaluatedPercentage}%</span>
          </div>
          <div className="w-10 h-10 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5 animate-pulse" />
          </div>
        </div>

      </div>

      {/* 3. Recharts Graphics Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Bar Chart card */}
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-2xs lg:col-span-7">
          <div className="flex items-center gap-2 mb-4">
            <BarIcon className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-800">مؤشرات ومتوسط درجات كل عنصر</h3>
          </div>
          
          <div className="w-full h-[240px]">
            {barChartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-bold">لا تتوفر عناصر حالياً لرسم المخطط</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ direction: 'rtl', textAlign: 'right', fontSize: '11px', borderRadius: '12px' }}
                    formatter={(value: any, name: any) => [value, name]}
                  />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', direction: 'rtl' }} />
                  <Bar dataKey="إجمالي المؤشرات" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={14} />
                  <Bar dataKey="متوسط التقييم" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pie Chart card */}
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-2xs lg:col-span-5">
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-5 h-5 text-teal-600" />
            <h3 className="font-extrabold text-xs sm:text-sm text-slate-800">توزيع التقييمات ومعدل التوافق</h3>
          </div>

          <div className="w-full h-[240px] relative">
            {pieChartData.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">بانتظار تسجيل قياسات التقييم للمؤشرات</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    contentStyle={{ direction: 'rtl', textAlign: 'right', fontSize: '10px', borderRadius: '8px' }}
                    formatter={(value: any) => [`${value} مؤشر`, 'العدد']}
                  />
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconSize={8}
                    wrapperStyle={{ fontSize: '9px', direction: 'rtl' }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* 4. Collaborative Elements List (Exact Layout elements in details matching description) */}
      <div className="space-y-4">
        {elements.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200 text-gray-400 shadow-2xs">
            <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-gray-500">لا تتوفر أي عناصر اعتماد مؤسسي مسجلة حالياً.</p>
            <p className="text-xs text-slate-400 mt-1">اضغط على زر (إضافة عنصر تقييم جديد) بالأعلى لإدراج هياكل ومعايير الجودة.</p>
          </div>
        ) : (
          elements.map((element, index) => {
            const isExpanded = expandedElementId === element.id;
            const elementAvg = element.indicators.length > 0
              ? parseFloat((element.indicators.reduce((s, i) => s + i.rating, 0) / element.indicators.length).toFixed(1))
              : 0;

            return (
              <div 
                key={element.id}
                className={`bg-white rounded-3xl border overflow-hidden transition-all duration-200 ${
                  isExpanded ? 'border-emerald-300 shadow-sm' : 'border-gray-150 shadow-2xs hover:border-gray-250'
                }`}
              >
                {/* Element Header Card (Matches layout from the attached image exactly) */}
                <div 
                  className="bg-slate-50/50 p-4 sm:p-5 flex flex-row items-center justify-between gap-4 cursor-pointer select-none border-b border-gray-100"
                  onClick={() => setExpandedElementId(isExpanded ? null : element.id)}
                >
                  
                  {/* Right: Circle Index and Title (RTL Layout) */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    
                    {/* Circle sequence number */}
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-900 text-white font-mono font-black text-xs sm:text-sm flex items-center justify-center shrink-0">
                      {element.sequenceNum}
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-xs sm:text-base text-gray-900 font-sans tracking-tight truncate leading-snug">
                          العنصر {element.sequenceAr} : {element.title}
                        </h3>
                        {!isVisitor && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditElementTitle(element.id, element.title);
                            }}
                            className="p-1 hover:bg-gray-200/50 text-blue-600 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                            title="تعديل اسم العنصر"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 sm:mt-1">
                        <span className="text-[10px] text-slate-400 font-bold">{element.indicators.length} مؤشر</span>
                        <span className="text-[10px] text-gray-300">•</span>
                        <span className="text-[10px] text-emerald-600 font-black">متوسط التقييم: {elementAvg}</span>
                      </div>
                    </div>

                  </div>

                  {/* Left Controls (Exactly mirroring the image toolbar buttons) */}
                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    
                    {/* Expand/Collapse Chevron */}
                    <button 
                      onClick={() => setExpandedElementId(isExpanded ? null : element.id)}
                      className="p-1 px-1.5 border border-gray-200 hover:bg-white text-gray-500 hover:text-gray-900 rounded-lg transition-colors cursor-pointer"
                      title={isExpanded ? 'تخزين / حجب التفاصيل' : 'استعراض التفاصيل'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {!isVisitor && (
                      <>
                        {/* Edit element title */}
                        <button 
                          onClick={() => handleEditElementTitle(element.id, element.title)}
                          className="p-1.5 border border-gray-200 hover:bg-white text-blue-600 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                          title="تعديل تسمية العنصر"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Add Indicator Shortcut */}
                        <button 
                          onClick={() => setActiveIndicatorForm({
                            mode: 'add',
                            elementId: element.id,
                            name: '',
                            totalScore: 10,
                            rating: 0,
                            pdfUrl: ''
                          })}
                          className="p-1.5 border border-gray-200 hover:bg-white text-emerald-600 hover:text-emerald-700 rounded-lg transition-colors cursor-pointer"
                          title="إضافة مؤشر سريع"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Element */}
                        <button 
                          onClick={() => handleDeleteElement(element.id, element.title)}
                          className="p-1.5 border border-red-100 hover:bg-red-50 text-red-500 hover:text-red-650 rounded-lg transition-colors cursor-pointer"
                          title="حذف عنصر الجودة نهائياً"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                  </div>

                </div>

                {/* Expanded Section */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-6">
                    
                    {/* Part A: Indicators Database Table (المؤشرات) */}
                    <div className="space-y-3">
                      <div className="bg-slate-50/50 rounded-xl px-3.5 py-2 border border-gray-150 flex items-center justify-between">
                        <span className="text-2xs font-extrabold text-slate-600 flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-emerald-600 animate-pulse" />
                          <span>قائمة تفاصيل مصفوفة مؤشرات الأداء والدرجات المعتمدة الحالية:</span>
                        </span>
                      </div>

                      {element.indicators.length === 0 ? (
                        <div className="bg-slate-50 p-6 rounded-2xl text-center text-xs text-gray-400">
                          لا توجد مؤشرات أداء مدونة في هذا العنصر بعد. اضغط (إضافة مؤشر) بالأسفل للبدء.
                        </div>
                      ) : (
                        <div className="overflow-x-auto select-none rounded-xl border border-gray-150">
                          <table className="w-full text-right border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50 text-slate-500 border-b border-gray-150 font-extrabold">
                                <th className="p-3 text-center w-12 shrink-0">#</th>
                                <th className="p-3 text-center w-16">التسلسل</th>
                                <th className="p-3">المؤشر</th>
                                <th className="p-3 text-center w-24">الدرجة الكلية</th>
                                <th className="p-3 text-center w-40">التقييم والامتثال</th>
                                <th className="p-3 text-center w-24">PDF</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                              {element.indicators.map((ind) => {
                                const progressPct = ind.totalScore > 0 ? (ind.rating / ind.totalScore) * 100 : 0;
                                const barColor = progressPct >= 80 ? 'bg-emerald-500' : progressPct >= 50 ? 'bg-amber-500' : 'bg-rose-500';

                                return (
                                  <tr 
                                    key={ind.id} 
                                    className="hover:bg-teal-50/20 text-slate-800 transition-colors cursor-pointer group"
                                    onClick={() => setSelectedIndicatorDetail({
                                      indicator: ind,
                                      elementId: element.id,
                                      elementTitle: element.title,
                                      elementSequenceAr: element.sequenceAr,
                                      elementSequenceNum: element.sequenceNum
                                    })}
                                  >
                                    {/* Action Column */}
                                    <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                                      <div className="flex items-center justify-center gap-1.5">
                                        {!isVisitor && (
                                          <>
                                            <button 
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                deleteIndicator(element.id, ind.id);
                                              }}
                                              className="text-slate-400 hover:text-red-500 p-1 hover:bg-slate-100 rounded transition-colors"
                                              title="إزالة المؤشر"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button 
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveIndicatorForm({
                                                  mode: 'edit',
                                                  elementId: element.id,
                                                  indicatorId: ind.id,
                                                  sequence: ind.sequence,
                                                  name: ind.name,
                                                  totalScore: ind.totalScore,
                                                  rating: ind.rating,
                                                  pdfUrl: ind.pdfUrl || ''
                                                });
                                              }}
                                              className="text-slate-400 hover:text-blue-550 p-1 hover:bg-slate-100 rounded transition-colors"
                                              title="تحرير وتعديل المؤشر"
                                            >
                                              <Edit2 className="w-3.5 h-3.5" />
                                            </button>
                                          </>
                                        )}
                                        <button
                                          type="button"
                                          className="text-emerald-600 hover:text-emerald-700 p-1 hover:bg-emerald-50 rounded transition-all"
                                          title="عرض التفاصيل كاملة"
                                        >
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>

                                    {/* Sequence */}
                                    <td className="p-3 text-center font-bold text-gray-500 font-mono">
                                      {ind.sequence}
                                    </td>

                                    {/* Indicator description */}
                                    <td className="p-3 font-semibold text-slate-800 leading-relaxed text-right">
                                      {ind.name}
                                    </td>

                                    {/* Total degree score */}
                                    <td className="p-3 text-center font-mono font-black text-gray-500">
                                      {ind.totalScore}
                                    </td>

                                    {/* Evaluated rating gauge + visual progress bar (Matching mockup perfectly) */}
                                    <td className="p-3">
                                      <div className="flex items-center gap-2 justify-center">
                                        
                                        {/* Dynamic small pill value showing current score slider */}
                                        <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                          <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center font-mono font-bold leading-none">{ind.rating}</span>
                                          <span className="text-gray-400 font-mono">/{ind.totalScore}</span>
                                        </div>

                                        {/* Styled micro progress bar exactly like in screenshot */}
                                        <div className="w-16 sm:w-20 bg-gray-100 h-1.5 rounded-full overflow-hidden shrink-0">
                                          <div 
                                            className={`h-full transition-all duration-300 ${barColor}`} 
                                            style={{ width: `${progressPct}%` }} 
                                          />
                                        </div>

                                      </div>
                                    </td>

                                    {/* Attached PDF document */}
                                    <td className="p-3 text-center" onClick={(e) => e.stopPropagation()}>
                                      {ind.pdfUrl ? (
                                        <a 
                                          href={ind.pdfUrl}
                                          target="_blank" 
                                          rel="noreferrer noopener"
                                          className="p-1 px-1.5 text-emerald-650 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-all inline-flex items-center gap-1 font-extrabold text-[10px] border border-emerald-100"
                                          title="فتح وثيقة الملف المرفق"
                                        >
                                          <Paperclip className="w-3 h-3" />
                                          <span>رابط PDF</span>
                                        </a>
                                      ) : (
                                        <span className="text-gray-300 select-none font-bold">—</span>
                                      )}
                                    </td>

                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Footer Actions of Table (Mirroring mockup buttons perfectly) */}
                      {!isVisitor && (
                        <div className="flex items-center justify-end gap-2.5 pt-1.5">
                          
                          {/* Evidence adding button side */}
                          <button 
                            onClick={() => setActiveEvidenceForm({
                              mode: 'add',
                              elementId: element.id,
                              name: '',
                              pdfUrl: ''
                            })}
                            className="flex items-center gap-1.5 py-2 px-3.5 bg-white border border-emerald-500 hover:bg-emerald-50 text-emerald-750 font-black text-[10.5px] rounded-lg transition-colors cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-emerald-600" />
                            <span>إضافة دليل</span>
                          </button>

                          {/* Indicator adding button side */}
                          <button 
                            onClick={() => setActiveIndicatorForm({
                              mode: 'add',
                              elementId: element.id,
                              name: '',
                              totalScore: 10,
                              rating: 0,
                              pdfUrl: ''
                            })}
                            className="flex items-center gap-1.5 py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10.5px] rounded-lg shadow-3xs transition-all cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>إضافة مؤشر</span>
                          </button>

                        </div>
                      )}

                    </div>

                    {/* Part B: Evidence and Documents Required (Collapsible bottom list perfectly customized) */}
                    <div className="p-3.5 rounded-2xl border border-dashed border-emerald-100 bg-emerald-50/10 space-y-3.5">
                      
                      <div className="flex flex-row items-center justify-between pb-1">
                        <div className="flex items-center gap-2">
                          <FolderOpen className="w-4 h-4 text-emerald-600" />
                          <h4 className="font-extrabold text-xs text-slate-800">
                            الأدلة والوثائق المطلوبة ({element.evidences.length})
                          </h4>
                        </div>

                        {/* Green add evidence indicator link */}
                        {!isVisitor && (
                          <div className="flex items-center">
                            <button 
                              onClick={() => setActiveEvidenceForm({
                                mode: 'add',
                                elementId: element.id,
                                name: '',
                                pdfUrl: ''
                              })}
                              className="text-[10px] text-emerald-650 hover:text-emerald-800 font-extrabold flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>إضافة دليل للتوثيق</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {element.evidences.length === 0 ? (
                        <div className="text-gray-400 text-2xs font-bold py-2">
                          لا تتوفر أدلة توثيق أو ملفات شواهد منشورة لهذا العنصر حالياً.
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-gray-150">
                          <table className="w-full text-right border-collapse text-xs bg-white">
                            <thead>
                              <tr className="bg-slate-50/70 text-slate-500 border-b border-gray-150 font-bold">
                                <th className="p-2.5 text-center w-12 shrink-0">#</th>
                                <th className="p-2.5 text-center w-16">التسلسل</th>
                                <th className="p-2.5">المستند العلمي / الدليل</th>
                                <th className="p-2.5 text-center w-28">الوثيقة</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                              {element.evidences.map((ev) => (
                                <tr 
                                  key={ev.id} 
                                  className="hover:bg-teal-50/20 text-slate-800 cursor-pointer group transition-colors border-b border-gray-100"
                                  onClick={() => setSelectedEvidenceDetail({
                                    evidence: ev,
                                    elementId: element.id,
                                    elementTitle: element.title,
                                    elementSequenceAr: element.sequenceAr,
                                    elementSequenceNum: element.sequenceNum
                                  })}
                                >
                                  {/* Delete Evidence actions */}
                                  <td className="p-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-center gap-1.5">
                                      {!isVisitor && (
                                        <>
                                          <button 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              deleteEvidence(element.id, ev.id);
                                            }}
                                            className="text-slate-350 hover:text-red-500 p-0.5 hover:bg-slate-100 rounded"
                                            title="إزالة هذا الدليل"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                          <button 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setActiveEvidenceForm({
                                                mode: 'edit',
                                                elementId: element.id,
                                                evidenceId: ev.id,
                                                sequence: ev.sequence,
                                                name: ev.name,
                                                pdfUrl: ev.pdfUrl || ''
                                              });
                                            }}
                                            className="text-slate-350 hover:text-blue-500 p-0.5 hover:bg-slate-100 rounded"
                                            title="تعديل هذا الدليل"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                          </button>
                                        </>
                                      )}
                                      <button
                                        type="button"
                                        className="text-teal-600 hover:text-teal-700 p-0.5 hover:bg-teal-50 rounded transition-all"
                                        title="عرض تفاصيل الدليل"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>

                                  <td className="p-2.5 text-center font-bold text-gray-500 font-mono group-hover:text-teal-700 transition-colors">
                                    {ev.sequence}
                                  </td>

                                  <td className="p-2.5 font-bold text-slate-755 text-right group-hover:text-teal-700 transition-colors">
                                    {ev.name}
                                  </td>

                                  <td className="p-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                                    {ev.pdfUrl ? (
                                      <a 
                                        href={ev.pdfUrl}
                                        target="_blank" 
                                        rel="noreferrer noopener"
                                        className="p-1 px-2 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-all inline-flex items-center gap-1 text-[10px]"
                                        title="فتح الوثيقة المرفقة"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>عرض الشاهد</span>
                                      </a>
                                    ) : (
                                      <span className="text-gray-300 font-bold select-none">—</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                    </div>

                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* 5. Indicators Dialog Form Modal Overlay */}
      {activeIndicatorForm && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto select-none" dir="rtl">
          <div className="bg-white rounded-3xl p-6 border border-gray-150 shadow-2xl max-w-md w-full space-y-5 text-right animate-scaleIn my-8">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h4 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600 animate-pulse" />
                <span>
                  {activeIndicatorForm.mode === 'add' ? 'إضافة مؤشر أداء جديد' : 'تعديل بيانات مؤشر الأداء'}
                </span>
              </h4>
              <button 
                onClick={() => setActiveIndicatorForm(null)}
                className="p-1 hover:bg-slate-100 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveIndicator} className="space-y-4">
              
              {/* Name Details */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">تفاصيل / نص المؤشر بالكامل *</label>
                <textarea 
                  rows={3}
                  value={activeIndicatorForm.name}
                  onChange={(e) => setActiveIndicatorForm({ ...activeIndicatorForm, name: e.target.value })}
                  placeholder="مثال: ملاءمة الميزانيات السنوية المرصودة بالمؤسسة..."
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-right text-slate-800"
                  required
                />
              </div>

              {/* Total Score setting */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700 font-sans">الدرجة الكلية المخصصة للمؤشر *</label>
                <input 
                  type="number"
                  value={activeIndicatorForm.totalScore}
                  onChange={(e) => {
                    const ts = parseInt(e.target.value) || 12;
                    setActiveIndicatorForm({ 
                      ...activeIndicatorForm, 
                      totalScore: ts,
                      rating: Math.min(activeIndicatorForm.rating, ts) // check boundary
                    });
                  }}
                  min="1"
                  max="100"
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-right font-mono text-slate-800"
                  required
                />
              </div>

              {/* Evaluation score slider/input */}
              <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-amber-50/10 border border-amber-100/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">التقييم الحالي (الدرجة المحققة)</span>
                  <span className="text-xs font-mono font-black text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                    {activeIndicatorForm.rating} من {activeIndicatorForm.totalScore}
                  </span>
                </div>
                
                {/* Rating Input Range Slider (Fidelity selection) */}
                <input 
                  type="range"
                  min="0"
                  max={activeIndicatorForm.totalScore}
                  step="1"
                  value={activeIndicatorForm.rating}
                  onChange={(e) => setActiveIndicatorForm({ ...activeIndicatorForm, rating: parseInt(e.target.value) || 0 })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 my-2"
                />
                
                <span className="text-[10px] text-gray-400">حرك المؤشر أو اكتب القيمة لتعديل مستوى امتثال المعايير.</span>
              </div>

              {/* PDF link URL Attachment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">رابط مستند PDF أو ملف الشواهد</label>
                <input 
                  type="text"
                  value={activeIndicatorForm.pdfUrl}
                  onChange={(e) => setActiveIndicatorForm({ ...activeIndicatorForm, pdfUrl: e.target.value })}
                  placeholder="https://huda.edu.iq/docs/sample.pdf"
                  className="w-full text-xs sm:text-sm px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-left font-mono text-slate-850"
                  dir="ltr"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer"
              >
                تحديث وحفظ بيانات المؤشر
              </button>

            </form>

          </div>
        </div>,
        document.body
      )}

      {/* 6. Evidence Details Dialog Form Modal Overlay */}
      {activeEvidenceForm && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto select-none" dir="rtl">
          <div className="bg-white rounded-3xl p-6 border border-gray-150 shadow-2xl max-w-md w-full space-y-5 text-right animate-scaleIn my-8">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h4 className="font-extrabold text-sm sm:text-base text-slate-800 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-emerald-600" />
                <span>
                  {activeEvidenceForm.mode === 'add' ? 'إضافة دليل / وثائق مطلوبة' : 'تعديل الدليل أو الوثيقة الثبوتية'}
                </span>
              </h4>
              <button 
                onClick={() => setActiveEvidenceForm(null)}
                className="p-1 hover:bg-slate-100 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveEvidence} className="space-y-4">
              
              {/* Evidence details text */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">بيان ووصف الدليل المطلوب للتوثيق *</label>
                <textarea 
                  rows={3}
                  value={activeEvidenceForm.name}
                  onChange={(e) => setActiveEvidenceForm({ ...activeEvidenceForm, name: e.target.value })}
                  placeholder="مثال: الهيكل التنظيمي المعتمد والمصدق من التدريس والعميد..."
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-right text-slate-800"
                  required
                />
              </div>

              {/* PDF link URL Attachment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700">رابط مستند الدليل (الوثيقة الشاهدة)</label>
                <input 
                  type="text"
                  value={activeEvidenceForm.pdfUrl}
                  onChange={(e) => setActiveEvidenceForm({ ...activeEvidenceForm, pdfUrl: e.target.value })}
                  placeholder="https://huda.edu.iq/docs/document.pdf"
                  className="w-full text-xs sm:text-sm px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white text-left font-mono text-slate-850"
                  dir="ltr"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer"
              >
                تحديث وحفظ الدليل
              </button>

            </form>

          </div>
        </div>,
        document.body
      )}

      {/* 7. Indicator Full Details Modal Overlay (Arabic: تفاصيل مؤشر الاعتماد) */}
      {selectedIndicatorDetail && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto select-none animate-fadeIn" dir="rtl">
          <div className="bg-white rounded-3xl p-6 border border-gray-150 shadow-2xl max-w-lg w-full space-y-5 text-right animate-scaleIn my-8">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h4 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <span>التفاصيل الكاملة لمؤشر الأداء</span>
              </h4>
              <button 
                onClick={() => setSelectedIndicatorDetail(null)}
                className="p-1 hover:bg-slate-100 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-800 leading-relaxed">
              
              {/* Element Info */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col gap-1">
                <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider">العنصر / المعيار الفرعي المرجعي</span>
                <span className="font-black text-slate-750 text-xs">
                  {selectedIndicatorDetail.elementSequenceAr} - {selectedIndicatorDetail.elementTitle}
                </span>
              </div>

              {/* Indicator Name / Statement */}
              <div className="flex flex-col gap-1.5 p-1">
                <span className="text-2xs font-extrabold text-emerald-600 uppercase tracking-wider">نص وصياغة مؤشر التقييم</span>
                <p className="font-semibold text-sm text-slate-900 bg-emerald-50/10 p-4 rounded-2xl border border-dashed border-emerald-100/60 leading-relaxed">
                  <span className="inline-flex items-center justify-center bg-emerald-100 text-emerald-800 w-7 h-7 rounded-lg font-mono font-bold text-xs ml-2 select-all shrink-0">
                    {selectedIndicatorDetail.indicator.sequence}
                  </span>
                  {selectedIndicatorDetail.indicator.name}
                </p>
              </div>

              {/* Slider details progress score */}
              <div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-150 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">مستوى التحقق والتلبية للهدف</span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      {selectedIndicatorDetail.indicator.rating} من {selectedIndicatorDetail.indicator.totalScore}
                    </span>
                    <span className="text-[10px] text-gray-400 font-bold">
                      ({Math.round((selectedIndicatorDetail.indicator.rating / selectedIndicatorDetail.indicator.totalScore) * 100)}%)
                    </span>
                  </div>
                </div>

                <div className="w-full bg-gray-150 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-l from-emerald-500 to-teal-600 transition-all duration-500 rounded-full" 
                    style={{ width: `${Math.round((selectedIndicatorDetail.indicator.rating / selectedIndicatorDetail.indicator.totalScore) * 100)}%` }} 
                  />
                </div>
              </div>

              {/* Associated Document link */}
              <div className="flex flex-col gap-1.5">
                <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider">الوثائق والملفات الثبوتية المرفقة</span>
                {selectedIndicatorDetail.indicator.pdfUrl ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50/20 border border-emerald-100 rounded-2xl">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-700 truncate max-w-[200px] select-all" dir="ltr">{selectedIndicatorDetail.indicator.pdfUrl}</span>
                    </div>
                    <a 
                      href={selectedIndicatorDetail.indicator.pdfUrl}
                      target="_blank" 
                      rel="noreferrer noopener"
                      className="px-3 py-1.5 bg-emerald-650 hover:bg-emerald-700 text-white font-black text-2xs rounded-xl shadow-3xs flex items-center gap-1 transition-all shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>فتح وثيقة PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="text-center py-3 bg-gray-50 text-gray-400 font-bold text-xs rounded-2xl border border-dashed border-gray-200/60">
                    لا تتوفر حالياً وثائق PDF شواهد مرفقة لهذا المؤشر.
                  </div>
                )}
              </div>

            </div>

            <div className="pt-3 border-t border-gray-100">
              <button 
                onClick={() => setSelectedIndicatorDetail(null)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer"
                type="button"
              >
                إغلاق التقرير التفصيلي
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* 8. Evidence Full Details Modal Overlay (Arabic: تفاصيل وثيقة الشاهد) */}
      {selectedEvidenceDetail && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto select-none animate-fadeIn" dir="rtl">
          <div className="bg-white rounded-3xl p-6 border border-gray-150 shadow-2xl max-w-lg w-full space-y-5 text-right animate-scaleIn my-8">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h4 className="font-extrabold text-sm sm:text-base text-gray-900 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-blue-600" />
                <span>التفاصيل الكاملة لمستند الدليل والشواهد</span>
              </h4>
              <button 
                onClick={() => setSelectedEvidenceDetail(null)}
                className="p-1 hover:bg-slate-100 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer transition-colors"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-800 leading-relaxed">
              
              {/* Element Info */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex flex-col gap-1">
                <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider">العنصر / المعيار الفرعي المرجعي</span>
                <span className="font-black text-slate-750 text-xs">
                  {selectedEvidenceDetail.elementSequenceAr} - {selectedEvidenceDetail.elementTitle}
                </span>
              </div>

              {/* Evidence Name / Description */}
              <div className="flex flex-col gap-1.5 p-1">
                <span className="text-2xs font-extrabold text-blue-600 uppercase tracking-wider">بيان ووصف الدليل المطلوب للتوثيق</span>
                <p className="font-semibold text-sm text-slate-900 bg-blue-50/10 p-4 rounded-2xl border border-dashed border-blue-100/65 leading-relaxed">
                  <span className="inline-flex items-center justify-center bg-blue-100 text-blue-800 w-7 h-7 rounded-lg font-mono font-bold text-xs ml-2 shrink-0 select-all">
                    {selectedEvidenceDetail.evidence.sequence}
                  </span>
                  {selectedEvidenceDetail.evidence.name}
                </p>
              </div>

              {/* Document attachment block */}
              <div className="flex flex-col gap-1.5">
                <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider">رابط مستند الدليل (الوثيقة الشاهدة)</span>
                {selectedEvidenceDetail.evidence.pdfUrl ? (
                  <div className="flex items-center justify-between p-3.5 bg-blue-50/20 border border-blue-100 rounded-2xl">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-700 truncate max-w-[200px] select-all" dir="ltr">{selectedEvidenceDetail.evidence.pdfUrl}</span>
                    </div>
                    <a 
                      href={selectedEvidenceDetail.evidence.pdfUrl}
                      target="_blank" 
                      rel="noreferrer noopener"
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-2xs rounded-xl shadow-3xs flex items-center gap-1 transition-all shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>عرض وثيقة الشاهد</span>
                    </a>
                  </div>
                ) : (
                  <div className="text-center py-4 bg-gray-50 text-gray-400 font-bold text-xs rounded-2xl border border-dashed border-gray-200/60">
                    لا يوجد رابط ملف وثيقة PDF ثبوتية مرفق لهذا الشاهد حالياً.
                  </div>
                )}
              </div>

            </div>

            <div className="pt-3 border-t border-gray-100">
              <button 
                onClick={() => setSelectedEvidenceDetail(null)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all cursor-pointer"
                type="button"
              >
                إغلاق التقرير التفصيلي
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
