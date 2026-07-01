import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  IncomingDocument, 
  OutgoingDocument, 
  DocumentStatus, 
  DocumentPriority, 
  OutgoingStatus,
  SiteSettings
} from '../types';
import { 
  Mail, 
  Send, 
  Search, 
  Plus, 
  Filter, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  User, 
  Tag, 
  Paperclip,
  Trash2,
  Calendar,
  X,
  Upload,
  Link,
  Eye,
  Printer,
  FileDown,
  FileText,
  ClipboardList,
  Bookmark,
  Share2,
  Edit2,
  Download,
  FileSpreadsheet
} from 'lucide-react';

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface DocumentWorkflowViewProps {
  incomingDocs: IncomingDocument[];
  outgoingDocs: OutgoingDocument[];
  onAddIncoming: (doc: Omit<IncomingDocument, 'id'>) => void;
  onAddOutgoing: (doc: Omit<OutgoingDocument, 'id'>) => void;
  onUpdateIncomingStatus: (id: string, status: DocumentStatus) => void;
  onUpdateOutgoingStatus: (id: string, status: OutgoingStatus) => void;
  onDeleteIncoming: (id: string) => void;
  onDeleteOutgoing: (id: string) => void;
  onEditIncoming?: (id: string, updated: Partial<IncomingDocument>) => void;
  onEditOutgoing?: (id: string, updated: Partial<OutgoingDocument>) => void;
  initialTab?: 'incoming' | 'outgoing';
  isVisitor?: boolean;
  settings?: SiteSettings;
}

