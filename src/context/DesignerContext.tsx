import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  Palette, 
  Settings, 
  MousePointerClick, 
  Type, 
  Save, 
  X, 
  Check, 
  Plus, 
  Minus, 
  Trash2, 
  RefreshCw, 
  Code, 
  Image as ImageIcon,
  Sliders,
  Sparkles,
  Undo2,
  Redo2,
  Box,
  Eye,
  Minimize2,
  Maximize2,
  Move,
  Copy,
  Clipboard
} from 'lucide-react';
import { db, saveSiteSettings } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface DesignerContextType {
  isDesignerActive: boolean;
  setIsDesignerActive: (active: boolean) => void;
  selectedElement: HTMLElement | null;
  setSelectedElement: (el: HTMLElement | null) => void;
  isInspectorActive: boolean;
  setIsInspectorActive: (active: boolean) => void;
  isInlineTextEditActive: boolean;
  setIsInlineTextEditActive: (active: boolean) => void;
  styleOverrides: Record<string, Record<string, string>>;
  setStyleOverrides: React.Dispatch<React.SetStateAction<Record<string, Record<string, string>>>>;
  textOverrides: Record<string, string>;
  setTextOverrides: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  htmlOverrides: Record<string, string>;
  setHtmlOverrides: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  customCss: string;
  setCustomCss: (css: string) => void;
  saveDesignerChanges: () => Promise<void>;
  resetAllDesignerChanges: () => void;
  
  // New features
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  copiedStyle: Record<string, string> | null;
  handleCopyStyle: () => void;
  handlePasteStyle: () => void;
  isDraggableEnabled: boolean;
  setIsDraggableEnabled: (enabled: boolean) => void;
  handleInsertElement: (type: string, param?: string) => void;
  aiPrompt: string;
  setAiPrompt: (p: string) => void;
  isAiGenerating: boolean;
  handleAiGenerate: () => Promise<void>;
}

const DesignerContext = createContext<DesignerContextType | undefined>(undefined);

export const useDesigner = () => {
  const context = useContext(DesignerContext);
  if (!context) {
    throw new Error('useDesigner must be used within a DesignerProvider');
  }
  return context;
};

// Unique selector generator for any HTML element
function getUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  
  // Custom identifier classes we can look for
  const importantClasses = ['portal-header', 'sidebar-container', 'main-content-area', 'hero-badge'];
  for (const cls of importantClasses) {
    if (el.classList.contains(cls)) {
      return `.${cls}`;
    }
  }

  let path: string[] = [];
  let current: HTMLElement | null = el;
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let tag = current.nodeName.toLowerCase();
    
    // Ignore direct dynamic wrappers
    if (tag === 'body' || tag === 'html') {
      path.unshift(tag);
      break;
    }

    if (current.id) {
      path.unshift(`#${current.id}`);
      break;
    } else {
      let sibling = current;
      let nth = 1;
      while (sibling.previousElementSibling) {
        sibling = sibling.previousElementSibling as HTMLElement;
        if (sibling.nodeName.toLowerCase() === tag) {
          nth++;
        }
      }
      path.unshift(`${tag}:nth-of-type(${nth})`);
    }
    current = current.parentElement;
  }
  return path.join(' > ');
}

// Checks if a selector targets main page structural elements to prevent layout breakages
function isStructuralSelector(selector: string): boolean {
  const normalized = selector.toLowerCase().trim();
  if (
    normalized === 'body' || 
    normalized === 'html' || 
    normalized === '#root' || 
    normalized.includes('.main-content-area') || 
    normalized.includes('.sidebar-container') || 
    normalized.includes('.portal-header') ||
    normalized.includes('body > div') ||
    normalized.includes('aside') || 
    normalized.includes('main') || 
    normalized.includes('header') ||
    normalized.includes('footer')
  ) {
    return true;
  }

  // Check if the selector consists ONLY of div nodes or hierarchical divs, which represent layout levels
  const parts = normalized.split(/\s*>\s*|\s+/).filter(Boolean);
  if (parts.length > 0) {
    const isAllDivs = parts.every(part => part === 'div' || part.startsWith('div:'));
    if (isAllDivs) {
      return true;
    }
  }

  return false;
}

