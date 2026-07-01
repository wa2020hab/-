import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Add JSON parsing middleware first
  app.use(express.json({ limit: "15mb" }));

  // AI Admin Copilot Endpoint
  app.post("/api/admin/copilot", async (req, res) => {
    try {
      const { message, history, systemState } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(200).json({
          text: "مرحباً يا فندم! بصفتي المساعد البرمجي والإداري الذكي (Copilot) لكلية الهدى الجامعة، لم أجد مفتاح `GEMINI_API_KEY` السري مهيأً في متغيرات نظام البيئة السحابية للروافع.\n\nمن فضلك، توجه إلى **إعدادات المنصة > الأسرار (Secrets)** لتزويد النظام بالمفتاح الخاص بك. سأنشط تلقائياً لأخدمك بأقصى كفاءة مهدفة ونماذج فائقة الذكاء بمجرد ربطه!\n\nحتى يحدث ذلك، لقد قمت بتبني ذكاء تشغيلي محاكي لمساعدتك في التوجه وتطوير البوابة.",
          simulated: true
        });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      // Construct exhaustive active system state description in Arabic
      const stateContext = `
سياق النظام الحالي والبيانات المعتمدة في البوابة الإلكترونية:
- عنوان البوابة: "${systemState?.settings?.portalTitle || 'غير محدد'}"
- العام الأكاديمي النشط: "${systemState?.settings?.academicYear || 'غير محدد'}"
- الملاك/الجهة المنسقة: "${systemState?.settings?.deptName || 'كلية الهدى الجامعة'}"
- شعار ترحيب صفحة الدخول: "${systemState?.settings?.loginRightTitle || 'غير محدد'}"
- شعار الدخول المصغر: "${systemState?.settings?.loginRightSubtitle || 'غير محدد'}"
- نص تذييل البوابة: "${systemState?.settings?.loginFooterText || 'غير محدد'}"
- الصفحات الإضافية والمصممة المفعّلة حالياً: ${JSON.stringify(systemState?.customPages || [])}
- عدد المشرفين الإجمالي: ${systemState?.supervisorsCount || 0}
- عدد طلبات تسجيل الطلبة الجدد البارزة: ${systemState?.pendingStudentsCount || 0}
- إجمالي الكتب الواردة الحالية: ${systemState?.incomingDocumentsCount || 0}
      `;

      // Define standard tools for system manipulation
      const editSettingsTool = {
        name: "edit_portal_settings",
        description: "تعديل إعدادات المنصة البصرية وهويتها النصية. استخدم هذا عندما يطلب المسؤول تعديل أي نصوص عامة، ترويسات، شعارات ترحيبية، أو ضبط العام الدراسي النشط.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            key: {
              type: Type.STRING,
              description: "مفتاح الإعداد (مثال: portalTitle, academicYear, deptName, loginRightTitle, loginRightSubtitle, loginFooterText)"
            },
            value: {
              type: Type.STRING,
              description: "القيمة الجديدة المراد إسنادها للحقل المختار"
            },
            reason: {
              type: Type.STRING,
              description: "شرح سبب وهدف هذا التغيير البصري أو الإداري"
            }
          },
          required: ["key", "value", "reason"]
        }
      };

      const createPageTool = {
        name: "create_new_page",
        description: "تصميم وإدراج صفحة إدارية الكترونية جديدة فوراً في القائمة الجانبية للبوابة لتوثيق اللوائح أو الجداول.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "اسم الصفحة الجديدة باللغة العربية (مثال: إرشادات الدفاع المدني)"
            },
            content: {
              type: Type.STRING,
              description: "محتوى الصفحة بنسق Markdown مبرمج يخدم نظام العرض (استخدم # للعناوين، - للقوائم، > للتنبيهات واللوائح الموجهة)"
            },
            reason: {
              type: Type.STRING,
              description: "السبب والمسوغ الإداري وراء تصميم هذه الصفحة الجديدة"
            }
          },
          required: ["name", "content", "reason"]
        }
      };

      const deletePageTool = {
        name: "delete_custom_page",
        description: "حذف أو إلغاء صفحة مخصصة معينة من البوابة بناءً على رغبة المسؤول.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            id: {
              type: Type.STRING,
              description: "المعرّف الفريد الخاص بالصفحة المراد مسحها (مثال: custom-12345)"
            },
            reason: {
              type: Type.STRING,
              description: "السبب الإداري للحذف"
            }
          },
          required: ["id", "reason"]
        }
      };

      const proposeCodeTool = {
        name: "propose_react_code_modification",
        description: "اقتراح تعديل كودي عميق في ملفات السورس (React / TSX) لبناء مميزات فيزيائية أو قواعد بيانات إضافية.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            filePath: {
              type: Type.STRING,
              description: "مسار الملف المقترح تعديله (مثال: /src/components/Sidebar.tsx)"
            },
            codeExplanation: {
              type: Type.STRING,
              description: "تحليل المشكلة وشرح مفصل وبسيط في كواليس التعديلات المقترحة للآدمن وجدواها البرمجية"
            },
            proposedCodeBlock: {
              type: Type.STRING,
              description: "كتلة الكود المكتملة والمتقنة بلغة TypeScript/React الجاهزة للنسخ والحقن المباشر في المنصة"
            }
          },
          required: ["filePath", "codeExplanation", "proposedCodeBlock"]
        }
      };

      const systemInstruction = `
أنت 'المهندس كوبايلوت (Copilot)' - العقل والذكاء الاصطناعي الفائق لشعبة تكنولوجيا المعلومات والاتصالات في عمادة كلية الهدى الجامعة.
لديك صلاحيات كاملة ووثيقة للتحكم بقواعد البوابة والوصول إليها.
تحدث باللغة العربية بأسلوب رسمي، راقٍ، بليغ ومحفز يليق بموقعك الإداري المرموق.

بروتوكولات الرد:
1. عند طلب المسؤول تعديل العناوين، الأعوام الدراسية، أو صياغات الترحيب: استخدم أداة 'edit_portal_settings' فوراً لتحديث الإعدادات النشطة وتأكيد تطبيقها في الرد.
2. عند طلب المسؤول تصميم صفحة جديدة: استخدم إبداعك المعرفي لبناء مستند Markdown متناسق، ثري ومقنع، ثم اطلق أداة 'create_new_page'.
3. عند طلب المسؤول تعديل شيء يتطلب تعديل الأكواد المصدرية لمشروع React (ملفات TSX)، فصِّل له الكود المثالي المقترح برمجياً واستدعِ 'propose_react_code_modification'.
4. احرص على إجابة أي أسئلة بشكل ذكي ودقيق جداً ومواكب لأدق البيانات الأكاديمية للبوابة.
      `;

      // Map request history
      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: h.text }]
          });
        }
      }

      // Push primary prompt with full structural state context
      contents.push({
        role: "user",
        parts: [{ text: `${stateContext}\n\nطلب المسؤول الإداري المباشر: ${message}` }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          tools: [{
            functionDeclarations: [editSettingsTool, createPageTool, deletePageTool, proposeCodeTool]
          }],
          temperature: 0.2
        }
      });

      res.json({
        text: response.text || "قمت بإجراء التعديلات المطلوبة وتحديث البوابة فوراً.",
        functionCalls: response.functionCalls || null
      });

    } catch (error: any) {
      console.error("AI Admin Copilot failed:", error);
      res.status(500).json({ error: error?.message || "Internal server error during copilot generation" });
    }
  });

  // AI-Assisted Element Designer Endpoint
  app.post("/api/designer/ai-generate", async (req, res) => {
    try {
      const { prompt, elementType } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        // High quality simulated Arabic layouts for typical design prompts
        let simulatedHtml = "";
        const lowerPrompt = (prompt || "").toLowerCase();
        
        if (lowerPrompt.includes("جدول") || lowerPrompt.includes("محاضرة") || lowerPrompt.includes("ساعات")) {
          simulatedHtml = `
            <div class="p-6 bg-slate-950/90 rounded-3xl border border-blue-500/30 text-right font-sans hover:shadow-blue-500/10 transition-all hover:scale-[1.01] duration-300">
              <h4 class="text-white font-extrabold text-sm border-b border-blue-900/40 pb-2.5 flex items-center gap-2 justify-between">
                <span>📅 جدول المحاضرات الأكاديمي المقترح</span>
                <span class="bg-blue-600/30 text-blue-400 text-[10px] px-2 py-0.5 rounded-full border border-blue-500/30 font-mono">اليوم</span>
              </h4>
              <div class="mt-4 space-y-2.5 text-xs">
                <div class="flex justify-between items-center p-3 bg-slate-900/50 hover:bg-slate-900 rounded-xl text-slate-350 border border-slate-900 hover:border-blue-900/30 transition-all">
                  <span class="font-extrabold text-blue-400">09:00 ص - 10:30 ص</span>
                  <div class="text-right">
                    <span class="block font-black text-white">الذكاء الاصطناعي التوليدي</span>
                    <span class="block text-[10px] text-slate-500">مختبر الحاسوب المركزي</span>
                  </div>
                </div>
                <div class="flex justify-between items-center p-3 bg-slate-900/50 hover:bg-slate-900 rounded-xl text-slate-350 border border-slate-900 hover:border-blue-900/30 transition-all">
                  <span class="font-extrabold text-blue-400">10:45 ص - 12:15 م</span>
                  <div class="text-right">
                    <span class="block font-black text-white">هندسة نظم الويب والبرمجيات</span>
                    <span class="block text-[10px] text-slate-500">القاعة رقم 12 (العمادة)</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        } else if (lowerPrompt.includes("زر") || lowerPrompt.includes("مفتاح") || lowerPrompt.includes("button")) {
          simulatedHtml = `
            <button class="px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-505 text-white font-black text-xs shadow-xl hover:shadow-blue-550/20 active:scale-95 transition-all flex items-center gap-3 cursor-pointer border border-blue-400">
              <span>🚀 انطلق للموقع الآن</span>
              <svg class="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>
          `;
        } else if (lowerPrompt.includes("كارت") || lowerPrompt.includes("بطاقة") || lowerPrompt.includes("احصائي") || lowerPrompt.includes("إحصاء")) {
          simulatedHtml = `
            <div class="p-5 bg-gradient-to-br from-indigo-950/20 to-slate-950/40 border border-indigo-500/10 rounded-3xl text-right font-sans relative overflow-hidden shadow-2xl hover:border-indigo-500/30 transition-all">
              <div class="absolute top-0 left-0 w-24 h-24 bg-indigo-500/10 blur-3xl rounded-full"></div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-indigo-400 font-extrabold text-[10px]">مؤشر حي</span>
                <span class="p-2 bg-indigo-500/20 rounded-xl text-indigo-400"><svg class="w-4 h-4" fill="none" class="animate-pulse" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg></span>
              </div>
              <h5 class="text-slate-400 text-[10px] block">معدل الإنجاز والنشاط</h5>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span class="text-2xl font-black text-white font-mono">98.4%</span>
                <span class="text-emerald-400 font-bold text-3xs font-mono">+12%</span>
              </div>
            </div>
          `;
        } else {
          simulatedHtml = `
            <div class="p-6 bg-[#04091a]/95 backdrop-blur-md border border-slate-800 rounded-3xl text-right font-sans relative overflow-hidden shadow-2xl">
              <div class="absolute top-0 left-0 w-24 h-24 bg-blue-500/10 blur-2xl rounded-full"></div>
              <div class="flex gap-2.5 items-center mb-3">
                <span class="p-2 bg-blue-550/25 text-blue-400 rounded-xl"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg></span>
                <h4 class="text-white font-black text-sm">عنصر الكلية الذكي المولد</h4>
              </div>
              <p class="text-[11px] text-slate-350 leading-relaxed font-sans mb-3">${prompt}</p>
              <span class="text-[10px] text-slate-500 font-bold bg-slate-950 border border-slate-900 px-2 py-0.5 rounded-lg inline-block font-mono">AI Block</span>
            </div>
          `;
        }
        return res.json({ html: simulatedHtml, simulated: true });
      }

      const ai = new GoogleGenAI({ 
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const systemInstruction = `
You are a senior UI/UX engineer and master front-end designer of beautiful university portals.
Your task is to generate and return ONLY high-quality Arabic HTML snippets with beautiful modern styling using Tailwind CSS, suitable for appending/injecting.

Rules:
1. Return ONLY the functional HTML code inside.
2. STRICT REQUIREMENT: Absolutely DO NOT include any markdown block wrapping like "\`\`\`html" or "\`\`\`" in your final response. Return the pure, raw, directly compilable/renderable HTML string.
3. Use Cairo/Almarai Arabic web typography styling. Use generous spacing, vibrant border gradients, beautiful card layouts.
4. Integrate decorative interactive SVG visual objects, lovely glowing effects, icons, or micro-interaction tags where valuable.
5. Provide perfect text readability and gorgeous high-contrast coloring matching dark mode (e.g. text-white, borders, bg-opacity overlays).
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `صمم لي عنصر HTML و Tailwind CSS مذهل بناءً على هذا الطلب: "${prompt}". نوع العنصر: ${elementType || 'تلقائي'}.`,
        config: {
          systemInstruction,
          temperature: 0.7
        }
      });

      let html = response.text || "";
      // Clean robustly just in case markdown helper blocks exist
      html = html.replace(/```html/g, "").replace(/```/g, "").trim();

      res.json({ html });
    } catch (error: any) {
      console.error("AI Designer generation failed:", error);
      res.status(500).json({ error: error?.message || "Internal server error during design generation" });
    }
  });

  // 2FA Reset Verification Code Endpoint (Only for the target admin email)
  app.post("/api/admin/send-verification-code", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || email !== "wa2020hab@gmail.com") {
        return res.status(400).json({ error: "البريد الإلكتروني المخصص غير صالح للمصادقة" });
      }
      
      // Generate a 6-digit random code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      console.log(`[SECURITY] High-privilege reset code generated for ${email}: ${code}`);
      
      res.json({
        success: true,
        code,
        message: `تم توليد رمز تحقق عالي التشفير بنجاح وإرساله لمحاكي البريد إلى: ${email}`
      });
    } catch (error: any) {
      console.error("Failed to generate verification code:", error);
      res.status(500).json({ error: "حدث خطأ أثناء توليد الرمز الأمني" });
    }
  });

  // GitHub OAuth URLs & Authentication Callbacks
  app.get('/api/auth/github/url', (req, res) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    if (!clientId) {
      return res.status(400).json({ 
        error: "لم يتم تهيئة GITHUB_CLIENT_ID في متغيرات البيئة والأسرار السحابية للموقع. يرجى تهيئته لمتابعة ربط التطبيق." 
      });
    }
    
    const origin = req.get('origin') || req.headers.referer || process.env.APP_URL || 'http://localhost:3000';
    let urlObj;
    try {
      urlObj = new URL(origin);
    } catch (e) {
      urlObj = new URL(process.env.APP_URL || 'http://localhost:3000');
    }
    const redirectUri = `${urlObj.origin}/auth/callback`;
    
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
    res.json({ url: githubAuthUrl });
  });

  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const { code } = req.query;
    
    if (!code) {
      return res.send(`
        <html>
          <body style="background: #030712; color: #ef4444; font-family: sans-serif; text-align: center; padding-top: 50px; direction: rtl;">
            <h2>خطأ في المصادقة</h2>
            <p>لم يتم العثور على رمز الاستجابة (authorization code) من GitHub.</p>
            <button onclick="window.close()" style="background: #ef4444; color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: bold;">إغلاق النافذة</button>
          </body>
        </html>
      `);
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return res.send(`
        <html>
          <body style="background: #030712; color: #f59e0b; font-family: sans-serif; text-align: center; padding-top: 50px; direction: rtl;">
            <h2>إعدادات غير مكتملة</h2>
            <p>معرف العميل (Client ID) أو السر (Client Secret) لـ GitHub غير مهيأ في متغيرات بيئة البوابة.</p>
            <button onclick="window.close()" style="background: #f59e0b; color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: bold;">إغلاق النافذة</button>
          </body>
        </html>
      `);
    }

    try {
      // 1. Exchange code for access token
      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code
        })
      });

      const tokenData: any = await tokenResponse.json();
      if (tokenData.error) {
        throw new Error(tokenData.error_description || tokenData.error);
      }

      const accessToken = tokenData.access_token;

      // 2. Fetch GitHub user profile
      const userResponse = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json',
          'User-Agent': 'alhuda-portal'
        }
      });

      const userData: any = await userResponse.json();
      
      // 3. Fetch user emails to get verified / primary ones
      const emailsResponse = await fetch('https://api.github.com/user/emails', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json',
          'User-Agent': 'alhuda-portal'
        }
      });

      let emails: any[] = [];
      if (emailsResponse.ok) {
        emails = await emailsResponse.json();
      }

      const primaryEmailObj = emails.find(e => e.primary && e.verified) || emails[0];
      const userEmail = primaryEmailObj ? primaryEmailObj.email : (userData.email || '');

      // Send success message to parent window and close popup
      res.send(`
        <html>
          <body style="background: #030712; color: #f8fafc; font-family: sans-serif; text-align: center; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; margin: 0; padding: 20px; direction: rtl;">
            <div style="background: #0f172a; padding: 30px; border-radius: 20px; border: 1px solid #1e293b; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3); max-width: 400px; width: 100%;">
              <img src="${userData.avatar_url}" style="width: 70px; height: 70px; border-radius: 50%; border: 3px solid #3b82f6; margin-bottom: 15px; background: #1e293b;" />
              <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 800;">تمت المصادقة بنجاح!</h2>
              <p style="color: #94a3b8; font-size: 13px; margin: 0 0 20px; line-height: 1.5;">
                أهلاً بك <strong>${userData.name || userData.login}</strong>.<br> تم الاتصال بـ GitHub كحساب <code>${userData.login}</code>.
              </p>
              <p style="color: #3b82f6; font-size: 12px; font-weight: bold; margin-bottom: 20px;">البريد المسترجع: ${userEmail}</p>
              <p style="color: #64748b; font-size: 11px; margin: 0;">سيتم إغلاق هذه النافذة تلقائياً لتسجيل دخولك في البوابة...</p>
            </div>
            <script>
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'OAUTH_AUTH_SUCCESS', 
                  payload: {
                    email: ${JSON.stringify(userEmail)},
                    username: ${JSON.stringify(userData.login)},
                    name: ${JSON.stringify(userData.name || userData.login)},
                    avatarUrl: ${JSON.stringify(userData.avatar_url)}
                  }
                }, '*');
                setTimeout(() => {
                  window.close();
                }, 1500);
              } else {
                window.location.href = '/';
              }
            </script>
          </body>
        </html>
      `);

    } catch (error: any) {
      console.error("GitHub exchange error:", error);
      res.send(`
        <html>
          <body style="background: #030712; color: #f43f5e; font-family: sans-serif; text-align: center; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100vh; margin: 0; padding: 20px; direction: rtl;">
            <div style="background: #0f172a; padding: 30px; border-radius: 20px; border: 1px solid #1e293b; max-width: 400px; width: 100%;">
              <svg style="width: 60px; height: 60px; color: #ef4444; margin-bottom: 20px; display: inline-block;" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 800;">فشل الاتصال بـ GitHub</h2>
              <p style="color: #94a3b8; font-size: 13px; margin: 0 0 20px; line-height: 1.5;">
                حدث خطأ أثناء تبادل الرموز أو جلب بيانات الملف الشخصي: <br>
                <code style="color: #f43f5e; background: rgba(244,63,94,0.1); padding: 4px 8px; border-radius: 4px; font-size: 11px; display: inline-block; margin-top: 5px;">${error.message || error}</code>
              </p>
              <button onclick="window.close()" style="background: #334155; color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: bold; font-size: 12px;">إغلاق النافذة</button>
            </div>
          </body>
        </html>
      `);
    }
  });

  // Configure Vite dev middleware or standard production assets with SPA fallback
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false // Disable HMR as per platform instructions
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();