export const DocumentWorkflowView: React.FC<DocumentWorkflowViewProps> = ({
  incomingDocs,
  outgoingDocs,
  onAddIncoming,
  onAddOutgoing,
  onUpdateIncomingStatus,
  onUpdateOutgoingStatus,
  onDeleteIncoming,
  onDeleteOutgoing,
  onEditIncoming,
  onEditOutgoing,
  initialTab = 'incoming',
  isVisitor = false,
  settings
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'incoming' | 'outgoing'>(initialTab);
  const [activeUnit, setActiveUnit] = useState<'it' | 'structure' | 'study_in_iraq'>('it');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Filtering & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Advanced Search & Sorting States
  const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false);
  const [advancedYearFilter, setAdvancedYearFilter] = useState<string>('all');
  const [advancedStartDate, setAdvancedStartDate] = useState<string>('');
  const [advancedEndDate, setAdvancedEndDate] = useState<string>('');
  const [advancedSortOrder, setAdvancedSortOrder] = useState<string>('date_desc');

  // Delete confirmation overlay state
  const [docToDelete, setDocToDelete] = useState<{ id: string; type: 'incoming' | 'outgoing'; bookNo: string } | null>(null);

  // Currently Selected Document for detailed modal display
  const [selectedDoc, setSelectedDoc] = useState<{
    type: 'incoming' | 'outgoing';
    doc: IncomingDocument | OutgoingDocument;
  } | null>(null);

  const today = new Date().toISOString().split('T')[0];

  // Helper: Export to PDF via clean A4 downloadable pdf with high-fidelity multipage chunking
  const handleExportToPDF = (docsToPrint: any[], type: 'incoming' | 'outgoing', selectedYear?: string) => {
    if (!docsToPrint || docsToPrint.length === 0) {
      alert('لا توجد كتب أو معاملات لتصديرها حالياً.');
      return;
    }

    const unitLabels: Record<string, string> = {
      it: 'شعبة تكنولوجيا المعلومات والاتصالات',
      structure: 'وحدة الهيكل التنظيمي',
      study_in_iraq: 'وحدة ادرس في العراق'
    };
    const activeUnitLabel = unitLabels[activeUnit] || 'شعبة تكنولوجيا المعلومات والاتصالات';

    const currentDateStr = new Date().toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    let pageTitle = '';
    if (docsToPrint.length === 1) {
      const doc = docsToPrint[0];
      const sideText = type === 'incoming' ? 'الواردة' : 'الصادرة';
      pageTitle = `تقرير تفاصيل الكتاب ${sideText} ذو العدد (${doc.bookNo})`;
    } else {
      const sideText = type === 'incoming' ? 'الكتب والمخاطبات الواردة' : 'الأوامر والكتب الإدارية الصادرة';
      pageTitle = `سجل ${sideText} ${selectedYear && selectedYear !== 'all' ? `لسنة ${selectedYear}` : 'الكامل'}`;
    }

    // Determine records per page to ensure comfortable fitting on A4 without any vertical clipping
    // 9 items is the golden number to look spacious and perfect with headers & signatures
    const itemsPerPage = 9;
    const chunks: any[][] = [];
    for (let i = 0; i < docsToPrint.length; i += itemsPerPage) {
      chunks.push(docsToPrint.slice(i, i + itemsPerPage));
    }

    const totalPages = chunks.length;

    let containerHtml = `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        * {
          box-sizing: border-box !important;
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
        .pdf-page {
          width: 794px;
          height: 1122px;
          padding: 45px 40px;
          box-sizing: border-box;
          background-color: #ffffff !important;
          color: #020617 !important;
          position: relative;
          font-family: 'Cairo', Arial, sans-serif;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          margin-bottom: 25px;
        }
      </style>
    `;

    chunks.forEach((chunk, pageIdx) => {
      const pageNum = pageIdx + 1;
      const isLastPage = pageNum === totalPages;

      const tableRowsHtml = chunk.map((doc, idx) => {
        const globalIdx = pageIdx * itemsPerPage + idx;
        const bookNo = doc.bookNo || 'بلا عدد';
        const subject = doc.subject || 'بلا موضوع';
        const entity = type === 'incoming' ? (doc.sender || 'غير محدد') : (doc.recipient || 'غير محدد');
        const date = type === 'incoming' ? (doc.receivedDate || 'بلا تاريخ') : (doc.sentDate || 'بلا تاريخ');
        const notes = doc.description || '-';

        return `
          <tr style="background-color: #ffffff !important;">
            <td style="text-align: center; font-weight: bold; font-family: sans-serif, Arial; padding: 10px 5px; color: #020617 !important; border: 2px solid #1e293b !important; font-size: 11px; background-color: #ffffff !important;">${globalIdx + 1}</td>
            <td style="text-align: center; font-weight: bold; font-family: monospace; color: #0284c7 !important; direction: ltr; padding: 10px 5px; border: 2px solid #1e293b !important; font-size: 11px; background-color: #ffffff !important;">${bookNo}</td>
            <td style="text-align: right; font-weight: 800; font-size: 11.5px; padding: 10px 5px; color: #020617 !important; border: 2px solid #1e293b !important; line-height: 1.4; background-color: #ffffff !important;">${subject}</td>
            <td style="text-align: right; font-weight: 800; font-size: 11px; padding: 10px 5px; color: #020617 !important; border: 2px solid #1e293b !important; line-height: 1.4; background-color: #ffffff !important;">${entity}</td>
            <td style="text-align: center; font-family: monospace; font-size: 11px; padding: 10px 5px; color: #020617 !important; border: 2px solid #1e293b !important; background-color: #ffffff !important;">${date}</td>
            <td style="text-align: right; font-size: 10.5px; color: #1e293b !important; line-height: 1.3; padding: 10px 5px; border: 2px solid #1e293b !important; background-color: #ffffff !important;">${notes}</td>
          </tr>
        `;
      }).join('');

      containerHtml += `
        <div class="pdf-page">
          
          <!-- Academic Top Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 5px double #0284c7 !important; padding-bottom: 15px; box-sizing: border-box; width: 100%;">
            <div style="flex: 1; text-align: right; font-size: 12px; line-height: 1.8; color: #020617 !important;">
              <strong style="color: #020617 !important; font-weight: 800 !important; font-size: 12.5px; display: block; margin-bottom: 3px;">جمهورية العراق</strong>
              <strong style="color: #020617 !important; font-weight: 800 !important; font-size: 12.5px; display: block; margin-bottom: 3px;">وزارة التعليم العالي والبحث العلمي</strong>
              <strong style="color: #020617 !important; font-weight: 900 !important; font-size: 12.5px; display: block; margin-bottom: 3px;">${settings?.deptName || "كلية الهدى الجامعة"}</strong>
              <strong style="color: #0284c7 !important; font-weight: 800 !important; font-size: 11.5px; display: block;">${activeUnitLabel}</strong>
            </div>
            
            <div style="flex: 0 0 auto; margin: 0 20px; display: flex; justify-content: center; align-items: center;">
              <div style="width: 85px; height: 85px; border-radius: 50%; border: 3px solid #0284c7 !important; display: flex; flex-direction: column; align-items: center; justify-content: center; font-weight: 900; color: #0369a1 !important; font-size: 11px; text-align: center; background-color: #f0f9ff !important; line-height: 1.35; overflow: hidden; box-sizing: border-box;">
                ${settings?.logoUrl ? `
                  <img src="${settings.logoUrl}" style="max-height: 75px; max-width: 75px; object-fit: contain; width: 100%; height: 100%; display: block;" referrerPolicy="no-referrer" />
                ` : `
                  <span style="color: #0369a1 !important; font-weight: 900 !important; font-size: 10.5px; display: block;">كلية الهدى</span>
                  <span style="color: #0369a1 !important; font-weight: 900 !important; font-size: 10.5px; display: block;">الجامعة</span>
                  <span style="color: #0d9488 !important; font-size: 8.5px; font-weight: 900; display: block; margin-top: 2px;">IT Dept</span>
                `}
              </div>
            </div>

            <div style="flex: 1; text-align: left; font-size: 12px; line-height: 1.8; color: #020617 !important;">
              <div style="margin-bottom: 2px;"><strong style="color: #020617 !important; font-weight: 800 !important;">التصنيف الإداري:</strong> <span style="font-family: monospace; font-weight: bold; color: #020617 !important;">IT/DOC-PDF/2026</span></div>
              <div style="margin-bottom: 2px;"><strong style="color: #020617 !important; font-weight: 800 !important;">تاريخ الاستخراج:</strong> <span style="font-family: sans-serif, Arial; color: #020617 !important; font-weight: bold;">${currentDateStr}</span></div>
              <div><strong style="color: #020617 !important; font-weight: 800 !important;">نظام الأرشفة:</strong> <span style="color: #0284c7 !important; font-weight: 800 !important;">إلكتروني موثق</span></div>
            </div>
          </div>

          <!-- Report Title Section -->
          <div style="text-align: center; margin-top: 10px; margin-bottom: 15px; width: 100%;">
            <h1 style="font-family: 'Cairo', Arial, sans-serif; font-size: 16px; font-weight: 800; color: #014e7a !important; border-bottom: 3px solid #0284c7 !important; display: inline-block; padding-bottom: 6px; margin: 0 auto; text-align: center;">${pageTitle}</h1>
          </div>

          <!-- Table Container -->
          <div style="flex-grow: 1; display: flex; flex-direction: column; justify-content: flex-start;">
            <table style="width: 100%; border-collapse: collapse; font-size: 11.5px; background-color: #ffffff !important; direction: rtl; border: 2.5px solid #1e293b !important;" dir="rtl">
              <thead>
                <tr style="background-color: #f1f5f9 !important;">
                  <th style="width: 5%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">ت</th>
                  <th style="width: 15%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">العدد</th>
                  <th style="width: 33%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">الموضوع</th>
                  <th style="width: 18%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">${type === 'incoming' ? 'الجهة المرسِلة' : 'الجهة المرسَل إليها'}</th>
                  <th style="width: 14%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">${type === 'incoming' ? 'تاريخ الورود' : 'تاريخ الصدور'}</th>
                  <th style="width: 15%; background-color: #f1f5f9 !important; border: 2px solid #1e293b !important; color: #020617 !important; padding: 10px 5px; font-weight: 900 !important; font-size: 11.5px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">الملاحظات</th>
                </tr>
              </thead>
              <tbody>
                ${tableRowsHtml}
              </tbody>
            </table>
          </div>

          <!-- Page Footer Block -->
          <div style="display: flex; flex-direction: column; width: 100%; box-sizing: border-box;">
            ${isLastPage ? `
              <!-- Authenticity block (Official Seal & Signatories) -->
              <div style="margin-top: 25px; display: flex; justify-content: space-between; align-items: center; width: 100%; box-sizing: border-box; padding-bottom: 10px;">
                <div style="text-align: center; width: 220px; font-size: 11px; line-height: 1.6; color: #020617 !important;">
                  <p style="color: #020617 !important; font-weight: 800 !important; margin-bottom: 2px; font-family: 'Cairo', Arial, sans-serif;">مقرر شعبة تكنولوجيا المعلومات</p>
                  <div style="margin-top: 40px; border-top: 1.5px solid #1e293b !important; padding-top: 6px; font-weight: bold; color: #020617 !important; font-family: 'Cairo', Arial, sans-serif;">مسؤول شعبة تكنولوجيا المعلومات والاتصالات</div>
                </div>

                <div style="border: 2.5px dashed #475569 !important; width: 80px; height: 80px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #1e293b !important; font-size: 9.5px; font-weight: 900; text-align: center; margin: 0 10px; transform: rotate(-8deg); background-color: #fafafa !important; box-sizing: border-box; line-height: 1.4; font-family: 'Cairo', Arial, sans-serif;">
                  <span>ختم الصادر</span>
                  <span>والوارد</span>
                  <span style="color: #0284c7 !important;">الرسمي للشعبة</span>
                </div>

                <div style="text-align: center; width: 220px; font-size: 11px; line-height: 1.6; color: #020617 !important;">
                  <p style="color: #020617 !important; font-weight: 800 !important; margin-bottom: 2px; font-family: 'Cairo', Arial, sans-serif;">عمادة الكلية</p>
                  <div style="margin-top: 40px; border-top: 1.5px solid #1e293b !important; padding-top: 6px; font-weight: bold; color: #020617 !important; font-family: 'Cairo', Arial, sans-serif;">الأستاذ الدكتور العميد المحترم</div>
                </div>
              </div>
            ` : `
              <!-- Continuity message -->
              <div style="margin-top: 10px; display: flex; justify-content: center; align-items: center; width: 100%; box-sizing: border-box; padding-bottom: 10px;">
                <div style="text-align: center; color: #475569; font-size: 11px; font-weight: bold; font-family: 'Cairo', Arial, sans-serif; background-color: #f1f5f9; padding: 6px 18px; border-radius: 8px; border: 1px dashed #cbd5e1; width: max-content;">
                  يتبع السجل في الصفحة التالية...
                </div>
              </div>
            `}

            <!-- Page Number & System Identity -->
            <div style="display: flex; justify-content: space-between; font-size: 9.5px; color: #64748b; font-family: 'Cairo', Arial, sans-serif; border-top: 1.5px solid #e2e8f0; padding-top: 6px; margin-top: 10px; width: 100%;">
              <span>صفحة ${pageNum} من ${totalPages}</span>
              <span>الجمهورية العراقية - نظام الأرشفة الإداري الإلكتروني</span>
            </div>
          </div>

        </div>
      `;
    });

    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0px';
    container.style.width = '794px'; // ~210mm in A4 width
    container.style.direction = 'rtl';
    container.style.backgroundColor = '#ffffff';
    container.innerHTML = containerHtml;
    document.body.appendChild(container);

    // Render pages sequentially to prevent memory overhead and maintain elite crisp quality
    setTimeout(async () => {
      try {
        const pageElements = container.querySelectorAll('.pdf-page');
        const docPdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210; // A4 size width in mm
        const imgHeight = 297; // A4 size height in mm (matches 794x1122 ratio perfectly)

        for (let i = 0; i < pageElements.length; i++) {
          const pageElement = pageElements[i] as HTMLElement;
          const canvas = await html2canvas(pageElement, {
            scale: 2.8, // Elite resolution scaling to guarantee no fuzzy rasterization of text
            useCORS: true,
            logging: false,
            allowTaint: true,
            backgroundColor: '#ffffff'
          });

          const imgData = canvas.toDataURL('image/jpeg', 1.0);
          
          if (i > 0) {
            docPdf.addPage();
          }
          docPdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
        }

        docPdf.save(`${pageTitle}.pdf`);
        document.body.removeChild(container);
      } catch (pdfErr) {
        console.error(pdfErr);
        if (document.body.contains(container)) {
          document.body.removeChild(container);
        }
        alert('حدث خطأ أثناء تحميل وتصدير ملف الـ PDF. يرجى تجربة ملف آخر أو المحاولة لاحقاً.');
      }
    }, 200);
  };

  // Helper: Export to highly stylized Excel spreadsheet with native Right-To-Left alignment and full UTF-8 Arabic support
  const handleExportToExcel = (docsToExport: any[], type: 'incoming' | 'outgoing', selectedYear?: string) => {
    if (!docsToExport || docsToExport.length === 0) {
      alert('لا توجد كتب أو معاملات لتصديرها حالياً.');
      return;
    }

    const sideText = type === 'incoming' ? 'الواردة' : 'الصادرة';
    const fileName = `سجل_الكتب_${sideText}_${selectedYear && selectedYear !== 'all' ? `سنة_${selectedYear}` : 'الكامل'}.xls`;

    // Headers mapped to proper columns
    const headers = type === 'incoming' 
      ? ['ت', 'العدد', 'الموضوع', 'الجهة المرسلة', 'تاريخ الورود / الوثيقة', 'الملاحظات', 'المرفقات', 'السنة']
      : ['ت', 'العدد', 'الموضوع', 'الجهة المرسل إليها', 'تاريخ الصدور / الوثيقة', 'الملاحظات', 'المرفقات', 'السنة'];

    const tableRowsHtml = docsToExport.map((doc, idx) => {
      const bookNo = doc.bookNo || 'بلا عدد';
      const subject = doc.subject || 'بلا موضوع';
      const entity = type === 'incoming' ? (doc.sender || 'غير محدد') : (doc.recipient || 'غير محدد');
      const date = type === 'incoming' ? (doc.receivedDate || 'بلا تاريخ') : (doc.sentDate || 'بلا تاريخ');
      const notes = doc.description || '-';
      const year = doc.year || '2026';
      const attachmentUrl = doc.filePath || '';
      const attachmentHtml = attachmentUrl 
        ? `<a href="${attachmentUrl}" target="_blank" style="text-decoration: underline; color: #0284c7; font-weight: bold; font-family: 'Cairo', Arial, sans-serif;">تحميل المرفق</a>`
        : `<span style="color: #94a3b8; font-family: 'Cairo', Arial, sans-serif;">لا يوجد مرفق</span>`;

      return `
        <tr>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 10px; font-weight: bold; background-color: #ffffff; color: #000000; font-family: 'Cairo', Arial, sans-serif;">${idx + 1}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 10px; font-family: monospace; font-weight: bold; color: #0284c7; background-color: #ffffff;">${bookNo}</td>
          <td style="text-align: right; border: 1px solid #cbd5e1; padding: 10px; font-weight: bold; color: #0f172a; background-color: #ffffff; font-family: 'Cairo', Arial, sans-serif;">${subject}</td>
          <td style="text-align: right; border: 1px solid #cbd5e1; padding: 10px; font-weight: bold; color: #0f172a; background-color: #ffffff; font-family: 'Cairo', Arial, sans-serif;">${entity}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 10px; font-family: monospace; color: #000000; background-color: #ffffff;">${date}</td>
          <td style="text-align: right; border: 1px solid #cbd5e1; padding: 10px; color: #334155; background-color: #ffffff; font-family: 'Cairo', Arial, sans-serif;">${notes}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 10px; background-color: #ffffff; font-family: 'Cairo', Arial, sans-serif;">${attachmentHtml}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 10px; font-weight: bold; color: #000000; background-color: #ffffff; font-family: 'Cairo', Arial, sans-serif;">${year}</td>
        </tr>
      `;
    }).join('');

    // High fidelity HTML structure with embedded Excel namespace schemas for native RTL and UTF-8 enforcement in Excel
    const excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>سجل الكتب ${sideText}</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayRightToLeft />
                  <x:ProtectContents>False</x:ProtectContents>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body {
            font-family: 'Cairo', Arial, sans-serif;
            background-color: #ffffff;
            direction: rtl;
          }
          table {
            border-collapse: collapse;
            direction: rtl;
            width: 100%;
          }
          th {
            background-color: #0369a1;
            color: #ffffff;
            border: 2px solid #1e293b;
            font-weight: bold;
            font-size: 13px;
            padding: 12px;
            text-align: center;
          }
        </style>
      </head>
      <body dir="rtl">
        <h2 style="text-align: center; font-family: 'Cairo', Arial, sans-serif; color: #0369a1; margin-bottom: 20px;">
          سجل الكتب ${sideText} - ${selectedYear && selectedYear !== 'all' ? `سنة ${selectedYear}` : 'الكامل'}
        </h2>
        <table>
          <thead>
            <tr>
              ${headers.map(h => `<th style="background-color: #0369a1; color: #ffffff; border: 2px solid #1e293b; font-weight: bold; padding: 12px; text-align: center; font-family: 'Cairo', Arial, sans-serif;">${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </body>
      </html>
    `;

    // Encode as Blob with specific MS Excel unicode specification to force seamless local application parsing
    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
  };

  // Form Fields - Incoming
  const [incBookNo, setIncBookNo] = useState('');
  const [incSender, setIncSender] = useState('');
  const [incSubject, setIncSubject] = useState('');
  const [incPriority, setIncPriority] = useState<DocumentPriority>('normal');
  const [incAssignedTo, setIncAssignedTo] = useState('');
  const [incDescription, setIncDescription] = useState('');
  const [incYear, setIncYear] = useState('2026');
  const [incDate, setIncDate] = useState(today);
  const [incAttachmentType, setIncAttachmentType] = useState<'upload' | 'link'>('upload');
  const [incAttachmentUrl, setIncAttachmentUrl] = useState('');

  // Form Fields - Outgoing
  const [outBookNo, setOutBookNo] = useState('');
  const [outRecipient, setOutRecipient] = useState('');
  const [outSubject, setOutSubject] = useState('');
  const [outStatus, setOutStatus] = useState<OutgoingStatus>('draft');
  const [outDescription, setOutDescription] = useState('');
  const [outYear, setOutYear] = useState('2026');
  const [outDate, setOutDate] = useState(today);
  const [outAttachmentType, setOutAttachmentType] = useState<'upload' | 'link'>('upload');
  const [outAttachmentUrl, setOutAttachmentUrl] = useState('');

  // Edit Form Fields State
  const [editingDoc, setEditingDoc] = useState<{
    type: 'incoming' | 'outgoing';
    doc: IncomingDocument | OutgoingDocument;
  } | null>(null);
  const [editBookNo, setEditBookNo] = useState('');
  const [editSenderOrRecipient, setEditSenderOrRecipient] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editYear, setEditYear] = useState('2026');
  const [editPriority, setEditPriority] = useState<DocumentPriority>('normal');
  const [editAssignedTo, setEditAssignedTo] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAttachmentType, setEditAttachmentType] = useState<'upload' | 'link'>('upload');
  const [editAttachmentUrl, setEditAttachmentUrl] = useState('');
  const [editStatus, setEditStatus] = useState<IncomingDocument['status'] | OutgoingDocument['status']>('pending');
  const [editUnit, setEditUnit] = useState<'it' | 'structure' | 'study_in_iraq'>('it');

  const handleStartEdit = (type: 'incoming' | 'outgoing', doc: IncomingDocument | OutgoingDocument) => {
    setEditingDoc({ type, doc });
    setEditBookNo(doc.bookNo);
    setEditSenderOrRecipient(type === 'incoming' ? (doc as IncomingDocument).sender : (doc as OutgoingDocument).recipient);
    setEditSubject(doc.subject);
    setEditDate(type === 'incoming' ? (doc as IncomingDocument).receivedDate : (doc as OutgoingDocument).sentDate);
    setEditYear(doc.year || '2026');
    setEditDescription(doc.description || '');
    setEditAttachmentUrl(doc.filePath || '');
    setEditAttachmentType(doc.filePath?.startsWith('http') || !doc.filePath ? 'link' : 'upload');
    setEditStatus(doc.status);
    setEditUnit(doc.unit || 'it');
    if (type === 'incoming') {
      setEditPriority((doc as IncomingDocument).priority || 'normal');
      setEditAssignedTo((doc as IncomingDocument).assignedTo || '');
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    if (editingDoc.type === 'incoming') {
      const updated: Partial<IncomingDocument> = {
        bookNo: editBookNo,
        sender: editSenderOrRecipient,
        subject: editSubject,
        receivedDate: editDate,
        year: editYear,
        priority: editPriority,
        assignedTo: editAssignedTo || undefined,
        description: editDescription || undefined,
        filePath: editAttachmentUrl || undefined,
        status: editStatus as DocumentStatus,
        unit: editUnit
      };
      if (onEditIncoming) {
        onEditIncoming(editingDoc.doc.id, updated);
      }
    } else {
      const updated: Partial<OutgoingDocument> = {
        bookNo: editBookNo,
        recipient: editSenderOrRecipient,
        subject: editSubject,
        sentDate: editDate,
        year: editYear,
        description: editDescription || undefined,
        filePath: editAttachmentUrl || undefined,
        status: editStatus as OutgoingStatus,
        unit: editUnit
      };
      if (onEditOutgoing) {
        onEditOutgoing(editingDoc.doc.id, updated);
      }
    }

    setEditingDoc(null);
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditAttachmentUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle local image attachment conversions to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'incoming' | 'outgoing') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'incoming') {
        setIncAttachmentUrl(base64String);
      } else {
        setOutAttachmentUrl(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleIncomingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incBookNo || !incSender || !incSubject) {
      alert('يرجى ملء كافة الحقول الأساسية مع النجمة (*)');
      return;
    }
    onAddIncoming({
      bookNo: incBookNo,
      sender: incSender,
      receivedDate: incDate || today,
      subject: incSubject,
      status: 'pending',
      priority: incPriority,
      assignedTo: incAssignedTo || undefined,
      description: incDescription || undefined,
      filePath: incAttachmentUrl || undefined,
      year: incYear,
      unit: activeUnit
    });
    // Reset Form
    setIncBookNo('');
    setIncSender('');
    setIncSubject('');
    setIncPriority('normal');
    setIncAssignedTo('');
    setIncDescription('');
    setIncYear('2026');
    setIncDate(today);
    setIncAttachmentUrl('');
    setIncAttachmentType('upload');
    setShowAddForm(false);
  };

  const handleOutgoingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outBookNo || !outRecipient || !outSubject) {
      alert('يرجى ملء كافة الحقول الأساسية مع النجمة (*)');
      return;
    }
    onAddOutgoing({
      bookNo: outBookNo,
      recipient: outRecipient,
      sentDate: outDate || today,
      subject: outSubject,
      status: outStatus,
      description: outDescription || undefined,
      filePath: outAttachmentUrl || undefined,
      year: outYear,
      unit: activeUnit
    });
    // Reset Form
    setOutBookNo('');
    setOutRecipient('');
    setOutSubject('');
    setOutStatus('draft');
    setOutDescription('');
    setOutYear('2026');
    setOutDate(today);
    setOutAttachmentUrl('');
    setOutAttachmentType('upload');
    setShowAddForm(false);
  };

  // Filter Logics
  const filteredIncoming = incomingDocs.filter(doc => {
    const docUnit = doc.unit || 'it';
    if (docUnit !== activeUnit) return false;

    const matchesSearch = doc.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.bookNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ((doc.assignedTo || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
                          ((doc.description || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
                          ((doc.year || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
                          ((doc.receivedDate || '').toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || doc.priority === priorityFilter;
    
    // Advanced year filter
    const matchesYear = advancedYearFilter === 'all' || (doc.year || '2026') === advancedYearFilter;
    
    // Advanced date range filter
    let matchesDateRange = true;
    if (advancedStartDate) {
      matchesDateRange = matchesDateRange && (doc.receivedDate >= advancedStartDate);
    }
    if (advancedEndDate) {
      matchesDateRange = matchesDateRange && (doc.receivedDate <= advancedEndDate);
    }
    
    return matchesSearch && matchesStatus && matchesPriority && matchesYear && matchesDateRange;
  }).sort((a, b) => {
    if (advancedSortOrder === 'date_desc') {
      return b.receivedDate.localeCompare(a.receivedDate);
    } else if (advancedSortOrder === 'date_asc') {
      return a.receivedDate.localeCompare(b.receivedDate);
    } else if (advancedSortOrder === 'year_desc') {
      return (b.year || '2026').localeCompare(a.year || '2026');
    } else if (advancedSortOrder === 'year_asc') {
      return (a.year || '2026').localeCompare(b.year || '2026');
    }
    return 0;
  });

  const filteredOutgoing = outgoingDocs.filter(doc => {
    const docUnit = doc.unit || 'it';
    if (docUnit !== activeUnit) return false;

    const matchesSearch = doc.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.bookNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ((doc.description || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
                          ((doc.year || '').toLowerCase().includes(searchQuery.toLowerCase())) ||
                          ((doc.sentDate || '').toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    
    // Advanced year filter
    const matchesYear = advancedYearFilter === 'all' || (doc.year || '2026') === advancedYearFilter;
    
    // Advanced date range filter
    let matchesDateRange = true;
    if (advancedStartDate) {
      matchesDateRange = matchesDateRange && (doc.sentDate >= advancedStartDate);
    }
    if (advancedEndDate) {
      matchesDateRange = matchesDateRange && (doc.sentDate <= advancedEndDate);
    }
    
    return matchesSearch && matchesStatus && matchesYear && matchesDateRange;
  }).sort((a, b) => {
    if (advancedSortOrder === 'date_desc') {
      return b.sentDate.localeCompare(a.sentDate);
    } else if (advancedSortOrder === 'date_asc') {
      return a.sentDate.localeCompare(b.sentDate);
    } else if (advancedSortOrder === 'year_desc') {
      return (b.year || '2026').localeCompare(a.year || '2026');
    } else if (advancedSortOrder === 'year_asc') {
      return (a.year || '2026').localeCompare(b.year || '2026');
    }
    return 0;
  });

  // Calculate stats for current items based on selected unit
  const unitIncomingDocs = incomingDocs.filter(d => (d.unit || 'it') === activeUnit);
  const unitOutgoingDocs = outgoingDocs.filter(d => (d.unit || 'it') === activeUnit);

  const pendingIncCount = unitIncomingDocs.filter(d => d.status === 'pending').length;
  const progressIncCount = unitIncomingDocs.filter(d => d.status === 'in_progress').length;
  const completedIncCount = unitIncomingDocs.filter(d => d.status === 'completed').length;

  const draftOutCount = unitOutgoingDocs.filter(d => d.status === 'draft').length;
  const pendingOutCount = unitOutgoingDocs.filter(d => d.status === 'pending_approval').length;
  const sentOutCount = unitOutgoingDocs.filter(d => d.status === 'sent').length;

  return (
    <div className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* Title & Stats Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 
            className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2"
            style={{ color: settings?.pageCustomizations?.[activeSubTab]?.titleColor || undefined }}
          >
            <span className="p-2 bg-emerald-600/10 rounded-xl border border-emerald-500/25 text-emerald-400">
              <FileText className="w-6 h-6" />
            </span>
            <span>
              {settings?.pageCustomizations?.[activeSubTab]?.title || (activeSubTab === 'incoming' ? 'ديوان السجلات والكتب الواردة' : 'ديوان السجلات والكتب الإدارية الصادرة')}
            </span>
          </h2>
          <p 
            className="text-xs sm:text-sm text-slate-400 font-medium mt-1"
            style={{ color: settings?.pageCustomizations?.[activeSubTab]?.descriptionColor || undefined }}
          >
            {settings?.pageCustomizations?.[activeSubTab]?.description || (activeSubTab === 'incoming' ? 'متابعة المعاملات الرسمية والمخاطبات الواردة من الوزارة والكلية بدقة تامة.' : 'أرشفة وتتبع الأوامر والمراسلات الإدارية الصادرة بدقة تامة.')}
          </p>
        </div>
        
        {/* Toggle between In/Out workflow tabs */}
        <div className="bg-slate-900/80 p-1.5 rounded-2xl flex items-center justify-end w-fit border border-slate-800 shadow-lg">
          <button 
            type="button"
            onClick={() => { setActiveSubTab('outgoing'); setStatusFilter('all'); }}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'outgoing' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>الكتب الصادرة ({unitOutgoingDocs.length})</span>
          </button>
          
          <button 
            type="button"
            onClick={() => { setActiveSubTab('incoming'); setStatusFilter('all'); }}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'incoming' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>الكتب الواردة ({unitIncomingDocs.length})</span>
          </button>
        </div>
      </div>

      {/* Unit Selection Tabs */}
      <div className="bg-slate-900/40 p-2.5 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <span className="text-xs font-black text-slate-300 px-1">القِسم أو الوِحدة الإدارية للوثائق الحالية:</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveUnit('it')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 border ${
              activeUnit === 'it'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/20'
                : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-800/60 hover:border-slate-700/50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeUnit === 'it' ? 'bg-blue-300 animate-pulse' : 'bg-slate-500'}`} />
            <span>(IT) شعبة تكنولوجيا المعلومات</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveUnit('structure')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 border ${
              activeUnit === 'structure'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/20'
                : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-800/60 hover:border-slate-700/50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeUnit === 'structure' ? 'bg-blue-300 animate-pulse' : 'bg-slate-500'}`} />
            <span>وحدة الهيكل التنظيمي</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveUnit('study_in_iraq')}
            className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 border ${
              activeUnit === 'study_in_iraq'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/20'
                : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-800/60 hover:border-slate-700/50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeUnit === 'study_in_iraq' ? 'bg-blue-300 animate-pulse' : 'bg-slate-500'}`} />
            <span>وحدة ادرس في العراق</span>
          </button>
        </div>
      </div>

      {/* Numerical Micro Badges representing structural summary of selected workflow state */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {activeSubTab === 'incoming' ? (
          <>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-bold">بانتظار الإجراء (معلق)</span>
              <span className="text-sm font-black text-rose-450 bg-rose-950/40 border border-rose-900/40 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{pendingIncCount}</span>
            </div>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-bold">قيد المتابعة والتدقيق</span>
              <span className="text-sm font-black text-amber-400 bg-amber-950/40 border border-amber-900/40 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{progressIncCount}</span>
            </div>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between col-span-2 sm:col-span-1">
              <span className="text-[11px] text-slate-400 font-bold">المؤرشفة (المنجزة كلياً)</span>
              <span className="text-sm font-black text-emerald-450 bg-emerald-950/40 border border-emerald-900/40 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{completedIncCount}</span>
            </div>
          </>
        ) : (
          <>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-bold">مسودات ومذكرات تحرير</span>
              <span className="text-sm font-black text-slate-300 bg-slate-950 border border-slate-800 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{draftOutCount}</span>
            </div>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-bold">في انتظار مصادقة العميد</span>
              <span className="text-sm font-black text-amber-400 bg-amber-950/40 border border-amber-900/40 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{pendingOutCount}</span>
            </div>
            <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-800/60 flex items-center justify-between col-span-2 sm:col-span-1">
              <span className="text-[11px] text-slate-400 font-bold">تم إرسالها وتوثيقها رسمياً</span>
              <span className="text-sm font-black text-emerald-450 bg-emerald-950/40 border border-emerald-900/40 w-7 h-7 flex items-center justify-center rounded-lg font-mono">{sentOutCount}</span>
            </div>
          </>
        )}
      </div>

      {/* Visitor Warning Banner */}
      {isVisitor ? (
        <div className="p-4 bg-amber-950/40 border border-amber-900/50 rounded-2xl text-xs text-amber-300 font-bold flex items-center gap-2 animate-pulse">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>💡 وضع الزائر (للقراءة فقط): يمكنك تصفح سجلات واستمارات ديوان الكلية بحرية، ولكن صلاحية شطب أو تدوين أو تعديل الكتب والمستندات مغلقة حالياً.</span>
        </div>
      ) : (
        /* Trigger Quick Form Panel Button */
        <button 
          type="button"
          id="toggle-add-doc-btn"
          onClick={() => setShowAddForm(true)}
          className="w-full sm:w-auto py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-blue-500/20"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>{activeSubTab === 'incoming' ? 'تسجيل كتاب وارد جديد' : 'إنشاء كتاب صادر جديد'}</span>
        </button>
      )}

      {/* MODAL DIALOG: Adding Document - Custom high performance layout exactly like input image */}
      {showAddForm && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" dir="rtl">
          <div className="bg-white text-slate-900 rounded-3xl w-full max-w-2xl shadow-3xl border border-gray-200 overflow-hidden text-right font-sans relative max-h-[92vh] flex flex-col">
            
            {/* Header with Close ✕ */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-150 shrink-0 bg-slate-50">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-905 flex items-center gap-2">
                <span className="w-2 h-4 bg-blue-600 rounded-xs" />
                {activeSubTab === 'incoming' ? 'إضافة كتاب وارد جديد' : 'إضافة كتاب صادر جديد'}
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddForm(false)} 
                className="w-8 h-8 rounded-full hover:bg-gray-200/80 text-gray-500 hover:text-slate-900 transition-colors flex items-center justify-center cursor-pointer"
                aria-label="إغلاق النافذة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Complete Form Content wrapper */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {activeSubTab === 'incoming' ? (
                // FORM: INCOMING DOCUMENT
                <form onSubmit={handleIncomingSubmit} className="space-y-4">
                  
                  {/* Row 1: Book No & Sender */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* رقم الكتاب * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">رقم الكتاب *</label>
                      <input 
                        type="text" 
                        value={incBookNo} 
                        onChange={(e) => setIncBookNo(e.target.value)} 
                        placeholder="أدخل رقم الكتاب الرسمي..." 
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800"
                        required
                      />
                    </div>

                    {/* المرسل * (اسم الجهة المرسلة) */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">المرسل *</label>
                      <input 
                        type="text" 
                        value={incSender} 
                        onChange={(e) => setIncSender(e.target.value)} 
                        placeholder="اسم الجهة المرسلة" 
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 2: Subject */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <label className="text-xs font-bold text-slate-700">الموضوع *</label>
                    <input 
                      type="text" 
                      value={incSubject} 
                      onChange={(e) => setIncSubject(e.target.value)} 
                      placeholder="موضوع الكتاب" 
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-semibold text-slate-800"
                      required
                    />
                  </div>

                  {/* Row 3: Year & Date */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* السنة * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">السنة *</label>
                      <select 
                        value={incYear} 
                        onChange={(e) => setIncYear(e.target.value)}
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:outline-none text-right text-slate-800 appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20className%3D%22feather%20feather-chevron-down%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C/polyline%3E%3C/svg%3E')] bg-[length:1.1rem_1.1rem] bg-[left_0.75rem_center] bg-no-repeat"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>

                    {/* التاريخ * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">التاريخ *</label>
                      <input 
                        type="date" 
                        value={incDate} 
                        onChange={(e) => setIncDate(e.target.value)} 
                        className="w-full text-xs sm:text-sm px-3.5 py-2 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 4: Attachment Selection (إرفاق ملف / إدخال رابط) */}
                  <div className="space-y-2 p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between pb-1.5">
                      <span className="text-xs font-extrabold text-slate-700">المرفق</span>
                      
                      {/* Tabs selector exactly like in design */}
                      <div className="flex items-center bg-gray-200/70 p-0.5 rounded-lg border border-gray-200">
                        <button 
                          type="button"
                          onClick={() => setIncAttachmentType('link')}
                          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                            incAttachmentType === 'link' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <Link className="w-3.5 h-3.5 inline pl-1" />
                          <span>إدخال رابط</span>
                        </button>
                        <button 
                          type="button"
                          onClick={() => setIncAttachmentType('upload')}
                          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                            incAttachmentType === 'upload' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5 inline pl-1" />
                          <span>رفع ملف</span>
                        </button>
                      </div>
                    </div>

                    {/* Toggleable input container */}
                    {incAttachmentType === 'upload' ? (
                      <label className="border-2 border-dashed border-gray-300 hover:border-blue-505 rounded-xl p-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-white transition-all text-center">
                        <Upload className="w-6 h-6 text-slate-400 animate-pulse" />
                        <span className="text-xs font-bold text-blue-600">اضغط لاختيار الملف</span>
                        <span className="text-[10px] text-gray-400">PDF، صور، ملفات تدوين</span>
                        <input 
                          type="file" 
                          accept="image/*,application/pdf"
                          onChange={(e) => handleFileChange(e, 'incoming')} 
                          className="hidden" 
                        />
                      </label>
                    ) : (
                      <input 
                        type="url"
                        value={incAttachmentUrl}
                        onChange={(e) => setIncAttachmentUrl(e.target.value)}
                        placeholder="الصق رابط المرفق المباشر هنا..."
                        className="w-full text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    )}

                    {incAttachmentUrl && (
                      <div className="flex items-center justify-between text-2xs bg-white p-2 rounded border border-gray-150">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-slate-600 truncate font-mono max-w-sm">{incAttachmentUrl}</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setIncAttachmentUrl('')} 
                          className="text-red-600 hover:underline font-extrabold"
                        >
                          حذف المرفق
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Row 5: Notes */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <label className="text-xs font-bold text-slate-700">ملاحظات</label>
                    <textarea 
                      rows={3} 
                      value={incDescription} 
                      onChange={(e) => setIncDescription(e.target.value)} 
                      placeholder="ملاحظات إضافية..." 
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right text-slate-800"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-2 shrink-0">
                    <button 
                      type="submit" 
                      className="w-full py-3 bg-[#0B192C] hover:bg-[#153448] text-white font-extrabold text-sm rounded-xl transition-all shadow-md cursor-pointer border border-[#153448]/30"
                    >
                      حفظ
                    </button>
                  </div>

                </form>
              ) : (
                // FORM: OUTGOING DOCUMENT
                <form onSubmit={handleOutgoingSubmit} className="space-y-4">
                  
                  {/* Row 1: Book No & Sender */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* رقم الكتاب * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">رقم الكتاب *</label>
                      <input 
                        type="text" 
                        value={outBookNo} 
                        onChange={(e) => setOutBookNo(e.target.value)} 
                        placeholder="أدخل رقم الصادر الرمزي..." 
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800"
                        required
                      />
                    </div>

                    {/* المستلم * (اسم الجهة المستلمة) */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">المستلم *</label>
                      <input 
                        type="text" 
                        value={outRecipient} 
                        onChange={(e) => setOutRecipient(e.target.value)} 
                        placeholder="اسم الجهة المستلمة" 
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 2: Subject */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <label className="text-xs font-bold text-slate-700">الموضوع *</label>
                    <input 
                      type="text" 
                      value={outSubject} 
                      onChange={(e) => setOutSubject(e.target.value)} 
                      placeholder="موضوع الكتاب" 
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-semibold text-slate-800"
                      required
                    />
                  </div>

                  {/* Row 3: Year & Date */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* السنة * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">السنة *</label>
                      <select 
                        value={outYear} 
                        onChange={(e) => setOutYear(e.target.value)}
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:outline-none text-right text-slate-800 appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20className%3D%22feather%20feather-chevron-down%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C/polyline%3E%3C/svg%3E')] bg-[length:1.1rem_1.1rem] bg-[left_0.75rem_center] bg-no-repeat"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="2024">2024</option>
                        <option value="2023">2023</option>
                        <option value="2022">2022</option>
                      </select>
                    </div>

                    {/* التاريخ * */}
                    <div className="flex flex-col gap-1.5 text-right">
                      <label className="text-xs font-bold text-slate-700">التاريخ *</label>
                      <input 
                        type="date" 
                        value={outDate} 
                        onChange={(e) => setOutDate(e.target.value)} 
                        className="w-full text-xs sm:text-sm px-3.5 py-2 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 4: Attachment Selection (إرفاق ملف / إدخال رابط) */}
                  <div className="space-y-2 p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between pb-1.5">
                      <span className="text-xs font-extrabold text-slate-700">المرفق</span>
                      
                      {/* Tabs selector exactly like in design */}
                      <div className="flex items-center bg-gray-200/70 p-0.5 rounded-lg border border-gray-200">
                        <button 
                          type="button"
                          onClick={() => setOutAttachmentType('link')}
                          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                            outAttachmentType === 'link' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <Link className="w-3.5 h-3.5 inline pl-1" />
                          <span>إدخال رابط</span>
                        </button>
                        <button 
                          type="button"
                          onClick={() => setOutAttachmentType('upload')}
                          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                            outAttachmentType === 'upload' ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-slate-800'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5 inline pl-1" />
                          <span>رفع ملف</span>
                        </button>
                      </div>
                    </div>

                    {/* Toggleable input container */}
                    {outAttachmentType === 'upload' ? (
                      <label className="border-2 border-dashed border-gray-300 hover:border-blue-505 rounded-xl p-6 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-white transition-all text-center">
                        <Upload className="w-6 h-6 text-slate-400 animate-pulse" />
                        <span className="text-xs font-bold text-blue-600">اضغط لاختيار الملف</span>
                        <span className="text-[10px] text-gray-400">PDF، صور، كشوفات</span>
                        <input 
                          type="file" 
                          accept="image/*,application/pdf"
                          onChange={(e) => handleFileChange(e, 'outgoing')} 
                          className="hidden" 
                        />
                      </label>
                    ) : (
                      <input 
                        type="url"
                        value={outAttachmentUrl}
                        onChange={(e) => setOutAttachmentUrl(e.target.value)}
                        placeholder="الصق رابط المرفق المباشر هنا..."
                        className="w-full text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-600 text-slate-800"
                      />
                    )}

                    {outAttachmentUrl && (
                      <div className="flex items-center justify-between text-2xs bg-white p-2 rounded border border-gray-150">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-slate-600 truncate font-mono max-w-sm">{outAttachmentUrl}</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setOutAttachmentUrl('')} 
                          className="text-red-650 hover:underline font-extrabold"
                        >
                          حذف المرفق
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Row 5: Notes */}
                  <div className="flex flex-col gap-1.5 text-right">
                    <label className="text-xs font-bold text-slate-700">ملاحظات</label>
                    <textarea 
                      rows={3} 
                      value={outDescription} 
                      onChange={(e) => setOutDescription(e.target.value)} 
                      placeholder="ملاحظات إضافية..." 
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right text-slate-800"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-2 shrink-0">
                    <button 
                      type="submit" 
                      className="w-full py-3 bg-[#0B192C] hover:bg-[#153448] text-white font-extrabold text-sm rounded-xl transition-all shadow-md cursor-pointer border border-[#153448]/30"
                    >
                      حفظ
                    </button>
                  </div>

                </form>
              )}
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* Advanced Filter controls & Search */}
      <div className="space-y-4">
        <div className="bg-slate-900/60 rounded-2xl p-4 sm:p-5 border border-slate-800/80 shadow-md flex flex-col sm:flex-row gap-4 items-center justify-between">
          
          {/* Search */}
          <div className="relative w-full sm:max-w-xs xl:max-w-md">
            <input 
              id="doc-list-search-text"
              type="text" 
              placeholder="ابحث برقم الكتاب، موضوع الخطاب، الملاحظات، الجهة..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs sm:text-sm pl-4 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-right text-white focus:outline-none focus:border-blue-500 font-sans"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
          </div>

          {/* Filters & Advanced Toggle */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-400 font-bold shrink-0 hidden lg:block">تصفية السجل:</span>
            
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-3 py-2.5 bg-slate-950 border border-slate-800 text-slate-300 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="all">كل الحالات الإدارية</option>
              {activeSubTab === 'incoming' ? (
                <>
                  <option value="pending">غير المعالجة (معلق)</option>
                  <option value="in_progress">قيد المتابعة والتدقيق</option>
                  <option value="completed">منجزة مؤرشفة</option>
                </>
              ) : (
                <>
                  <option value="draft">تحت التحضير (مسودة)</option>
                  <option value="pending_approval">في انتظار المصادقة</option>
                  <option value="sent">صادرة ومرسلة فعلياً</option>
                </>
              )}
            </select>

            <button
              type="button"
              id="toggle-advanced-search-btn"
              onClick={() => setIsAdvancedSearchOpen(!isAdvancedSearchOpen)}
              className={`text-xs px-4 py-2.5 rounded-xl border transition-all flex items-center gap-1.5 font-bold cursor-pointer ${
                isAdvancedSearchOpen 
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md' 
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
              }`}
            >
              <Filter className="w-4 h-4 text-slate-400" />
              <span>بحث متقدم وفرز</span>
              <span className={`transition-transform duration-200 text-3xs ${isAdvancedSearchOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>
          </div>

        </div>

        {/* Collapsible Advanced Search panel */}
        {isAdvancedSearchOpen && (
          <div className="bg-[#050b1d]/90 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl select-none" dir="rtl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
              <h4 className="text-xs sm:text-sm font-black text-slate-200 flex items-center gap-1.5">
                <Filter className="w-4 h-4 text-blue-400" />
                <span>خيارات البحث والفرز المتقدمة</span>
              </h4>
              <button 
                type="button"
                onClick={() => {
                  setAdvancedYearFilter('all');
                  setAdvancedStartDate('');
                  setAdvancedEndDate('');
                  setAdvancedSortOrder('date_desc');
                }}
                className="text-3xs sm:text-2xs font-bold text-slate-400 hover:text-white bg-slate-900/50 hover:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-800 transition-colors cursor-pointer"
              >
                تحديث واستعادة الوضع الافتراضي
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* 1. Sorting order Selection */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <span>🔃 فرز وترتيب المستندات</span>
                </label>
                <select 
                  value={advancedSortOrder} 
                  onChange={(e) => setAdvancedSortOrder(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-slate-300 cursor-pointer"
                >
                  <option value="date_desc">التاريخ (الأحدث أولاً) ▽</option>
                  <option value="date_asc">التاريخ (الأقدم أولاً) △</option>
                  <option value="year_desc">حسب السنة (الأحدث أولاً) ▽</option>
                  <option value="year_asc">حسب السنة (الأقدم أولاً) △</option>
                </select>
              </div>

              {/* 2. Filter by Year */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <span>📅 تصفية حسب السنة</span>
                </label>
                <select 
                  value={advancedYearFilter} 
                  onChange={(e) => setAdvancedYearFilter(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-slate-300 cursor-pointer"
                >
                  <option value="all">كل السنوات</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2522">2522</option>
                  <option value="2022">2022</option>
                </select>
              </div>

              {/* 3. Date constraint: Since Date */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <span>📅 من تاريخ</span>
                </label>
                <input 
                  type="date" 
                  value={advancedStartDate} 
                  onChange={(e) => setAdvancedStartDate(e.target.value)} 
                  className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-slate-300 font-mono text-right"
                />
              </div>

              {/* 4. Date constraint: To Date */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                  <span>📅 إلى تاريخ</span>
                </label>
                <input 
                  type="date" 
                  value={advancedEndDate} 
                  onChange={(e) => setAdvancedEndDate(e.target.value)} 
                  className="w-full text-xs px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-blue-500 focus:outline-none text-slate-300 font-mono text-right"
                />
              </div>

            </div>

            {/* Micro helper showing count of matched items */}
            <div className="text-[10px] text-slate-400 bg-slate-950/30 p-2 rounded-xl border border-slate-850 text-left font-mono">
              عناصر البحث والفرز المنطبقة: <span className="font-extrabold text-blue-400">{activeSubTab === 'incoming' ? filteredIncoming.length : filteredOutgoing.length}</span> كتاب ومستند
            </div>

          </div>
        )}
      </div>

      {/* PDF Export Quick Bar */}
      <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 font-sans shadow-md" dir="rtl">
        {/* Right side: Summary Status of matched books */}
        <div className="flex items-center gap-3 w-full md:w-auto text-right">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-550/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-bold">بوابة تصدير التقارير الرسمية:</span>
            <span className="text-xs font-black text-slate-200">
              عدد الكتب المطابقة للتصفية: <span className="text-emerald-400 font-mono text-sm leading-none">{activeSubTab === 'incoming' ? filteredIncoming.length : filteredOutgoing.length}</span> كتاب
              {advancedYearFilter !== 'all' && ` (سنة ${advancedYearFilter})`}
            </span>
          </div>
        </div>

        {/* Left side: Export Actions (export current / select year) */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          
          {/* Action 1: Export Currently Filtered List to PDF */}
          <button
            type="button"
            onClick={() => handleExportToPDF(
              activeSubTab === 'incoming' ? filteredIncoming : filteredOutgoing,
              activeSubTab,
              advancedYearFilter !== 'all' ? advancedYearFilter : undefined
            )}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-500/5 hover:-translate-y-0.5"
            title="تصدير القائمة المعروضة حالياً حسب الفلترة إلى جدول PDF"
          >
            <FileDown className="w-4 h-4" />
            <span>تصدير كـ PDF 📑</span>
          </button>

          {/* Action 2: Export Currently Filtered List to Excel */}
          <button
            type="button"
            onClick={() => handleExportToExcel(
              activeSubTab === 'incoming' ? filteredIncoming : filteredOutgoing,
              activeSubTab,
              advancedYearFilter !== 'all' ? advancedYearFilter : undefined
            )}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-teal-500/5 hover:-translate-y-0.5"
            title="تصدير القائمة المعروضة حالياً حسب الفلترة إلى جدول إكسل Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير كـ Excel 📊</span>
          </button>

          {/* Action 3: Quick Year Selector for PDF */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
            <span className="text-[10px] text-slate-400 font-bold px-2 hidden sm:inline">أرشيف PDF:</span>
            <select
              id="pdf-quick-year-select"
              defaultValue=""
              className="text-xs bg-transparent border-none text-slate-300 focus:outline-none focus:ring-0 p-1 cursor-pointer font-bold font-sans"
              onChange={(e) => {
                const year = e.target.value;
                if (!year) return;
                const pool = activeSubTab === 'incoming' ? incomingDocs : outgoingDocs;
                const matches = pool.filter(d => (d.year || '2026') === year);
                handleExportToPDF(matches, activeSubTab, year);
                // reset select
                e.target.value = '';
              }}
            >
              <option value="" disabled>-- سنوي PDF --</option>
              <option value="2026">سنة 2026</option>
              <option value="2025">سنة 2025</option>
              <option value="2024">سنة 2024</option>
              <option value="2023">سنة 2023</option>
              <option value="2022">سنة 2022</option>
            </select>
          </div>

          {/* Action 4: Quick Year Selector for Excel */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
            <span className="text-[10px] text-slate-400 font-bold px-2 hidden sm:inline">أرشيف Excel:</span>
            <select
              id="excel-quick-year-select"
              defaultValue=""
              className="text-xs bg-transparent border-none text-slate-300 focus:outline-none focus:ring-0 p-1 cursor-pointer font-bold font-sans"
              onChange={(e) => {
                const year = e.target.value;
                if (!year) return;
                const pool = activeSubTab === 'incoming' ? incomingDocs : outgoingDocs;
                const matches = pool.filter(d => (d.year || '2026') === year);
                handleExportToExcel(matches, activeSubTab, year);
                // reset select
                e.target.value = '';
              }}
            >
              <option value="" disabled>-- سنوي Excel --</option>
              <option value="2026">سنة 2026</option>
              <option value="2025">سنة 2025</option>
              <option value="2024">سنة 2024</option>
              <option value="2023">سنة 2023</option>
              <option value="2022">سنة 2022</option>
            </select>
          </div>

        </div>
      </div>

      {/* Main Interactive Table List - Rows click triggers full view popup */}
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800/80 overflow-hidden shadow-2xl">
        {activeSubTab === 'incoming' ? (
          /* Incoming mail list */
          filteredIncoming.length === 0 ? (
            <div className="p-12 text-center text-slate-450 text-sm space-y-2">
              <Mail className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
              <p>لم يتم العثور على أي كتب واردة في هذا السجل مطابقة للبحث أو التصفية.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right" dir="rtl">
                <thead className="bg-slate-950/80 border-b border-slate-800/80 text-slate-300 font-extrabold text-xs">
                  <tr>
                    <th className="px-6 py-4">رقم الكتاب الرسمي</th>
                    <th className="px-6 py-4">الموضوع ومقررات المعاملة</th>
                    <th className="px-6 py-4">السنة</th>
                    <th className="px-6 py-4">الجهة المرسِلة</th>
                    <th className="px-6 py-4">تاريخ الورود</th>
                    <th className="px-6 py-4">المرفق</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs sm:text-xs">
                  {filteredIncoming.map((doc) => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-slate-800/25 transition-all cursor-pointer group"
                      onClick={() => setSelectedDoc({ type: 'incoming', doc })}
                    >
                      {/* Book No */}
                      <td className="px-6 py-4.5 font-bold font-mono text-emerald-400 group-hover:text-emerald-300">
                        {doc.bookNo}
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4.5 max-w-xs">
                        <div className="font-extrabold text-slate-200 line-clamp-1 leading-snug group-hover:text-white">
                          {doc.subject}
                        </div>
                        {doc.description ? (
                          <div className="text-[11px] text-slate-450 mt-1 line-clamp-1">{doc.description}</div>
                        ) : (
                          <div className="text-[11px] text-slate-500 mt-1 italic">لا توجد ملاحظات...</div>
                        )}
                      </td>

                      {/* Year */}
                      <td className="px-6 py-4.5 text-slate-400 font-mono font-bold">
                        {doc.year || "2026"}
                      </td>

                      {/* Sender */}
                      <td className="px-6 py-4.5 text-slate-300 font-medium line-clamp-1 max-w-[170px] pt-6.5">
                        {doc.sender}
                      </td>

                      {/* Received Date */}
                      <td className="px-6 py-4.5 font-mono text-slate-400">{doc.receivedDate}</td>

                      {/* Status */}
                      <td className="px-6 py-4.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2 justify-end md:justify-start">
                          {doc.filePath ? (
                            <a 
                              href={doc.filePath} 
                              download={`doc-${doc.bookNo}`}
                              referrerPolicy="no-referrer"
                              className="px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 font-sans bg-emerald-950/60 text-emerald-400 border border-emerald-900/40 hover:bg-emerald-900/30 transition-colors cursor-pointer"
                              title="انقر لتحميل مرفق المستند فوراً"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل المرفق</span>
                            </a>
                          ) : (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 font-sans ${
                              doc.status === 'completed' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40' :
                              doc.status === 'in_progress' ? 'bg-blue-950/60 text-blue-400 border border-blue-900/40' :
                              'bg-rose-950/60 text-rose-450 border border-rose-900/40'
                            }`}>
                              {doc.status === 'completed' && <CheckCircle className="w-3.5 h-3.5" />}
                              {doc.status === 'in_progress' && <Clock className="w-3 h-3" />}
                              {doc.status === 'pending' && <AlertCircle className="w-3 h-3" />}
                              <span>
                                {doc.status === 'completed' ? 'منجز' : doc.status === 'in_progress' ? 'قيد المتابعة' : 'معلق'}
                              </span>
                            </span>
                          )}

                          {!isVisitor && (
                            <button
                              type="button"
                              onClick={() => setDocToDelete({ id: doc.id, type: 'incoming', bookNo: doc.bookNo })}
                              className="p-1 px-1.5 rounded-lg text-rose-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                              title="حذف هذا الكتاب"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* Outgoing mail list */
          filteredOutgoing.length === 0 ? (
            <div className="p-12 text-center text-slate-450 text-sm space-y-2">
              <Send className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
              <p>لم يتم العثور على أي كتب صادرة في هذا السجل مطابقة للبحث أو التثبيت.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right" dir="rtl">
                <thead className="bg-slate-950/80 border-b border-slate-800/80 text-slate-300 font-extrabold text-xs">
                  <tr>
                    <th className="px-6 py-4">رقم كتاب الصادر</th>
                    <th className="px-6 py-4">الموضوع ومقررات الصدور</th>
                    <th className="px-6 py-4">السنة</th>
                    <th className="px-6 py-4">الجهة الموجه إليها (المستلم)</th>
                    <th className="px-6 py-4">تاريخ الصدور</th>
                    <th className="px-6 py-4">المرفق</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs sm:text-xs">
                  {filteredOutgoing.map((doc) => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-slate-800/25 transition-all cursor-pointer group"
                      onClick={() => setSelectedDoc({ type: 'outgoing', doc })}
                    >
                      {/* Outgoing Book No */}
                      <td className="px-6 py-4.5 font-bold font-mono text-cyan-400 group-hover:text-cyan-300">
                        {doc.bookNo}
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4.5 max-w-xs">
                        <div className="font-extrabold text-slate-200 line-clamp-1 leading-snug group-hover:text-white">
                          {doc.subject}
                        </div>
                        {doc.description ? (
                          <div className="text-[11px] text-slate-450 mt-1 line-clamp-1">{doc.description}</div>
                        ) : (
                          <div className="text-[11px] text-slate-500 mt-1 italic">لا توجد تفاصيل إضافية...</div>
                        )}
                      </td>

                      {/* Year */}
                      <td className="px-6 py-4.5 text-slate-400 font-mono font-bold">
                        {doc.year || "2026"}
                      </td>

                      {/* Recipient */}
                      <td className="px-6 py-4.5 text-slate-300 font-bold line-clamp-1 max-w-[170px] pt-6.5">
                        {doc.recipient}
                      </td>

                      {/* Sent Date */}
                      <td className="px-6 py-4.5 font-mono text-slate-400">{doc.sentDate}</td>

                      {/* Status */}
                      <td className="px-6 py-4.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2 justify-end md:justify-start">
                          {doc.filePath ? (
                            <a 
                              href={doc.filePath} 
                              download={`doc-${doc.bookNo}`}
                              referrerPolicy="no-referrer"
                              className="px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 font-sans bg-emerald-950/60 text-emerald-400 border border-emerald-900/40 hover:bg-emerald-900/30 transition-colors cursor-pointer"
                              title="انقر لتحميل مرفق المستند فوراً"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>تحميل المرفق</span>
                            </a>
                          ) : (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 font-sans ${
                              doc.status === 'sent' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40' :
                              doc.status === 'pending_approval' ? 'bg-amber-955 text-amber-400 border border-amber-900/40' :
                              'bg-slate-955 text-slate-400 border border-slate-800'
                            }`}>
                              {doc.status === 'sent' && <CheckCircle className="w-3.5 h-3.5" />}
                              {doc.status === 'pending_approval' && <Clock className="w-3 h-3" />}
                              {doc.status === 'draft' && <AlertCircle className="w-3 h-3 animate-pulse" />}
                              <span>
                                {doc.status === 'sent' ? 'تم الصدور' : doc.status === 'pending_approval' ? 'بانتظار مصادقة اللجنة' : 'مسودة تدوين'}
                              </span>
                            </span>
                          )}

                          {!isVisitor && (
                            <button
                              type="button"
                              onClick={() => setDocToDelete({ id: doc.id, type: 'outgoing', bookNo: doc.bookNo })}
                              className="p-1 px-1.5 rounded-lg text-rose-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                              title="حذف هذا الكتاب"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* DETAILED DIALOG MODAL: وعند الضغط على اي كتاب تظهر تفاصيله كاملة */}
      {selectedDoc && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in" dir="rtl">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl w-full max-w-2xl shadow-3xl overflow-hidden text-right font-sans flex flex-col max-h-[92vh]">
            
            {/* Header branding */}
            <div className="bg-gradient-to-l from-slate-900 to-slate-950 px-6 py-5 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className={`p-2 rounded-xl border ${
                  selectedDoc.type === 'incoming' ? 'bg-emerald-950/50 border-emerald-900/40 text-emerald-400' : 'bg-cyan-950/50 border-cyan-900/40 text-cyan-400'
                }`}>
                  <FileText className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-white">تفاصيل الكتاب الإداري والوثيقة الرسمية</h3>
                  <span className="text-[10px] text-slate-400">سجل ديوان القسم الإلكتروني بالرقم المرجعي</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedDoc(null)} 
                className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                aria-label="إغلاق التقرير"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document stats content elements */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-100">
              
              {/* Grid 1: Basic tags & identifiers */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">رقم الكتاب الرسمي</span>
                  <span className="text-sm font-black text-emerald-450 font-mono mt-0.5 block">{selectedDoc.doc.bookNo}</span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">السنة الأكاديمية</span>
                  <span className="text-sm font-black text-slate-300 font-mono mt-0.5 block">{selectedDoc.doc.year || "2026"}</span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">نوع المعاملة</span>
                  <span className="text-sm font-black text-slate-300 mt-0.5 block">
                    {selectedDoc.type === 'incoming' ? 'وارد للقسم' : 'صادر عن القسم'}
                  </span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-bold">تاريخ التوثيق</span>
                  <span className="text-sm font-black text-slate-300 font-mono mt-0.5 block">
                    {selectedDoc.type === 'incoming' 
                      ? (selectedDoc.doc as IncomingDocument).receivedDate 
                      : (selectedDoc.doc as OutgoingDocument).sentDate}
                  </span>
                </div>

              </div>

              {/* Grid 2: Subject & Direction details */}
              <div className="space-y-3 bg-slate-900 p-4.5 rounded-2xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 font-black block uppercase tracking-wider">
                    {selectedDoc.type === 'incoming' ? 'الجهة المرسِلة المعنية:' : 'الجهة المعنون إليها الصادر:'}
                  </span>
                  <p className="text-sm font-black text-slate-200 mt-1">
                    {selectedDoc.type === 'incoming' 
                      ? (selectedDoc.doc as IncomingDocument).sender 
                      : (selectedDoc.doc as OutgoingDocument).recipient}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-slate-400 font-black block">موضوع الكتاب والخطاب:</span>
                  <p className="text-sm font-extrabold text-blue-400 mt-1 leading-relaxed">
                    {selectedDoc.doc.subject}
                  </p>
                </div>
              </div>

              {/* Grid 3: Status & Priority indicators */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Status Indicator */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] text-slate-400 block font-bold">الحالة الإجرائية والتنظيمية:</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-black ${
                      selectedDoc.doc.status === 'completed' || selectedDoc.doc.status === 'sent'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' 
                        : 'bg-amber-955 text-amber-400 border border-amber-900/40'
                    }`}>
                      {selectedDoc.type === 'incoming' ? (
                        selectedDoc.doc.status === 'completed' ? 'منجز ومؤرشف كاملاً' :
                        selectedDoc.doc.status === 'in_progress' ? 'قيد المتابعة من اللجنة' : 'قيد تدوين الوثيقة'
                      ) : (
                        selectedDoc.doc.status === 'sent' ? 'تم الإرسال والمصادقة للطرف الآخر' :
                        selectedDoc.doc.status === 'pending_approval' ? 'قيد مصادقة رئيس اللجنة العلمي' : 'مسودة إعداد'
                      )}
                    </span>
                  </div>
                </div>

                {/* Priority or assignee indicator */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 flex flex-col justify-center">
                  <span className="text-[10px] text-slate-400 block font-bold pb-1.5">الجهة المخولة بالنشر:</span>
                  <span className="text-xs font-semibold text-slate-300">ديوان تكنولوجيا المعلومات والرقمنة</span>
                </div>

              </div>

              {/* Notes / Description */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-bold block">تفاصيل وتوجيهات الكتاب الرسمية المكتوبة:</span>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans min-h-[50px]">
                  {selectedDoc.doc.description || "لا تتوفر أي توجيهات أو ملاحظات نصية مضافة مع هذا القيد."}
                </div>
              </div>

              {/* Custom attachments render preview image or download click */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold block">المرفق الفني المصور والوثائق الساندة:</span>
                  {selectedDoc.doc.filePath && (
                    <a 
                      href={selectedDoc.doc.filePath} 
                      download={`doc-${selectedDoc.doc.bookNo}`}
                      className="text-cyan-400 hover:text-cyan-300 hover:underline text-[10px] font-black flex items-center gap-1"
                      referrerPolicy="no-referrer"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>تنزيل المرفق المأرشف</span>
                    </a>
                  )}
                </div>

                {selectedDoc.doc.filePath ? (
                  <div className="bg-slate-900 p-3.5 rounded-2xl border border-slate-800 flex justify-center items-center">
                    {selectedDoc.doc.filePath.startsWith('data:image/') || selectedDoc.doc.filePath.startsWith('http') ? (
                      <div className="text-center space-y-2 w-full">
                        <img 
                          src={selectedDoc.doc.filePath} 
                          alt="Attachment File Preview" 
                          referrerPolicy="no-referrer"
                          className="max-h-[300px] w-auto max-w-full rounded-lg border border-slate-800 object-contain mx-auto shadow-md"
                        />
                        <span className="text-[10px] text-slate-400 block font-mono bg-slate-950 p-1.5 rounded truncate max-w-md mx-auto">{selectedDoc.doc.filePath}</span>
                      </div>
                    ) : (
                      <div className="text-center py-4 space-y-1">
                        <Paperclip className="w-8 h-8 text-cyan-400 mx-auto animate-bounce" />
                        <span className="text-xs text-slate-300 font-extrabold block">يتوفر مرفق برقم تدوين خاص</span>
                        <a 
                          href={selectedDoc.doc.filePath} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-xs text-blue-400 hover:underline block"
                        >
                          انقر لعرض الرابط الخارجي المرفق بالوثيقة
                        </a>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-900/40 p-6 rounded-xl border border-dashed border-slate-800 text-center text-slate-500 text-xs">
                    لم يقم منسق السجل بإرفاق ملف صورة أو وثيقة مع هذا الكتاب حالياً.
                  </div>
                )}
              </div>

            </div>

            {/* Footer buttons with Print & Close custom features */}
            <div className="bg-slate-900/90 px-6 py-4.5 border-t border-slate-800 flex flex-wrap items-center justify-between shrink-0 gap-3">
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => handleExportToPDF([selectedDoc.doc], selectedDoc.type, selectedDoc.doc.year)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:-translate-y-0.5"
                >
                  <FileDown className="w-4 h-4 text-emerald-150" />
                  <span>تصدير كـ PDF 📑</span>
                </button>
                <button 
                  type="button"
                  onClick={() => window.print()}
                  className="bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-850 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-slate-400" />
                  <span>طباعة البيانات</span>
                </button>
                <button 
                  type="button"
                  onClick={() => alert('تم توليد وتعميم رابط المشاركة المشفر لهذه الوثيقة مع الملاك العلمي بالقسم.')}
                  className="bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-850 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-slate-400" />
                  <span>توليد رابط مشاركة</span>
                </button>

                {!isVisitor && (
                  <>
                    <button 
                      type="button"
                      onClick={() => {
                        const doc = selectedDoc.doc;
                        const type = selectedDoc.type;
                        setSelectedDoc(null);
                        handleStartEdit(type, doc);
                      }}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:-translate-y-0.5"
                      title="تعديل هذا الكتاب"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>تعديل الكتاب ✏️</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        setDocToDelete({ id: selectedDoc.doc.id, type: selectedDoc.type, bookNo: selectedDoc.doc.bookNo });
                        setSelectedDoc(null);
                      }}
                      className="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:-translate-y-0.5"
                      title="حذف هذا الكتاب الإداري نهائياً"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف الكتاب 🗑️</span>
                    </button>
                  </>
                )}
              </div>

              <button 
                type="button"
                onClick={() => setSelectedDoc(null)} 
                className="bg-blue-600 hover:bg-blue-500 text-white font-black px-6 py-2 rounded-xl text-xs transition-all shadow-md cursor-pointer"
              >
                إغلاق التقرير
              </button>
            </div>

          </div>
        </div>,
        document.body
      )}

      {/* DETAILED EDIT MODAL: تعديل الكتب الصادرة والواردة */}
      {editingDoc && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in" dir="rtl">
          <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl w-full max-w-2xl shadow-3xl overflow-hidden text-right font-sans flex flex-col max-h-[92vh]">
            
            {/* Header branding */}
            <div className="bg-slate-50 px-6 py-5 border-b border-gray-150 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-5 bg-blue-600 rounded-xs" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                    تعديل {editingDoc.type === 'incoming' ? 'الكتاب الوارد' : 'الكتاب الصادر'}
                  </h3>
                  <span className="text-[10px] text-slate-500 block font-normal">قم بتحديث حقول ومرفقات الوثيقة المختارة</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setEditingDoc(null)} 
                className="w-8 h-8 rounded-full hover:bg-gray-250 text-slate-400 hover:text-slate-800 transition-colors flex items-center justify-center cursor-pointer"
                aria-label="إلغاء التعديل"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleEditSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* رقم الكتاب */}
                <div className="flex flex-col gap-1.5 text-right">
                  <label className="text-xs font-bold text-slate-700">رقم الكتاب الرسمي *</label>
                  <input 
                    type="text" 
                    value={editBookNo} 
                    onChange={(e) => setEditBookNo(e.target.value)} 
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800 font-bold"
                    required
                  />
                </div>

                {/* الجهة */}
                <div className="flex flex-col gap-1.5 text-right">
                  <label className="text-xs font-bold text-slate-700">
                    {editingDoc.type === 'incoming' ? 'الجهة المرسِلة *' : 'الجهة المرسَل إليها *'}
                  </label>
                  <input 
                    type="text" 
                    value={editSenderOrRecipient} 
                    onChange={(e) => setEditSenderOrRecipient(e.target.value)} 
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* الموضوع */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-700">موضوع الكتاب *</label>
                <input 
                  type="text" 
                  value={editSubject} 
                  onChange={(e) => setEditSubject(e.target.value)} 
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-semibold text-slate-800 font-sans"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* السنة */}
                <div className="flex flex-col gap-1.5 text-right">
                  <label className="text-xs font-bold text-slate-700">السنة Academic Year *</label>
                  <select 
                    value={editYear} 
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:outline-none text-right text-slate-800 font-sans"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                  </select>
                </div>

                {/* التاريخ */}
                <div className="flex flex-col gap-1.5 text-right">
                  <label className="text-xs font-bold text-slate-700">التاريخ *</label>
                  <input 
                    type="date" 
                    value={editDate} 
                    onChange={(e) => setEditDate(e.target.value)} 
                    className="w-full text-xs sm:text-sm px-3.5 py-2 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-mono text-slate-800"
                    required
                  />
                </div>
              </div>

              {/* Status Selector in Modal */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-700">حالة التقدم الحالية *</label>
                <select 
                  value={editStatus} 
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white text-slate-800 font-sans"
                >
                  {editingDoc.type === 'incoming' ? (
                    <>
                      <option value="pending">معلق</option>
                      <option value="in_progress">قيد النظرة والمتابعة</option>
                      <option value="completed">منجز ومؤرشف كلياً</option>
                    </>
                  ) : (
                    <>
                      <option value="draft">مسودة إعداد وتحرير</option>
                      <option value="pending_approval">في انتظار تصديق رئيس اللجنة العلمي</option>
                      <option value="sent">تم التوقيع والإرسال رسمياً</option>
                    </>
                  )}
                </select>
              </div>

              {/* Unit Selector in Modal */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-700">الوحدة الإدارية للوثيقة *</label>
                <select 
                  value={editUnit} 
                  onChange={(e) => setEditUnit(e.target.value as any)}
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white text-slate-800 font-sans"
                >
                  <option value="it">شعبة تكنولوجيا المعلومات (IT)</option>
                  <option value="structure">وحدة الهيكل التنظيمي</option>
                  <option value="study_in_iraq">وحدة ادرس في العراق</option>
                </select>
              </div>

              {/* Attachment management */}
              <div className="space-y-2 p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between pb-1.5">
                  <span className="text-xs font-extrabold text-slate-700">المرفق المصور</span>
                  <div className="flex items-center bg-gray-200 p-0.5 rounded-lg border border-gray-200">
                    <button 
                      type="button"
                      onClick={() => setEditAttachmentType('link')}
                      className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                        editAttachmentType === 'link' ? 'bg-[#0B192C] text-white font-black' : 'text-slate-600 font-bold'
                      }`}
                    >
                      إدخال رابط المرفق
                    </button>
                    <button 
                      type="button"
                      onClick={() => setEditAttachmentType('upload')}
                      className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                        editAttachmentType === 'upload' ? 'bg-[#0B192C] text-white font-black' : 'text-slate-600 font-bold'
                      }`}
                    >
                      تحميل ملف صورة
                    </button>
                  </div>
                </div>

                {editAttachmentType === 'upload' ? (
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all">
                      <div className="flex flex-col items-center justify-center pt-2 pb-2">
                        <Upload className="w-6 h-6 text-gray-400 mb-1" />
                        <p className="text-xs text-slate-600"><span className="font-extrabold">انقر لتحميل ملف المرفق</span> أو اسحبه هنا</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleEditFileChange}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <input 
                      type="url" 
                      value={editAttachmentUrl} 
                      onChange={(e) => setEditAttachmentUrl(e.target.value)} 
                      placeholder="رابط خارجي للوثيقة المأرشفة..." 
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-left font-mono text-slate-850"
                    />
                  </div>
                )}

                {editAttachmentUrl && (
                  <div className="flex items-center justify-between text-2xs bg-white p-2 rounded border border-gray-150">
                    <span className="text-slate-600 truncate font-mono max-w-sm">{editAttachmentUrl}</span>
                    <button 
                      type="button" 
                      onClick={() => setEditAttachmentUrl('')} 
                      className="text-red-500 hover:underline font-extrabold"
                    >
                      حذف المرفق الحالي
                    </button>
                  </div>
                )}
              </div>

              {/* الملاحظات */}
              <div className="flex flex-col gap-1.5 text-right">
                <label className="text-xs font-bold text-slate-700">تفاصيل وتوصيات الكتاب</label>
                <textarea 
                  rows={3} 
                  value={editDescription} 
                  onChange={(e) => setEditDescription(e.target.value)} 
                  placeholder="ملاحظات إضافية..." 
                  className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl focus:bg-white focus:border-blue-600 focus:outline-none text-right font-sans text-slate-800"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-150 bg-slate-50 p-4 -mx-6 -mb-6 shrink-0">
                <button 
                  type="button" 
                  onClick={() => setEditingDoc(null)} 
                  className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-slate-700 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer font-sans"
                >
                  إلغاء الأمر
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-[#0B192C] hover:bg-[#153448] text-white font-extrabold text-xs rounded-xl transition-all shadow-md cursor-pointer font-sans"
                >
                  تأكيد وحفظ التعديلات
                </button>
              </div>

            </form>

          </div>
        </div>,
        document.body
      )}

      {/* Dynamic React-based confirmation overlay to avoid native blocks inside sandboxed options */}
      {docToDelete && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in animate-duration-150" dir="rtl">
          <div className="bg-white text-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 text-right border border-slate-100 animate-scale-in">
            <h3 className="font-extrabold text-base text-gray-900 leading-snug">
              تأكيد حذف المعاملة الرسمية
            </h3>
            <p className="text-xs text-slate-650 leading-relaxed font-sans">
              هل أنت متأكد تماماً من رغبتك في حذف وإزالة الكتاب الرسمي ذي الرقم <span className="font-bold text-slate-900 font-mono">[{docToDelete.bookNo}]</span> نهائياً من سجلات القسم الصادرة والواردة وقاعدة البيانات؟
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  if (docToDelete.type === 'incoming') {
                    onDeleteIncoming(docToDelete.id);
                  } else {
                    onDeleteOutgoing(docToDelete.id);
                  }
                  setDocToDelete(null);
                }}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer text-center"
              >
                تأكيد حذف القيد
              </button>
              <button
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer text-center"
              >
                تراجع وإلغاء
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