export const DesignerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDesignerActive, setIsDesignerActive] = useState(() => {
    return localStorage.getItem('huda_designer_active') === 'true';
  });
  
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(null);
  const [isInspectorActive, setIsInspectorActive] = useState(false);
  const [isInlineTextEditActive, setIsInlineTextEditActive] = useState(false);
  
  const [styleOverrides, setStyleOverrides] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const saved = localStorage.getItem('huda_designer_style_overrides');
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      let sanitized = { ...parsed };
      let changed = false;
      
      Object.entries(sanitized).forEach(([selector, styles]: [string, any]) => {
        if (isStructuralSelector(selector) && styles) {
          const cleanedStyles = { ...styles };
          let itemChanged = false;
          const dangerousProps = ['position', 'top', 'left', 'right', 'bottom', 'width', 'height'];
          dangerousProps.forEach(prop => {
            if (cleanedStyles[prop] !== undefined) {
              delete cleanedStyles[prop];
              itemChanged = true;
              changed = true;
            }
          });
          
          if (itemChanged) {
            if (Object.keys(cleanedStyles).length === 0) {
              delete sanitized[selector];
            } else {
              sanitized[selector] = cleanedStyles;
            }
          }
        }
      });
      
      if (changed) {
        localStorage.setItem('huda_designer_style_overrides', JSON.stringify(sanitized));
      }
      return sanitized;
    } catch {
      return {};
    }
  });

  const [textOverrides, setTextOverrides] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('huda_designer_text_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [htmlOverrides, setHtmlOverrides] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('huda_designer_html_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customCss, setCustomCssState] = useState(() => {
    return localStorage.getItem('huda_designer_custom_css') || '';
  });

  const [isSaving, setIsSaving] = useState(false);
  const [panelMinimized, setPanelMinimized] = useState(false);
  const [activePanelTab, setActivePanelTab] = useState<'inspector' | 'photoshop-free' | 'insert-library' | 'ai-designer' | 'quick-theme' | 'global-styles' | 'css-editor'>('inspector');

  // New states for copy-paste elements
  const [copiedStyle, setCopiedStyle] = useState<Record<string, string> | null>(null);
  
  // New states for Absolute Dragting
  const [isDraggableEnabled, setIsDraggableEnabled] = useState(false);

  // New states for AI design tool
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Design shapes mappings
  const shapesPresetMap = {
    rectangle: `<div class="p-6 bg-[#04091c] border-2 border-dashed border-blue-500 rounded-3xl shadow-xl hover:shadow-blue-500/20 transition-all duration-300 min-h-[140px] flex flex-col justify-between" style="min-width:200px">
      <h5 class="text-white font-extrabold text-sm flex items-center gap-1.5 border-b border-slate-900 pb-2"> مستطيل مصمم 💠</h5>
      <p class="text-[11px] text-slate-400 mt-2">انقر هنا لتعديل هذا النص في كليات الكلية أو ضبط اللون.</p>
    </div>`,
    circle: `<div class="w-36 h-36 bg-gradient-to-tr from-cyan-650 to-blue-600 rounded-full flex flex-col items-center justify-center p-4 border-2 border-cyan-400 text-center shadow-lg hover:scale-105 transition-all duration-300">
      <span class="text-white text-xs font-black">دائرة مصممة 🟢</span>
      <span class="text-[9px] text-cyan-205 mt-1">قابلة للتحكم المطلق</span>
    </div>`,
    badge: `<div class="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30 text-[10px] font-black animate-pulse shadow-sm">
      <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
      <span>✨ وسام التميز والتأهيل الجامعي</span>
    </div>`,
    card: `<div class="p-5 bg-[#0e172e]/90 border border-slate-800 rounded-3xl text-right hover:border-blue-900 transition-all shadow-xl max-w-sm">
      <div class="flex items-center justify-between mb-3">
        <span class="text-[9px] font-bold text-blue-400 px-2 py-0.5 rounded-full bg-blue-950/40">بوابة الطالب</span>
        <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
      </div>
      <h4 class="text-white font-black text-xs mb-1.5">🏷️ عنوان البطاقة المدرجة</h4>
      <p class="text-slate-400 text-[10px] leading-relaxed">أدخل معلوماتك الأكاديمية أو الجداول أو صممها بالكامل بحرية تامة.</p>
    </div>`
  };

  // State History logs for UNDO / REDO
  const [history, setHistory] = useState<{
    styleOverrides: Record<string, Record<string, string>>;
    textOverrides: Record<string, string>;
    htmlOverrides: Record<string, string>;
    customCss: string;
  }[]>([]);
  const [historyPointer, setHistoryPointer] = useState(-1);

  // Apply custom states safely with manual pointer assignment
  const pushState = (
    styles = styleOverrides,
    texts = textOverrides,
    htmls = htmlOverrides,
    css = customCss
  ) => {
    const freshStyles = JSON.parse(JSON.stringify(styles));
    const freshTexts = { ...texts };
    const freshHtmls = { ...htmls };
    const choppedHistory = history.slice(0, historyPointer + 1);

    const newState = {
      styleOverrides: freshStyles,
      textOverrides: freshTexts,
      htmlOverrides: freshHtmls,
      customCss: css
    };

    setHistory([...choppedHistory, newState]);
    setHistoryPointer(choppedHistory.length);
  };

  const undo = () => {
    if (historyPointer > 0) {
      const nextPtr = historyPointer - 1;
      const state = history[nextPtr];

      setStyleOverrides(state.styleOverrides);
      setTextOverrides(state.textOverrides);
      setHtmlOverrides(state.htmlOverrides);
      setCustomCssState(state.customCss);
      setHistoryPointer(nextPtr);

      localStorage.setItem('huda_designer_style_overrides', JSON.stringify(state.styleOverrides));
      localStorage.setItem('huda_designer_text_overrides', JSON.stringify(state.textOverrides));
      localStorage.setItem('huda_designer_html_overrides', JSON.stringify(state.htmlOverrides));
      localStorage.setItem('huda_designer_custom_css', state.customCss);
    }
  };

  const redo = () => {
    if (historyPointer < history.length - 1) {
      const nextPtr = historyPointer + 1;
      const state = history[nextPtr];

      setStyleOverrides(state.styleOverrides);
      setTextOverrides(state.textOverrides);
      setHtmlOverrides(state.htmlOverrides);
      setCustomCssState(state.customCss);
      setHistoryPointer(nextPtr);

      localStorage.setItem('huda_designer_style_overrides', JSON.stringify(state.styleOverrides));
      localStorage.setItem('huda_designer_text_overrides', JSON.stringify(state.textOverrides));
      localStorage.setItem('huda_designer_html_overrides', JSON.stringify(state.htmlOverrides));
      localStorage.setItem('huda_designer_custom_css', state.customCss);
    }
  };

  // Emergency immediate recovery URL listener
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset_designer') === 'true') {
      const runEmergencyReset = async () => {
        try {
          await saveSiteSettings({
            designerStyleOverrides: {},
            designerTextOverrides: {},
            designerHtmlOverrides: {},
            designerCustomCss: ''
          } as any);
          
          localStorage.removeItem('huda_designer_style_overrides');
          localStorage.removeItem('huda_designer_text_overrides');
          localStorage.removeItem('huda_designer_html_overrides');
          localStorage.removeItem('huda_designer_custom_css');
          
          alert('🚨 تم بنجاح تصفير كافة تعديلات المصمم وتطهير قواعد البيانات السحابية! ستتم إعادة تحميل الصفحة الآن بالهوية الرسمية السليمة.');
          window.location.href = window.location.pathname;
        } catch (e) {
          console.error("Emergency reset failed:", e);
        }
      };
      runEmergencyReset();
    }
  }, []);

  // Sync snapshot inputs and initialize history Stack
  useEffect(() => {
    const docRef = doc(db, 'settings', 'current');
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        let loadedStyles = {};
        let loadedTexts = {};
        let loadedHtmls = {};
        let loadedCss = '';

        if (data.designerStyleOverrides) {
          loadedStyles = data.designerStyleOverrides;
          
          // Self-healing check for structural selectors with layout shifting styles
          let sanitizedStyles = JSON.parse(JSON.stringify(data.designerStyleOverrides));
          let changed = false;
          
          Object.entries(sanitizedStyles).forEach(([selector, styles]: [string, any]) => {
            if (isStructuralSelector(selector) && styles) {
              const cleanedStyles = { ...styles };
              let itemChanged = false;
              
              // Remove destructive visual-layout parameters
              const dangerousProps = ['position', 'top', 'left', 'right', 'bottom', 'width', 'height'];
              dangerousProps.forEach(prop => {
                if (cleanedStyles[prop] !== undefined) {
                  delete cleanedStyles[prop];
                  itemChanged = true;
                  changed = true;
                }
              });
              
              if (itemChanged) {
                if (Object.keys(cleanedStyles).length === 0) {
                  delete sanitizedStyles[selector];
                } else {
                  sanitizedStyles[selector] = cleanedStyles;
                }
              }
            }
          });
          
          if (changed) {
            console.log("Auto-repairing corrupted structural style overrides from Firestore:", sanitizedStyles);
            saveSiteSettings({
              designerStyleOverrides: sanitizedStyles
            } as any).catch(err => console.error("Error auto-healing Firestore style overrides:", err));
            loadedStyles = sanitizedStyles;
          }

          setStyleOverrides(loadedStyles);
          localStorage.setItem('huda_designer_style_overrides', JSON.stringify(loadedStyles));
        }
        if (data.designerTextOverrides) {
          loadedTexts = data.designerTextOverrides;
          setTextOverrides(data.designerTextOverrides);
          localStorage.setItem('huda_designer_text_overrides', JSON.stringify(data.designerTextOverrides));
        }
        if (data.designerHtmlOverrides) {
          loadedHtmls = data.designerHtmlOverrides;
          setHtmlOverrides(data.designerHtmlOverrides);
          localStorage.setItem('huda_designer_html_overrides', JSON.stringify(data.designerHtmlOverrides));
        }
        if (data.designerCustomCss !== undefined) {
          loadedCss = data.designerCustomCss || '';
          setCustomCssState(data.designerCustomCss || '');
          localStorage.setItem('huda_designer_custom_css', data.designerCustomCss || '');
        }

        // Initialize history stack on first dynamic load
        if (history.length === 0) {
          setHistory([{
            styleOverrides: loadedStyles,
            textOverrides: loadedTexts,
            htmlOverrides: loadedHtmls,
            customCss: loadedCss
          }]);
          setHistoryPointer(0);
        }
      }
    });

    return () => unsubscribe();
  }, [history.length]);

  // Handle CSS Overrides and dynamic tag injector
  useEffect(() => {
    let styleTag = document.getElementById('designer-live-styles') as HTMLStyleElement;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'designer-live-styles';
      document.head.appendChild(styleTag);
    }

    let cssText = '';

    // Style override calculations
    Object.entries(styleOverrides).forEach(([selector, styles]) => {
      cssText += `${selector} {\n`;
      Object.entries(styles).forEach(([prop, val]) => {
        const kebabProp = prop.replace(/([A-Z])/g, "-$1").toLowerCase();
        cssText += `  ${kebabProp}: ${val} !important;\n`;
      });
      cssText += `}\n`;
    });

    // Append user custom CSS
    cssText += `\n/* Local Custom Designer CSS overrides */\n${customCss}`;
    styleTag.innerHTML = cssText;
  }, [styleOverrides, customCss]);

  // Periodic apply of Text changes
  useEffect(() => {
    const applyTexts = () => {
      Object.entries(textOverrides).forEach(([selector, val]) => {
        const text = val as string;
        try {
          const els = document.querySelectorAll(selector);
          els.forEach(el => {
            const htmlEl = el as HTMLElement;
            if (!htmlEl.closest('.designer-panel-container') && htmlEl.innerText !== text) {
              htmlEl.innerText = text;
            }
          });
        } catch {}
      });
    };

    applyTexts();
    const textChecker = setInterval(applyTexts, 1200);
    return () => clearInterval(textChecker);
  }, [textOverrides]);

  // Periodic apply of HTML injected elements
  useEffect(() => {
    const applyHtmls = () => {
      Object.entries(htmlOverrides).forEach(([selector, val]) => {
        const originalHtml = val as string;
        try {
          const els = document.querySelectorAll(selector);
          els.forEach(el => {
            const htmlEl = el as HTMLElement;
            if (!htmlEl.closest('.designer-panel-container') && htmlEl.innerHTML !== originalHtml) {
              htmlEl.innerHTML = originalHtml;
            }
          });
        } catch {}
      });
    };

    applyHtmls();
    const htmlChecker = setInterval(applyHtmls, 1500);
    return () => clearInterval(htmlChecker);
  }, [htmlOverrides]);

  // Handle active drag mouse interactions with selected element
  useEffect(() => {
    if (!isDraggableEnabled || !selectedElement || !isDesignerActive) return;

    let isMouseActive = false;
    let clickX = 0;
    let clickY = 0;
    let origTop = 0;
    let origLeft = 0;
    const selector = getUniqueSelector(selectedElement);

    const onMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('.designer-panel-container')) return;
      if (!selectedElement.contains(e.target as HTMLElement)) return;

      e.preventDefault();
      isMouseActive = true;
      clickX = e.clientX;
      clickY = e.clientY;

      const elementStyles = styleOverrides[selector] || {};
      origTop = parseFloat(elementStyles['top']) || selectedElement.offsetTop || 0;
      origLeft = parseFloat(elementStyles['left']) || selectedElement.offsetLeft || 0;

      pushState(); // Store checkpoint
      setStyleOverrides(prev => {
        const updated = {
          ...prev,
          [selector]: {
            ...(prev[selector] || {}),
            'position': 'absolute'
          }
        };
        localStorage.setItem('huda_designer_style_overrides', JSON.stringify(updated));
        return updated;
      });
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isMouseActive) return;
      const moveDeltaX = e.clientX - clickX;
      const moveDeltaY = e.clientY - clickY;

      const relativeTop = origTop + moveDeltaY;
      const relativeLeft = origLeft + moveDeltaX;

      setStyleOverrides(prev => {
        const updated = {
          ...prev,
          [selector]: {
            ...(prev[selector] || {}),
            'position': 'absolute',
            'top': `${relativeTop}px`,
            'left': `${relativeLeft}px`
          }
        };
        localStorage.setItem('huda_designer_style_overrides', JSON.stringify(updated));
        return updated;
      });
    };

    const onMouseUp = () => {
      isMouseActive = false;
    };

    selectedElement.style.cursor = 'move';
    selectedElement.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);

    return () => {
      if (selectedElement) {
        selectedElement.style.cursor = '';
        selectedElement.removeEventListener('mousedown', onMouseDown);
      }
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [isDraggableEnabled, selectedElement, isDesignerActive, styleOverrides]);

  // Handle direct text alterations natively inside HTML
  useEffect(() => {
    if (isInlineTextEditActive && isDesignerActive) {
      document.body.setAttribute('contenteditable', 'true');
      const handleBodyInput = (e: Event) => {
        const target = e.target as HTMLElement;
        if (target && !target.closest('.designer-panel-container')) {
          const sel = getUniqueSelector(target);
          const val = target.innerText;
          
          setTextOverrides(prev => {
            const updated = { ...prev, [sel]: val };
            localStorage.setItem('huda_designer_text_overrides', JSON.stringify(updated));
            return updated;
          });
        }
      };

      document.body.addEventListener('input', handleBodyInput);
      return () => {
        document.body.removeAttribute('contenteditable');
        document.body.removeEventListener('input', handleBodyInput);
      };
    } else {
      document.body.removeAttribute('contenteditable');
    }
  }, [isInlineTextEditActive, isDesignerActive]);

  // Manage designer inspector activation
  useEffect(() => {
    localStorage.setItem('huda_designer_active', String(isDesignerActive));
    if (!isDesignerActive) {
      setIsInspectorActive(false);
      setIsInlineTextEditActive(false);
      setSelectedElement(null);
    }
  }, [isDesignerActive]);

  // Focus highlighters for elements hover
  useEffect(() => {
    if (!isInspectorActive || !isDesignerActive) return;

    let targetEl: HTMLElement | null = null;
    const hoverBorderId = 'designer-hover-overlay';
    
    let box = document.getElementById(hoverBorderId);
    if (!box) {
      box = document.createElement('div');
      box.id = hoverBorderId;
      box.style.position = 'fixed';
      box.style.border = '2px dashed #06b6d4';
      box.style.backgroundColor = 'rgba(6, 182, 212, 0.08)';
      box.style.pointerEvents = 'none';
      box.style.zIndex = '999999';
      box.style.transition = 'all 0.08s ease-out';
      document.body.appendChild(box);
    }

    const mouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target || target.closest('.designer-panel-container') || target.id === hoverBorderId) return;

      targetEl = target;
      const rect = target.getBoundingClientRect();
      if (box) {
        box.style.display = 'block';
        box.style.left = rect.left + 'px';
        box.style.top = rect.top + 'px';
        box.style.width = rect.width + 'px';
        box.style.height = rect.height + 'px';
      }
    };

    const mouseOut = () => {
      if (box) box.style.display = 'none';
    };

    const mouseClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target || target.closest('.designer-panel-container') || target.id === hoverBorderId) return;
      
      e.preventDefault();
      e.stopPropagation();

      setSelectedElement(target);
      setIsInspectorActive(false);
      if (box) box.style.display = 'none';
    };

    document.body.addEventListener('mouseover', mouseOver);
    document.body.addEventListener('mouseout', mouseOut);
    document.body.addEventListener('click', mouseClick, true);

    return () => {
      document.body.removeEventListener('mouseover', mouseOver);
      document.body.removeEventListener('mouseout', mouseOut);
      document.body.removeEventListener('click', mouseClick, true);
      const bx = document.getElementById(hoverBorderId);
      if (bx) bx.remove();
    };
  }, [isInspectorActive, isDesignerActive]);

  const setCustomCss = (css: string) => {
    pushState(styleOverrides, textOverrides, htmlOverrides, css);
    setCustomCssState(css);
    localStorage.setItem('huda_designer_custom_css', css);
  };

  const saveDesignerChanges = async () => {
    setIsSaving(true);
    try {
      await saveSiteSettings({
        designerStyleOverrides: styleOverrides,
        designerTextOverrides: textOverrides,
        designerHtmlOverrides: htmlOverrides,
        designerCustomCss: customCss
      } as any);
      alert('🌟 تم حفظ كافة تصاميم وأكواد وضع المصمم في قاعدة بيانات الكلية وحسابك السحابي لجميع الزوار والمشرفين بنجاح!');
    } catch (e: any) {
      console.error(e);
      alert('❌ فشل حفظ التصميم في السحابة. يرجى التثبت من شبكة الاتصال.');
    } finally {
      setIsSaving(false);
    }
  };

  const resetAllDesignerChanges = () => {
    if (window.confirm('🚨 هل تود بالتأكيد مسح كافة الأشكال والتحريزات والتعديلات البصرية التي أجريتها بالكامل لاستعادة الهوية الأصلية؟')) {
      setStyleOverrides({});
      setTextOverrides({});
      setHtmlOverrides({});
      setCustomCssState('');
      localStorage.removeItem('huda_designer_style_overrides');
      localStorage.removeItem('huda_designer_text_overrides');
      localStorage.removeItem('huda_designer_html_overrides');
      localStorage.removeItem('huda_designer_custom_css');
      alert('تم إعادة المظهر الافتراضي بنجاح.');
    }
  };

  // Copy Styling properties block
  const handleCopyStyle = () => {
    if (!selectedElement) return;
    const sel = getUniqueSelector(selectedElement);
    const rules = styleOverrides[sel] || {};
    
    // Define a list of key visual/aesthetic styling properties to capture
    const propertiesToCopy = [
      'color',
      'backgroundColor',
      'fontSize',
      'fontFamily',
      'fontWeight',
      'borderRadius',
      'borderWidth',
      'borderStyle',
      'borderColor',
      'padding',
      'margin',
      'boxShadow',
      'opacity',
      'width',
      'height',
      'zIndex'
    ];
    
    const copied: Record<string, string> = {};
    
    // Extract property values either from explicit custom designer values or computed runtime layouts
    propertiesToCopy.forEach(prop => {
      if (rules[prop] !== undefined) {
        copied[prop] = rules[prop];
      } else {
        try {
          const computed = window.getComputedStyle(selectedElement);
          const val = (computed as any)[prop];
          // Filter out default or negative computed values that are not informative for pasting
          if (val && val !== 'initial' && val !== 'inherit' && val !== 'none' && val !== 'auto' && val !== 'normal') {
            copied[prop] = val;
          }
        } catch (e) {
          console.error('Error reading computed style for copy:', e);
        }
      }
    });

    setCopiedStyle(copied);
    alert('📋 تم نسخ النمط والتنسيق البصري للعنصر (بما في ذلك الحجم والألوان والديكور والتجويف والشفافية) بنجاح! الآن حدد عنصراً آخر بالموقع وانقر "لصق التنسيق" لتطبيقه عليه فوراً.');
  };

  const handlePasteStyle = () => {
    if (!selectedElement || !copiedStyle) return;
    const sel = getUniqueSelector(selectedElement);
    
    pushState();
    setStyleOverrides(prev => {
      const updated = {
        ...prev,
        [sel]: {
          ...(prev[sel] || {}),
          ...copiedStyle
        }
      };
      localStorage.setItem('huda_designer_style_overrides', JSON.stringify(updated));
      return updated;
    });
    alert('✨ تم لصق وتأطير التنسيق على العنصر المختار بنجاح!');
  };

  // Insert element directly
  const handleInsertElement = (type: string, param?: string) => {
    if (!selectedElement) {
      alert("⚠️ يرجى تحديد حاوية أو بطاقة أولاً عبر المفتش ليتم رسم أو إدراج العناصر المتنوعة بداخلها!");
      return;
    }
    const sel = getUniqueSelector(selectedElement);
    let codeStr = '';

    if (type === 'image') {
      const urlStr = param || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600';
      codeStr = `<img src="${urlStr}" class="w-full h-auto max-w-sm rounded-[24px] border border-slate-800 shadow-2xl hover:scale-[1.01] transition-all duration-300" referrerPolicy="no-referrer" />`;
    } else {
      codeStr = (shapesPresetMap as any)[type] || '';
    }

    pushState();
    setHtmlOverrides(prev => {
      const updated = {
        ...prev,
        [sel]: codeStr
      };
      localStorage.setItem('huda_designer_html_overrides', JSON.stringify(updated));
      return updated;
    });
    alert('🎉 تم إدراج المحتوى الهندسي المختار بنجاح!');
  };

  // AI-Assisted Design Handler
  const handleAiGenerate = async () => {
    if (!selectedElement) {
      alert("⚠️ الرجاء اختيار الحاوية أو الشكل أو عنصر التصميم الذي تود أن يولد الذكاء الاصطناعي بداخله.");
      return;
    }
    if (!aiPrompt.trim()) {
      alert("✍️ يرجى إملاء الوصف الإنشائي للكلية (مثال: جدول حصص السبت بتصميم متوهج وأيقونات جذابة).");
      return;
    }

    const sel = getUniqueSelector(selectedElement);
    setIsAiGenerating(true);

    try {
      const response = await fetch("/api/designer/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          elementType: selectedElement.tagName.toLowerCase()
        })
      });

      if (!response.ok) {
        throw new Error("Design server unavailable");
      }

      const data = await response.json();
      if (data.html) {
        pushState();
        setHtmlOverrides(prev => {
          const updated = {
            ...prev,
            [sel]: data.html
          };
          localStorage.setItem('huda_designer_html_overrides', JSON.stringify(updated));
          return updated;
        });
        alert('✨ تم تصميم وحقن العنصر البصري المولد بالذكاء الاصطناعي (Gemini) داخل الشكل المختار بنجاح!');
      } else {
        alert('⚠️ تعذر تحليل طلب التوليد. الرجاء المحاولة بمفردات أبسط.');
      }
    } catch (e: any) {
      console.error(e);
      alert('❌ فشل الاتصال بخوادم توليد الذكاء الاصطناعي: ' + e?.message);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Helper selectors styling
  const getSelectedElementStyle = (prop: string): string => {
    if (!selectedElement) return '';
    const sel = getUniqueSelector(selectedElement);
    if (styleOverrides[sel] && styleOverrides[sel][prop] !== undefined) {
      return styleOverrides[sel][prop];
    }
    const computed = window.getComputedStyle(selectedElement);
    return (computed as any)[prop] || '';
  };

  const handleApplyProperty = (prop: string, value: string) => {
    if (!selectedElement) return;
    const sel = getUniqueSelector(selectedElement);

    pushState();
    setStyleOverrides(prev => {
      const rules = { ...(prev[sel] || {}) };
      if (value === '') {
        delete rules[prop];
      } else {
        rules[prop] = value;
      }
      
      const updated = { ...prev };
      if (Object.keys(rules).length === 0) {
        delete updated[sel];
      } else {
        updated[sel] = rules;
      }
      localStorage.setItem('huda_designer_style_overrides', JSON.stringify(updated));
      return updated;
    });
  };

  const applyFontPreset = (fontName: string, webUrl?: string) => {
    if (webUrl) {
      if (!document.querySelector(`link[href="${webUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = webUrl;
        document.head.appendChild(link);
      }
    }

    pushState();
    setStyleOverrides(prev => {
      const bodyStyles = prev['body'] || {};
      const updated = {
        ...prev,
        'body': {
          ...bodyStyles,
          'font-family': `"${fontName}", sans-serif`
        }
      };
      localStorage.setItem('huda_designer_style_overrides', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectedTextChange = (text: string) => {
    if (!selectedElement) return;
    const sel = getUniqueSelector(selectedElement);
    selectedElement.innerText = text;

    pushState();
    setTextOverrides(prev => {
      const updated = { ...prev, [sel]: text };
      localStorage.setItem('huda_designer_text_overrides', JSON.stringify(updated));
      return updated;
    });
  };

  const applyQuickTheme = (theme: 'cyber-neon' | 'royal-gold' | 'stealth-charcoal' | 'forest-emerald' | 'crimson-warm') => {
    let styles: Record<string, Record<string, string>> = {};
    let globalCss = '';

    if (theme === 'cyber-neon') {
      styles = {
        'body': {
          'background': 'radial-gradient(circle at top left, #050d26 0%, #02040d 60%, #010206 100%)',
          'background-color': '#02040d'
        }
      };
      globalCss = `:root { --theme-primary: #06b6d4 !important; --theme-accent: #f43f5e !important; } .text-blue-500, .text-blue-400 { color: #06b6d4 !important; } .bg-blue-600 { background-color: #06b6d4 !important; } .border-blue-500 { border-color: #06b6d4 !important; }`;
    } else if (theme === 'royal-gold') {
      styles = {
        'body': {
          'background': 'radial-gradient(circle at top, #11100c 0%, #070605 80%)',
          'background-color': '#070605'
        }
      };
      globalCss = `:root { --theme-primary: #d4af37 !important; --theme-accent: #f3e5ab !important; } .text-blue-500, .text-blue-400 { color: #d4af37 !important; } .bg-blue-600 { background-color: #d4af37 !important; } .border-blue-500 { border-color: #d4af37 !important; }`;
    } else if (theme === 'stealth-charcoal') {
      styles = {
        'body': {
          'background': 'radial-gradient(circle at top left, #1c1d22 0%, #0e0f12 70%)',
          'background-color': '#0e0f12'
        }
      };
      globalCss = `:root { --theme-primary: #94a3b8 !important; --theme-accent: #cbd5e1 !important; } .text-blue-500, .text-blue-400 { color: #94a3b8 !important; } .bg-blue-600 { background-color: #475569 !important; } .border-blue-500 { border-color: #475569 !important; }`;
    } else if (theme === 'forest-emerald') {
      styles = {
        'body': {
          'background': 'radial-gradient(circle at top right, #061c14 0%, #020907 80%)',
          'background-color': '#020907'
        }
      };
      globalCss = `:root { --theme-primary: #10b981 !important; --theme-accent: #34d399 !important; } .text-blue-500, .text-blue-400 { color: #10b981 !important; } .bg-blue-600 { background-color: #059669 !important; } .border-blue-500 { border-color: #059669 !important; }`;
    } else if (theme === 'crimson-warm') {
      styles = {
        'body': {
          'background': 'radial-gradient(circle at top, #1e0f12 0%, #080304 80%)',
          'background-color': '#080304'
        }
      };
      globalCss = `:root { --theme-primary: #e11d48 !important; --theme-accent: #f43f5e !important; } .text-blue-500, .text-blue-400 { color: #e11d48 !important; } .bg-blue-600 { background-color: #e11d48 !important; } .border-blue-500 { border-color: #e11d48 !important; }`;
    }

    pushState(styles, textOverrides, htmlOverrides, globalCss);
    setStyleOverrides(prev => ({ ...prev, ...styles }));
    setCustomCss(globalCss);
  };

  const canUndo = historyPointer > 0;
  const canRedo = historyPointer < history.length - 1;

  return (
    <DesignerContext.Provider value={{
      isDesignerActive,
      setIsDesignerActive,
      selectedElement,
      setSelectedElement,
      isInspectorActive,
      setIsInspectorActive,
      isInlineTextEditActive,
      setIsInlineTextEditActive,
      styleOverrides,
      setStyleOverrides,
      textOverrides,
      setTextOverrides,
      htmlOverrides,
      setHtmlOverrides,
      customCss,
      setCustomCss,
      saveDesignerChanges,
      resetAllDesignerChanges,
      
      // New features
      undo,
      redo,
      canUndo,
      canRedo,
      copiedStyle,
      handleCopyStyle,
      handlePasteStyle,
      isDraggableEnabled,
      setIsDraggableEnabled,
      handleInsertElement,
      aiPrompt,
      setAiPrompt,
      isAiGenerating,
      handleAiGenerate
    }}>
      {children}

      {/* RENDER THE PHOTOSHOP WORKSPACE PANEL IN PORTAL OVERLAY */}
      {isDesignerActive && (
        <div 
          className="designer-panel-container fixed bottom-5 left-5 right-5 z-[1000000] font-sans pointer-events-none" 
          dir="rtl"
        >
          {panelMinimized ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPanelMinimized(false)}
                className="pointer-events-auto flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-650 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-xs px-5 py-3.5 rounded-2xl shadow-2xl Glow-blue border border-cyan-400 cursor-pointer animate-fade-in"
              >
                <Palette className="w-4 h-4 text-white animate-pulse" />
                <span>فتح شريط أدوات وضع المصمم الفائق 🎨</span>
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto bg-[#040815]/95 backdrop-blur-md border border-slate-800/80 rounded-3xl shadow-2xl overflow-hidden w-full flex flex-col md:flex-row max-h-[480px] animate-fade-in">
              
              {/* Designer Side Panel / Tab Navigation */}
              <div className="w-full md:w-64 bg-slate-950/95 border-l border-slate-900 flex flex-col justify-between shrink-0">
                <div className="p-4 space-y-4 overflow-y-auto max-h-[180px] md:max-h-none">
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-cyan-500 animate-spin" style={{ animationDuration: '6s' }} />
                      <span className="font-extrabold text-xs text-white">بيئة تصميم فوتوشوب المتقدمة 🎨</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => setPanelMinimized(true)}
                        className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white"
                        title="تصغير شريط الأدوات"
                      >
                        <Minimize2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setIsDesignerActive(false)}
                        className="p-1 hover:bg-rose-950/50 rounded-lg text-slate-400 hover:text-rose-400"
                        title="إغلاق وضع المصمم"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Undo / Redo Actions inside Tools Panel */}
                  <div className="bg-slate-900/40 p-1.5 rounded-xl border border-slate-900/50 flex gap-2 justify-evenly items-center">
                    <button
                      type="button"
                      onClick={undo}
                      disabled={!canUndo}
                      className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                        canUndo 
                          ? 'bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 cursor-pointer active:scale-95' 
                          : 'text-slate-650 opacity-40 cursor-not-allowed'
                      }`}
                      title="تراجع"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>تراجع</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={redo}
                      disabled={!canRedo}
                      className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                        canRedo 
                          ? 'bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 cursor-pointer active:scale-95' 
                          : 'text-slate-650 opacity-40 cursor-not-allowed'
                      }`}
                      title="تقدم"
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                      <span>تقدم</span>
                    </button>
                  </div>

                  {/* Selection & Toggles */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsInspectorActive(!isInspectorActive);
                        setIsInlineTextEditActive(false);
                      }}
                      className={`py-2 px-2.5 rounded-xl border text-[10px] font-bold flex flex-col items-center justify-center gap-1.5 transition-all text-center ${
                        isInspectorActive 
                          ? 'bg-cyan-650/20 border-cyan-500 text-cyan-400 font-extrabold scale-95' 
                          : 'bg-slate-900/40 border-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <MousePointerClick className="w-4 h-4" />
                      <span>{isInspectorActive ? 'اضغط لتحديد عنصر' : 'تحديد عنصر'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsInlineTextEditActive(!isInlineTextEditActive);
                        setIsInspectorActive(false);
                      }}
                      className={`py-2 px-2.5 rounded-xl border text-[10px] font-bold flex flex-col items-center justify-center gap-1.5 transition-all text-center ${
                        isInlineTextEditActive 
                          ? 'bg-amber-600/20 border-amber-500 text-amber-400 font-extrabold scale-95' 
                          : 'bg-slate-900/40 border-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Type className="w-4 h-4" />
                      <span>{isInlineTextEditActive ? 'محرر مفعّل' : 'تعديل نصوص'}</span>
                    </button>
                  </div>

                  {/* Navigation Tabs */}
                  <div className="space-y-1 pt-1">
                    {[
                      { id: 'inspector', label: 'تخصيص العنصر المحدد', icon: Sliders },
                      { id: 'photoshop-free', label: 'التحريك الحر والجاذبية 🌟', icon: Move },
                      { id: 'insert-library', label: 'الأشكال وإدراج الصور 💠', icon: ImageIcon },
                      { id: 'ai-designer', label: 'التصميم بالذكاء وباء ✨', icon: Sparkles },
                      { id: 'quick-theme', label: 'السمات والألوان السريعة', icon: Palette },
                      { id: 'global-styles', label: 'الخطوط والخلفيات الكلية', icon: Box },
                      { id: 'css-editor', label: 'محرر أكواد CSS المباشر', icon: Code }
                    ].map(tab => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActivePanelTab(tab.id as any)}
                          className={`w-full text-right py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                            activePanelTab === tab.id
                              ? 'bg-cyan-600 text-white'
                              : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-250'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Save & Action Buttons */}
                <div className="p-3 border-t border-slate-900 bg-slate-950/60 flex items-center gap-2 justify-between">
                  <button
                    type="button"
                    onClick={saveDesignerChanges}
                    disabled={isSaving}
                    className="flex-1 py-2.5 px-3.5 bg-cyan-605 hover:bg-cyan-700 bg-cyan-600 disabled:bg-cyan-800 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    {isSaving ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>حفظ التصميم سحابياً</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={resetAllDesignerChanges}
                    className="p-2.5 bg-slate-900 hover:bg-rose-950/45 border border-slate-800 text-slate-400 hover:text-rose-450 hover:text-rose-400 rounded-xl cursor-pointer active:scale-95 transition-all"
                    title="تصفير واستعادة الافتراضي"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Editor Canvas Panel on Right */}
              <div className="flex-1 p-5 md:p-6 overflow-y-auto max-h-[300px] md:max-h-none text-right">
                
                {/* 1. INSPECTOR TAB */}
                {activePanelTab === 'inspector' && (
                  <div className="space-y-4 animate-fade-in">
                    {selectedElement ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 flex-wrap gap-2">
                          <div className="text-right">
                            <span className="text-[10px] text-slate-500 font-mono block">العنصر المدروس:</span>
                            <span className="font-extrabold text-[11px] text-cyan-400 block font-mono bg-cyan-950/30 px-2.5 py-1 rounded-xl border border-cyan-900/30 inline-block mt-0.5">
                              {getUniqueSelector(selectedElement)}
                            </span>
                          </div>
                          
                          {/* Copy & Paste Floating Style Controls */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleCopyStyle}
                              className="py-1.5 px-3 rounded-lg bg-slate-900 text-slate-200 border border-slate-800 text-[10px] font-bold flex items-center gap-1 hover:bg-slate-850 cursor-pointer transition-all"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>نسخ التنسيق</span>
                            </button>
                            <button
                              type="button"
                              onClick={handlePasteStyle}
                              disabled={!copiedStyle}
                              className={`py-1.5 px-3 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                                copiedStyle 
                                  ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-600/30 cursor-pointer' 
                                  : 'text-slate-600 border border-slate-900 bg-slate-950 opacity-40 cursor-not-allowed'
                              }`}
                            >
                              <Clipboard className="w-3.5 h-3.5" />
                              <span>لصق التنسيق</span>
                            </button>
                          </div>
                        </div>

                        {/* Traditional design sliders */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          
                          <div className="flex flex-col gap-1.5 md:col-span-3">
                            <label className="text-2xs font-extrabold text-slate-350">تحرير نص واجهة الهدر المباشر</label>
                            <textarea
                              rows={2}
                              value={selectedElement.innerText}
                              onChange={(e) => handleSelectedTextChange(e.target.value)}
                              className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl focus:border-cyan-500 text-white font-sans resize-none text-right"
                            />
                          </div>

                          {/* Font Size Selector */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>حجم الخط:</span>
                              <span className="font-mono text-cyan-450 text-cyan-400">{getSelectedElementStyle('fontSize')}</span>
                            </div>
                            <input 
                              type="range" 
                              min="8" 
                              max="120" 
                              value={parseInt(getSelectedElementStyle('fontSize')) || 14}
                              onChange={(e) => handleApplyProperty('fontSize', e.target.value + 'px')}
                              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>

                          {/* Text Color Picker */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>لون النص:</span>
                              <span className="font-mono text-cyan-450 text-cyan-450 text-cyan-400 truncate max-w-[80px]">{getSelectedElementStyle('color')}</span>
                            </div>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={getSelectedElementStyle('color').startsWith('#') ? getSelectedElementStyle('color') : '#ffffff'}
                                onChange={(e) => handleApplyProperty('color', e.target.value)}
                                className="w-8 h-8 rounded-lg border-none cursor-pointer shrink-0 bg-transparent"
                              />
                              <input 
                                type="text"
                                value={getSelectedElementStyle('color')}
                                onChange={(e) => handleApplyProperty('color', e.target.value)}
                                placeholder="#ffffff"
                                className="w-full text-2xs px-2 py-1 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                              />
                            </div>
                          </div>

                          {/* Background Color Picker */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>خلفية العنصر:</span>
                              <span className="font-mono text-cyan-450 text-cyan-400 truncate max-w-[80px]">{getSelectedElementStyle('backgroundColor')}</span>
                            </div>
                            <div className="flex gap-2 items-center">
                              <input 
                                type="color" 
                                value={getSelectedElementStyle('backgroundColor').startsWith('#') ? getSelectedElementStyle('backgroundColor') : '#0a122c'}
                                onChange={(e) => handleApplyProperty('backgroundColor', e.target.value)}
                                className="w-8 h-8 rounded-lg border-none cursor-pointer shrink-0 bg-transparent"
                              />
                              <input 
                                type="text"
                                value={getSelectedElementStyle('backgroundColor')}
                                onChange={(e) => handleApplyProperty('backgroundColor', e.target.value)}
                                placeholder="transparent"
                                className="w-full text-2xs px-2 py-1 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono"
                              />
                            </div>
                          </div>

                          {/* Padding */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>الحشوة الداخلية:</span>
                              <span className="font-mono text-cyan-400">{getSelectedElementStyle('padding')}</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="120" 
                              value={parseInt(getSelectedElementStyle('padding')) || 0}
                              onChange={(e) => handleApplyProperty('padding', e.target.value + 'px')}
                              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>

                          {/* Margin */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>الهامش الخارجي:</span>
                              <span className="font-mono text-cyan-400">{getSelectedElementStyle('margin')}</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="120" 
                              value={parseInt(getSelectedElementStyle('margin')) || 0}
                              onChange={(e) => handleApplyProperty('margin', e.target.value + 'px')}
                              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>

                          {/* Radius */}
                          <div className="flex flex-col gap-1 bg-[#050b1d] border border-slate-900 p-3 rounded-xl col-span-1">
                            <div className="flex justify-between text-2xs font-extrabold text-slate-350">
                              <span>استدارة الزوايا:</span>
                              <span className="font-mono text-cyan-400">{getSelectedElementStyle('borderRadius')}</span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="60" 
                              value={parseInt(getSelectedElementStyle('borderRadius')) || 0}
                              onChange={(e) => handleApplyProperty('borderRadius', e.target.value + 'px')}
                              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>

                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center p-8 space-y-3 border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                        <MousePointerClick className="w-8 h-8 text-cyan-500 animate-pulse" />
                        <h4 className="font-extrabold text-sm text-slate-300">لم يتم تحديد أي عنصر للتصميم</h4>
                        <p className="text-2xs text-slate-500 max-w-sm text-center leading-relaxed">
                          اضغط على زر <strong className="text-cyan-400">"تحديد عنصر"</strong> في شريط الأدوات ثم انقر على أي جزء بالموقع للتحكم الفوري به.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. PHOTOSHOP DRAGGING TAB */}
                {activePanelTab === 'photoshop-free' && (
                  <div className="space-y-4 animate-fade-in text-right">
                    <div className="border-b border-slate-900 pb-2">
                      <h4 className="font-bold text-xs text-white">تحريك العناصر وتعديل أبعادها بحرية مطلقة (فوتوشوب) 🌟</h4>
                      <p className="text-2xs text-slate-400 mt-1">يمكّنك هذا التبويب من تحريك أي عنصر مباشرة بالفقرة وتحديد حجمه وموضعه والطبقات بحرية كاملة بالصفحة.</p>
                    </div>

                    {selectedElement ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between bg-cyan-950/20 p-3 rounded-xl border border-cyan-500/10">
                          <label className="text-xs font-bold text-slate-200 cursor-pointer flex items-center gap-2">
                            <input 
                              type="checkbox" 
                              checked={isDraggableEnabled} 
                              onChange={(e) => setIsDraggableEnabled(e.target.checked)}
                              className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-slate-950 border-slate-800"
                            />
                            <span>تفعيل السحب المباشر بالفأرة 🖱️</span>
                          </label>
                          <span className="text-[10px] text-cyan-400 font-bold bg-cyan-900/30 px-2.5 py-1 rounded-lg">إعادة هيكلية</span>
                        </div>

                        {isDraggableEnabled && (
                          <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 text-slate-400 text-2xs leading-relaxed">
                            💡 <strong>طريقة العمل:</strong> انقر مع الاستمرار بالماوس فوق محيط العنصر المختار بالصفحة، وحركه في أي مكان لضبط التموضع تلقائياً!
                          </div>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          
                          {/* Top offset input */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">التموضع العلوي (Top px)</span>
                            <div className="flex items-center gap-1">
                              <input 
                                type="number" 
                                value={parseInt(getSelectedElementStyle('top')) || 0}
                                onChange={(e) => handleApplyProperty('top', e.target.value + 'px')}
                                className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                              />
                            </div>
                          </div>

                          {/* Left offset input */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">التموضع الأيسر (Left px)</span>
                            <input 
                              type="number" 
                              value={parseInt(getSelectedElementStyle('left')) || 0}
                              onChange={(e) => handleApplyProperty('left', e.target.value + 'px')}
                              className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                            />
                          </div>

                          {/* Width configuration */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">العرض (Width / px)</span>
                            <input 
                              type="text" 
                              placeholder="مثال: 320px أو %50"
                              value={getSelectedElementStyle('width')}
                              onChange={(e) => handleApplyProperty('width', e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                            />
                          </div>

                          {/* Height configuration */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">الارتفاع (Height / px)</span>
                            <input 
                              type="text" 
                              placeholder="مثال: 200px"
                              value={getSelectedElementStyle('height')}
                              onChange={(e) => handleApplyProperty('height', e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                            />
                          </div>

                          {/* Layer order zIndex */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">ترتيب الطبقة (z-index)</span>
                            <input 
                              type="number" 
                              value={parseInt(getSelectedElementStyle('zIndex')) || 1}
                              onChange={(e) => handleApplyProperty('zIndex', e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                            />
                          </div>

                          {/* Opacity */}
                          <div className="flex flex-col gap-1.5 bg-[#050b1d] border border-slate-900 p-2.5 rounded-xl">
                            <span className="text-[10px] text-slate-400 font-bold">الشفافية (Opacity)</span>
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.1"
                              value={parseFloat(getSelectedElementStyle('opacity')) || 1}
                              onChange={(e) => handleApplyProperty('opacity', e.target.value)}
                              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer mt-2"
                            />
                          </div>

                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center p-8 space-y-3 border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                        <Move className="w-8 h-8 text-cyan-500 animate-pulse" />
                        <h4 className="font-extrabold text-sm text-slate-300">حدد عُنصراً لفتحه بلوحة السحب</h4>
                        <p className="text-2xs text-slate-500 max-w-sm text-center">
                          حدد أي عنصر في الصفحة أولاً للتحكم بأبعاده وموضعه بنمط فوتوشوب المتقدم.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. INSERT shapes & IMAGES LIBRARY TAB */}
                {activePanelTab === 'insert-library' && (
                  <div className="space-y-4 animate-fade-in text-right">
                    <div className="border-b border-slate-900 pb-2">
                      <h4 className="font-bold text-xs text-white">مكتبة إدراج الأشكال والوسائط والصور 💠</h4>
                      <p className="text-2xs text-slate-400 mt-1">اضغط لإدراج عنصر هندسي متكامل أو صورة مباشرة داخل الحاوية المحددة بالصفحة.</p>
                    </div>

                    {selectedElement ? (
                      <div className="space-y-5">
                        
                        {/* Shape Preset Grid */}
                        <div className="space-y-2">
                          <span className="text-[10px] text-slate-400 font-bold block">1. الأشكال الهندسية المتوفرة:</span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleInsertElement('rectangle')}
                              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-[11px] font-extrabold text-white text-center cursor-pointer transition-all"
                            >
                              💠 مستطيل متوهج
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertElement('circle')}
                              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-[11px] font-extrabold text-white text-center cursor-pointer transition-all"
                            >
                              🟢 دائرة ذكية
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertElement('badge')}
                              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-[11px] font-extrabold text-white text-center cursor-pointer transition-all"
                            >
                              ✨ وسام أكاديمي
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInsertElement('card')}
                              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-[11px] font-extrabold text-white text-center cursor-pointer transition-all"
                            >
                              🏷️ بطاقة حاوية
                            </button>
                          </div>
                        </div>

                        {/* Image insert form with premium Unsplash presets */}
                        <div className="space-y-2 pt-2 border-t border-slate-900">
                          <span className="text-[10px] text-slate-400 font-bold block">2. إدراج صورة مخصصة (Image):</span>
                          <div className="flex gap-2 flex-col sm:flex-row">
                            <input 
                              type="text"
                              id="designer-image-url-input"
                              placeholder="أدخل رابطاً مباشراً للصورة (URL)..."
                              className="flex-1 text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-white font-mono"
                              dir="ltr"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.getElementById('designer-image-url-input') as HTMLInputElement;
                                const url = input?.value || 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600';
                                handleInsertElement('image', url);
                              }}
                              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-extrabold text-xs rounded-xl cursor-pointer"
                            >
                              إدراج الصورة بالداخل 🖼️
                            </button>
                          </div>
                          
                          <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.getElementById('designer-image-url-input') as HTMLInputElement;
                                if (input) input.value = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1000';
                              }}
                              className="text-[9px] text-[#06b6d4] bg-cyan-950/30 px-2 py-1 rounded border border-cyan-900/40"
                            >
                              صورة الحرم الجامعي 🏢
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.getElementById('designer-image-url-input') as HTMLInputElement;
                                if (input) input.value = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1000';
                              }}
                              className="text-[9px] text-[#06b6d4] bg-cyan-950/30 px-2 py-1 rounded border border-cyan-900/40"
                            >
                              مختبر البحوث والأكاديميا 🔬
                            </button>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center p-8 space-y-3 border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                        <ImageIcon className="w-8 h-8 text-cyan-500 animate-pulse" />
                        <h4 className="font-extrabold text-sm text-slate-300">حدد حاوية عبر المفتش لإدراج العناصر بداخلها</h4>
                        <p className="text-2xs text-slate-500 max-w-sm text-center">
                          حدد عنصراً أولاً بالصفحة، ثم تعال هنا لإدراج الأشكال والصور والتوزيع البصري المناسب.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. AI DESIGNER AI ASSISTANT */}
                {activePanelTab === 'ai-designer' && (
                  <div className="space-y-4 animate-fade-in text-right">
                    <div className="border-b border-slate-900 pb-2">
                      <h4 className="font-bold text-xs text-white">مصمم الهياكل بالذكاء الاصطناعي (AI Structure Designer) ✨</h4>
                      <p className="text-2xs text-slate-400 mt-1">اكتب أمراً ووصفاً بليغاً، وسيقوم الذكاء الاصطناعي من Google (Gemini 3.5) برسم وتصميم واجهة تفاعلية كاملة مع تفاصيلها لتضاف فوراً في هذا العنصر!</p>
                    </div>

                    {selectedElement ? (
                      <div className="space-y-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-2xs font-extrabold text-slate-350">أدخل أمر التصميم باللغة العربية:</label>
                          <textarea
                            rows={3}
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="مثال: صمم كرت متوهج باللون البنفسجي يعرض جدول محاضرات الطالب مع تفاصيل الوقت ورمز معصم اليد."
                            className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-2xl focus:border-cyan-500 text-white font-sans text-right"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleAiGenerate}
                          disabled={isAiGenerating || !aiPrompt.trim()}
                          className="w-full py-3 bg-gradient-to-r from-cyan-650 to-blue-600 bg-cyan-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-45 text-white font-extrabold text-xs rounded-xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                        >
                          {isAiGenerating ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>جاري إرسال الطلب وهندسة الواجهات...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>توليد وتصميم بالذكاء الاصطناعي ✨</span>
                            </>
                          )}
                        </button>

                        <div className="p-3.5 bg-slate-950/50 rounded-2xl border border-slate-900 text-slate-500 text-[10px] leading-relaxed">
                          💡 <strong>نصيحة:</strong> يمكنك كتابة "صمم جدول حصص"، "صمم خريطة تنقل جامعية"، "صمم كرت تواصل ذكي مع هيئة التدريس". سيهندس لك عناصر مذهلة مبرمجة ومتوافقة تماماً مع ألوان البوابة!
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center p-8 space-y-3 border border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
                        <Sparkles className="w-8 h-8 text-cyan-500 animate-pulse" />
                        <h4 className="font-extrabold text-sm text-slate-300">حدد شكلاً أو عُنصراً لتصميمه بالذكاء الاصطناعي</h4>
                        <p className="text-2xs text-slate-500 max-w-sm text-center">
                          انقر على العنصر المراد إعادة تصميمه بالآدمن، ثم اكتب أمر التصميم ودع العقل التوليدي السحابي يفاجئك!
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. QUICK THEMES */}
                {activePanelTab === 'quick-theme' && (
                  <div className="space-y-4 animate-fade-in text-right">
                    <h4 className="font-bold text-xs text-white">لوحة قوالب الألوان الذكية (أضواء البوابة البصرية)</h4>
                    <p className="text-2xs text-slate-400">بنقرة واحدة، يمكنك تغيير الحالة المزاجية، تدرج التوهج، ولون مفاصل الموقع لتلائم الشعار!</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {[
                        { id: 'cyber-neon', name: 'السايبر المستقبلي (Cyan Neon)', desc: 'توهج أزرق وبنفسجي فضائي', preview: 'bg-cyan-500' },
                        { id: 'royal-gold', name: 'الذهبي الملكي الرصين (Royal Gold)', desc: 'خطوط ذهبية براقة لأبعاد الكلية', preview: 'bg-amber-500' },
                        { id: 'stealth-charcoal', name: 'الفحمي الأنيق (Stealth Metal)', desc: 'مظهر معدني خام وتصميم كلاسيكي هادئ', preview: 'bg-slate-400' },
                        { id: 'forest-emerald', name: 'الزمرد الأخضر (Forest Emerald)', desc: 'مظهر الطبيعة والأصالة الأكاديمية العريقة', preview: 'bg-emerald-500' },
                        { id: 'crimson-warm', name: 'الكرزي الدافئ (Warm Crimson)', desc: 'أجواء عاطفية بلون الكرز المحمر المميز', preview: 'bg-rose-500' }
                      ].map(theme => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => applyQuickTheme(theme.id as any)}
                          className="p-3 text-right bg-[#050b1d] hover:bg-[#081230] border border-slate-900 rounded-xl hover:border-slate-800 transition-all flex items-start gap-3 cursor-pointer"
                        >
                          <span className={`w-3.5 h-12 rounded-full shrink-0 ${theme.preview}`} />
                          <div className="space-y-1">
                            <span className="block text-xs font-extrabold text-white">{theme.name}</span>
                            <span className="block text-[10px] text-slate-500 leading-tight">{theme.desc}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. GLOBAL STYLES */}
                {activePanelTab === 'global-styles' && (
                  <div className="space-y-5 animate-fade-in text-right">
                    <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                      <h4 className="font-bold text-xs text-white">تعديل الخلفية الكلية (Global Background Wallpaper)</h4>
                      <p className="text-2xs text-slate-400">الصق رابط مباشر لأي صورة خلفية عالية الدقة لتطبيقها فورياً على خلفية الموقع الكلية.</p>
                      
                      <div className="flex gap-2.5">
                        <input 
                          type="text"
                          value={styleOverrides['body'] ? (styleOverrides['body']['background-image'] || '').replace(/url\(['"]?|['"]?\)/g, '') : ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val) {
                              handleApplyProperty('background-image', `url('${val}')`);
                              handleApplyProperty('background-size', 'cover');
                              handleApplyProperty('background-attachment', 'fixed');
                            } else {
                              handleApplyProperty('background-image', '');
                            }
                          }}
                          placeholder="مثال: https://images.unsplash.com/photo-xxxx..."
                          className="w-full text-xs px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-white font-mono text-left"
                          dir="ltr"
                        />
                        <button
                          onClick={() => {
                            handleApplyProperty('background-image', "url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070')");
                            handleApplyProperty('background-size', 'cover');
                            handleApplyProperty('background-attachment', 'fixed');
                          }}
                          className="bg-cyan-600/20 border border-cyan-500/30 hover:bg-cyan-600/40 text-cyan-300 font-bold text-2xs px-3 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          خلفية جامعية مقترحة ✨
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                      <h4 className="font-bold text-xs text-white">تخصيص الخطوط الكلية للموقع المعتمد (Global Typography)</h4>
                      <p className="text-2xs text-slate-400">غير خط المنصة بالكامل لتحصل على لمسة فنية فريدة.</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                        {[
                          { name: 'خط جيزان (Cairo)', font: 'Cairo', url: 'https://fonts.googleapis.com/css2?family=Cairo:wght@300;600;900&display=swap' },
                          { name: 'خط المراعي (Almarai)', font: 'Almarai', url: 'https://fonts.googleapis.com/css2?family=Almarai:wght@300;700;800&display=swap' },
                          { name: 'خط تجول (Tajawal)', font: 'Tajawal', url: 'https://fonts.googleapis.com/css2?family=Tajawal:wght@300;700;900&display=swap' },
                          { name: 'خط الكوفي (Reem Kufi)', font: 'Reem Kufi', url: 'https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;700&display=swap' }
                        ].map(font => (
                           <button
                             key={font.font}
                             type="button"
                             onClick={() => applyFontPreset(font.font, font.url)}
                             className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-300 rounded-lg hover:border-slate-800 text-xs font-black cursor-pointer"
                           >
                             <span>{font.name}</span>
                           </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. CUSTOM CSS TAB */}
                {activePanelTab === 'css-editor' && (
                  <div className="space-y-3 h-full flex flex-col justify-between animate-fade-in text-right">
                    <div className="space-y-1">
                      <h4 className="font-bold text-xs text-white">محرر أكواد CSS المباشر (Photoshop Style Sheet)</h4>
                      <p className="text-2xs text-slate-400">اكتب أي قواعد تنسيقية مخصصة للتحكم بجميع زوايا الكلية وتصميم الصفحات مباشرة!</p>
                    </div>

                    <div className="relative flex-1">
                      <textarea
                        rows={6}
                        value={customCss}
                        onChange={(e) => setCustomCss(e.target.value)}
                        placeholder={`/* يمكنك كتابة أكواد تنسيق هنا */\n.cyber-card {\n  border-color: #f43f5e !important;\n}`}
                        className="w-full text-xs px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl focus:border-cyan-500 text-white font-mono text-left resize-none h-[140px]"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}
        </div>
      )}
    </DesignerContext.Provider>
  );
};
