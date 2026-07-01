import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Sparkles, Send, X, Copy, Check, Settings, 
  RefreshCw, Volume2, Terminal, FileCode, CheckCircle2, AlertCircle, Info, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playMenuClickSound, playTransitionSound } from '../utils/sound';
import { getAllPages, saveCustomPage, deleteCustomPage } from '../utils/routeManager';
import { SiteSettings, Supervisor, StudentRegistration, IncomingDocument } from '../types';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  simulated?: boolean;
  toolDetails?: {
    name: string;
    description: string;
    inputs: any;
    status: 'pending' | 'success' | 'failed';
  };
  proposalDetails?: {
    filePath: string;
    explanation: string;
    code: string;
  };
}

interface AdminAICopilotProps {
  settings: SiteSettings;
  onSaveSettings: (settings: any) => Promise<any> | any;
  supervisors: Supervisor[];
  students: StudentRegistration[];
  incomingDocs: IncomingDocument[];
  onNavigate: (pageId: string) => void;
  activePage: string;
}

export const AdminAICopilot: React.FC<AdminAICopilotProps> = ({
  settings,
  onSaveSettings,
  supervisors,
  students,
  incomingDocs,
  onNavigate,
  activePage
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    // Attempt to load historic chats if any
    const local = localStorage.getItem('huda_copilot_chat_history');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
      } catch (e) {}
    }
    return [
      {
        role: 'assistant',
        text: "أهلاً بك يا سعادة المسؤول المعتمد في منظومة لوحة الذكاء الإداري وعي البوابة (Copilot) 🧠⚡\n\nأنا المهندس كوابايلوت، رفيقك الذكي مبرمج بالكامل لتسيير عمليات الكلية وتعديل البنية البرمجية والنصية عند الطلب. يمكنك توجيهي فوراً للقيام بما يلي:\n\n- 📝 **تعديل نصوص وتسميات عامة**: مثل تعديل تاشيرات تسجيل الدخول، أو شعارات البوابة، أو العام الدراسي.\n- 🎨 **تصميم وإنشاء صفحات جديدة**: قل لي مثلاً 'صمم لي صفحة إرشادات مكافحة الحرائق والدفاع المدني تحتوي على 4 بنود' وسأقوم بهيكلتها وبرمجتها وعرضها في القائمة الجانبية فوراً.\n- 📊 **اقتراحات الأكواد البرمجية**: اطلب تعديل أي جزء من مكون مشروع React وسأقوم بصياغة كود متناسق جاهز للحقن المباشر.\n\nما هي المهمة التي تود من شعبة تكنولوجيا المعلومات إنجازها لك الآن؟",
        timestamp: new Date()
      }
    ];
  });
  
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when chat updates
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Persist chat history
  useEffect(() => {
    localStorage.setItem('huda_copilot_chat_history', JSON.stringify(messages));
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessageText = inputText;
    setInputText('');
    playMenuClickSound();

    const newMessages: Message[] = [
      ...messages,
      {
        role: 'user',
        text: userMessageText,
        timestamp: new Date()
      }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Gather active portal state context to send to LLM
      const customPagesList = getAllPages().filter(p => p.isCustom);
      const systemState = {
        settings,
        customPages: customPagesList,
        supervisorsCount: supervisors.length,
        pendingStudentsCount: students.filter(s => s.status === 'pending').length,
        incomingDocumentsCount: incomingDocs.length
      };

      const payload = {
        message: userMessageText,
        history: newMessages.slice(-8).map(m => ({ role: m.role, text: m.text })),
        systemState
      };

      const response = await fetch('/api/admin/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('فشلت عملية إرسال الموجه البرمي للذكاء الاصطناعي.');
      }

      const data = await response.json();
      
      let finalResponseText = data.text;
      let toolInvocations: Message[] = [];

      // Check for functionCalls returned from server
      if (data.functionCalls && data.functionCalls.length > 0) {
        for (const call of data.functionCalls) {
          const { name, args } = call;
          
          if (name === 'edit_portal_settings') {
            try {
              const { key, value, reason } = args;
              const updatedSettings = {
                ...settings,
                [key]: value
              };
              
              // Direct state save
              await onSaveSettings(updatedSettings);
              playTransitionSound();
              
              toolInvocations.push({
                role: 'assistant',
                text: `⚙️ **إجراء إداري تلقائي**: تم تعديل وضبط الحقل السري \`${key}\` إلى القيمة الجديدة \`"${value}"\` بنجاح من قبلي في قاعدة بيانات الكلية.\n\n*السبب والمسوغ التقني:* ${reason}`,
                timestamp: new Date(),
                toolDetails: {
                  name: 'edit_portal_settings',
                  description: 'تحديث الهوية البصرية وإعدادات المنصلة اللاسلكية',
                  inputs: { key, value },
                  status: 'success'
                }
              });
            } catch (err) {
              toolInvocations.push({
                role: 'assistant',
                text: `⚠️ **تنبيه**: واجهت خطأ أثناء تفعيل تعديل البيانات: ${err}`,
                timestamp: new Date()
              });
            }
          }
          
          else if (name === 'create_new_page') {
            try {
              const { name: pageName, content: pageContent, reason } = args;
              
              // Invoke local save customized page utility
              const newPage = saveCustomPage(pageName, pageContent);
              
              const currentCustoms = settings.customPages || [];
              const updatedSettings = {
                ...settings,
                customPages: [
                  ...currentCustoms.filter((p: any) => p.name !== pageName),
                  newPage
                ]
              };
              
              await onSaveSettings(updatedSettings);
              playTransitionSound();
              
              toolInvocations.push({
                role: 'assistant',
                text: `🎨 **تصميم صفحة مخصصة جديدة**: تم الانتهاء من تخطيط وبرمجة صفحة إلكترونية متكاملة باسم **"${pageName}"** وتضمينها فوراً في شريحة بوابة الملاحة الرئيسية للتصفح المباشر.\n\n👉 [تصفح الصفحة الجديدة الآن] - سأقوم بنقلك إليها تلقائياً لتعاين العمل!`,
                timestamp: new Date(),
                toolDetails: {
                  name: 'create_new_page',
                  description: 'هندسة وبرمجة صفحة إدارية الكترونية جديدة في كلية الهدى الجامعة',
                  inputs: { pageName },
                  status: 'success'
                }
              });
              
              // Automatically redirect the principal admin to celebrate the new dynamic page!
              setTimeout(() => {
                onNavigate(newPage.slug);
              }, 2500);

            } catch (err) {
              toolInvocations.push({
                role: 'assistant',
                text: `⚠️ **فشل التخطيط البرمجي**: تعذر إنشاء الصفحة المخصصة: ${err}`,
                timestamp: new Date()
              });
            }
          }
          
          else if (name === 'delete_custom_page') {
            try {
              const { id: pageId, reason } = args;
              deleteCustomPage(pageId);
              
              const currentCustoms = settings.customPages || [];
              const updatedSettings = {
                ...settings,
                customPages: currentCustoms.filter((p: any) => p.id !== pageId)
              };
              
              await onSaveSettings(updatedSettings);
              playTransitionSound();
              
              toolInvocations.push({
                role: 'assistant',
                text: `🗑️ **إجراء تنظيف البوابة**: تم إلغاء الصفحة ذات المعرف \`${pageId}\` وإزالتها تماماً من القوائم الإلكترونية للكلية بناءً على رغبتك.\n\n*السبب:* ${reason}`,
                timestamp: new Date(),
                toolDetails: {
                  name: 'delete_custom_page',
                  description: 'إزالة صفحة إلكترونية من المنظومة لوجود بديل معتمد',
                  inputs: { pageId },
                  status: 'success'
                }
              });
              
              onNavigate('dashboard');

            } catch (err) {
              toolInvocations.push({
                role: 'assistant',
                text: `⚠️ **خطأ**: تعذر إلغاء الصفحة المخصصة: ${err}`,
                timestamp: new Date()
              });
            }
          }
          
          else if (name === 'propose_react_code_modification') {
            const { filePath, codeExplanation, proposedCodeBlock } = args;
            toolInvocations.push({
              role: 'assistant',
              text: `💻 **اقتراح تعديل كودي مباشر لملفات الكلية**:\n\n* مسار الملف المستهدف: \`${filePath}\`\n\n* شرح هندسة التعديل: ${codeExplanation}\n\n*كتلة الكود المكتمل المقترح:*`,
              timestamp: new Date(),
              proposalDetails: {
                filePath,
                explanation: codeExplanation,
                code: proposedCodeBlock
              }
            });
          }
        }
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: finalResponseText,
          timestamp: new Date(),
          simulated: data.simulated
        },
        ...toolInvocations
      ]);

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `❌ **عذراً، حدث خطأ تقني في ممر الذكاء الاصطناعي**:\n\n${err?.message || 'تعذر الاتصال بخادم copilot حالياً. يرجى محاودة توجيه الاستعلام مجدداً.'}`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const handleClearHistory = () => {
    if (confirm('هل أنت متأكد من تصفير سجل محادثاتك مع المساعد الإداري؟')) {
      playMenuClickSound();
      localStorage.removeItem('huda_copilot_chat_history');
      setMessages([
        {
          role: 'assistant',
          text: "تم تصفير سجل الأوامر بنجاح يا فندم. أنا جاهز لتطبيق وتلقي التوجيهات الإدارية وتطوير برمجيات المنصة فوراً.",
          timestamp: new Date()
        }
      ]);
    }
  };

  return (
    <>
      {/* Floating Sparkly trigger button at bottom-left */}
      <div className="fixed bottom-[74px] left-6 z-50 flex items-center gap-2">
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            playMenuClickSound();
          }}
          className={`flex items-center gap-2 px-4 py-3 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 text-xs font-black cursor-pointer group border ${
            isOpen 
              ? 'bg-gradient-to-tr from-rose-600 to-amber-600 border-rose-500 text-white' 
              : 'bg-slate-900 border-slate-800 text-emerald-400 hover:border-emerald-500/40 hover:text-white'
          }`}
          title="مساعد كوابايلوت الذكي لشعبة تكنولوجيا المعلومات"
        >
          {isOpen ? (
            <>
              <X className="w-4 h-4 text-white" />
              <span>إغلاق المساعد الذكي ✕</span>
            </>
          ) : (
            <>
              <Bot className="w-4 h-4 text-emerald-400 animate-pulse group-hover:rotate-12 transition-transform duration-300" />
              <span>مساعد الإدارة المبرمج (Copilot) 🧠⚡</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            </>
          )}
        </button>
      </div>

      {/* Glassmorphic Sliding Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-45 w-full max-w-lg sm:max-w-xl bg-slate-950/95 border-r border-slate-800 shadow-2xl backdrop-blur-xl flex flex-col font-sans"
            dir="rtl"
          >
            {/* Drawer Header Toolbar */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-blue-600 flex items-center justify-center animate-pulse">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-100">المهندس كوبايلوت 🧠🦾</span>
                    <span className="px-1.5 py-0.5 rounded text-[8px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase tracking-wide">الآدمن فقط</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-0.5">عضو شعبة المعلوماتية المعتمد في العمادة</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Trash button to wipe the memory clean */}
                <button
                  onClick={handleClearHistory}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="تصفير سجل الأحاديث الذكية"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    playMenuClickSound();
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer"
                  title="إغلاق اللوحة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Helper State Indicators Bar */}
            <div className="bg-slate-900/40 border-b border-slate-850 p-2 px-4 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>شعبة المعلوماتية: متّصل</span>
              </span>
              <div className="flex items-center gap-3">
                <span>المستندات: <strong>{incomingDocs.length}</strong></span>
                <span>المشرفون: <strong>{supervisors.length}</strong></span>
                <span>الطلبة الجدد: <strong>{students.filter(s => s.status === 'pending').length}</strong></span>
              </div>
            </div>

            {/* Conversation Flow Feed */}
            <div className="flex-1 p-4.5 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-850 scrollbar-track-transparent">
              {messages.map((msg, index) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full space-y-1`}>
                    <div className="flex items-center gap-1 px-1">
                      <span className="text-[10px] text-slate-500 font-bold">
                        {isUser ? 'المسؤول الإداري' : 'مساعد كوبايلوت 🤖'}
                      </span>
                    </div>

                    {/* Chat Text Card Bubble */}
                    <div className={`p-4 rounded-2xl max-w-[90%] text-xs leading-relaxed space-y-2 select-text ${
                      isUser
                        ? 'bg-blue-600 text-white rounded-tr-sm shadow-md'
                        : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-sm shadow-xl shadow-slate-950/40'
                    }`}>
                      <p className="whitespace-pre-line font-medium">{msg.text}</p>
                      
                      {/* API Keys warning or missing placeholder */}
                      {msg.simulated && (
                        <div className="mt-3.5 p-3 bg-indigo-950/40 border border-indigo-900/60 rounded-xl space-y-1.5 text-indigo-300 text-3xs font-semibold">
                          <Info className="w-4 h-4 text-indigo-400" />
                          <p>مساعد الإدارة يعمل الآن تحت وضع **الذكاء الاصطناعي الأكاديمي المحاكي**.</p>
                          <p>يرجى تجهيز وعاء مفتاح البيئة لـ Gemini لتفعيل التحديث الفوري المبرمج لقواعد البيانات والصفحات.</p>
                        </div>
                      )}

                      {/* Tool Executions details visual card */}
                      {msg.toolDetails && (
                        <div className="mt-3 border border-slate-800 rounded-xl p-3 bg-slate-950/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black font-sans text-emerald-400 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>الإجراء الإداري مفعل بنجاح</span>
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono">Executed Tool</span>
                          </div>
                          <div className="h-px bg-slate-850" />
                          <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-400">
                            <div>العملية: <strong>{msg.toolDetails.description}</strong></div>
                            <div>المدخلات: <strong className="font-mono text-[8px]">{JSON.stringify(msg.toolDetails.inputs)}</strong></div>
                          </div>
                        </div>
                      )}

                      {/* Rich Proposed React Code block with copy */}
                      {msg.proposalDetails && (
                        <div className="mt-3 border border-slate-850 rounded-xl overflow-hidden bg-slate-950 shadow-inner">
                          <div className="bg-[#030612] p-2 px-3 border-b border-slate-850 flex items-center justify-between">
                            <span className="text-[9px] font-mono font-bold text-slate-400 flex items-center gap-1.5">
                              <FileCode className="w-3.5 h-3.5 text-blue-400" />
                              <span>{msg.proposalDetails.filePath}</span>
                            </span>
                            <button
                              onClick={() => handleCopyCode(msg.proposalDetails!.code, index)}
                              className="px-2 py-1 select-none flex items-center gap-1 text-[8px] font-black rounded-md hover:bg-slate-900 font-sans cursor-pointer text-slate-300 hover:text-white"
                            >
                              {copiedIndex === index ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">تم النسخ 📄</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-slate-400" />
                                  <span>نسخ الكود المقترح</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="p-3 text-[9px] text-emerald-350 font-mono overflow-x-auto whitespace-pre leading-relaxed select-all" dir="ltr">
                            {msg.proposalDetails.code}
                          </pre>
                        </div>
                      )}
                    </div>
                    
                    <span className="text-[8px] text-slate-600 px-1 font-sans">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}

              {/* Bot Processing Ripple Loading Stream */}
              {isLoading && (
                <div className="flex flex-col items-start space-y-1">
                  <div className="flex items-center gap-1 px-1">
                    <span className="text-[10px] text-slate-500 font-bold">مساعد كوبايلوت الذكي 👾</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-900 border border-slate-850 rounded-tl-sm text-xs text-slate-300 max-w-[80%] flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                    <span>جاري معالجة التعليمات، تخطيط الصفحات، وبث الأكواد المحدثة...</span>
                  </div>
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input form panel */}
            <form onSubmit={handleSendMessage} className="p-3.5 border-t border-slate-850 bg-slate-900/60 flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="اطلب تعديل المنصة أو تصميم صفحات لوائح جديدة..."
                className="flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-semibold"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className={`p-3 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  inputText.trim() && !isLoading
                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-md transform active:scale-95'
                    : 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
                title="إرسال"
              >
                <Send className="w-4 h-4 transform rotate-180" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
