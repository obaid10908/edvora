# Edvora — منصة الفواتير الإلكترونية

## التشغيل على جهازك
لا تفتح الملفات بالضغط المزدوج (تسجيل الدخول لا يعمل عبر file://). من داخل مجلد edvora:

    npx serve .
    # أو
    python -m http.server 8000

ثم افتح العنوان الظاهر (مثل http://localhost:8000).

## إعداد Firebase (مرة واحدة في Firebase Console — مشروع edvora-cc680)
1. Authentication ← Sign-in method: فعّل **Email/Password** و **Google** و **Phone**.
   - تسجيل الهاتف يرسل رسائل SMS؛ قد يتطلب Firebase تفعيل الفوترة (Blaze) لإرسال رسائل حقيقية. للتجربة أضف أرقامًا تجريبية من Authentication ← Sign-in method ← Phone ← Phone numbers for testing.
   - تأكد أن النطاق مضاف في Authorized domains (يعمل reCAPTCHA غير المرئي عليه).
2. Firestore Database ← أنشئ قاعدة البيانات.
3. Firestore ← Rules: الصق محتوى `firestore.rules` ثم Publish.  (مهم: بدونها قد تكون البيانات مكشوفة أو مرفوضة)
4. Authentication ← Settings ← Authorized domains: أضف نطاق موقعك (localhost مضاف مسبقًا).

## النشر
    npm i -g firebase-tools
    firebase login
    firebase deploy

## الصفحات
| الصفحة | الوظيفة |
|---|---|
| index.html | الرئيسية + أنيميشن تحويل الورق إلى فاتورة إلكترونية |
| login.html | الدخول برقم الهاتف (رمز SMS) أو البريد أو Google، وإنشاء حساب واستعادة كلمة المرور |
| convert.html | تصوير الفاتورة الورقية ← قراءتها ← مراجعة ← حفظ |
| dashboard.html | الملخص، البحث، التصفية بالتاريخ والمتجر |
| invoice.html | التفاصيل، PDF (عبر الطباعة)، JSON، حذف |
| settings.html | إعدادات الحساب |
| ai-chat.html | **Edvora AI**: مساعد ذكي متاح للزوار بدون تسجيل، وتُحفظ محادثاتهم في حسابهم عند تسجيل الدخول |

كل الصفحات مرتبطة بتسجيل الدخول: convert وdashboard وinvoice وsettings تتطلب حسابًا وتحوّلك إلى login ثم تعيدك لنفس الصفحة، والرئيسية عامة. الحساب واحد لكل الصفحات؛ الملفات المشتركة في `js/core.js`.

## Edvora AI (ai-chat.html · js/ai-chat.js · css/ai-chat.css)
زر Edvora AI العائم يظهر في كل الصفحات، وهناك رابط في القائمة. الزائر يتحدث بدون حساب (تُحفظ محادثته في متصفحه فقط)، وعند تسجيل الدخول تُنقل محادثته تلقائيًا إلى حسابه وتُحفظ كل محادثاته في Firestore (`users/{uid}/chats/{chatId}/messages`) مع قائمة سجل وحذف وإعادة توليد. للمسجّلين يعرف المساعد ملخص فواتيرهم (من حسابهم فقط).

**تفعيل الذكاء الاصطناعي (مرة واحدة في Firebase Console):**
1. Build ← **AI Logic** ← Get started ← اختر **Gemini Developer API** وفعّل الـ API.
2. **App Check** (مهم: Firebase يفرض App Check على AI Logic منذ 2 نوفمبر 2026، وبدونه تفشل الطلبات):
   - App Check ← Apps ← سجّل تطبيق الويب بمزوّد reCAPTCHA (Enterprise أو v3) وخذ **site key**.
   - ضعه في `js/firebase-config.js` ← `window.EDV_AI.appCheckKey` (و`appCheckProvider`: `"enterprise"` أو `"v3"`).
   - للتجربة على localhost: افتح الكونسول، انسخ **debug token** الذي يطبعه Firebase وأضفه في App Check ← Manage debug tokens.
3. Firestore ← Rules: الصق `firestore.rules` المحدّث (يحتوي قواعد المحادثات) ثم Publish.
4. اسم النموذج في `js/firebase-config.js` ← `window.EDV_AI.models` (يُجرَّب بالترتيب). أسماء النماذج تتغير؛ راجع صفحة Models في توثيق Firebase AI Logic. بعض النماذج الأحدث تتطلب خطة Blaze.
5. فعّل Google Analytics (اختياري): `measurementId` مضاف في الإعدادات.

## قبل الإطلاق
- بيانات التواصل في `js/site-config.js` (البريد والإنستغرام وتيك توك مضافة). أضف رقم الهاتف في حقل `phone` ليظهر في الموقع.
- قراءة الصور (Tesseract.js) تقديرية، لذلك توجد خطوة مراجعة. للدقة العالية استخدم خدمة OCR سحابية.
- الفاتورة المحفوظة سجل رقمي للمستخدم وليست فاتورة ضريبية معتمدة؛ الاعتماد الرسمي يتطلب التوافق مع متطلبات جهاز الضرائب العُماني.
- أسعار الأصناف تُعامل على أنها شاملة الضريبة.
- تفضيلات التنبيهات تُحفظ فقط؛ الإرسال الفعلي يحتاج Cloud Functions.
- رسائل نموذج التواصل تظهر في Firestore ← messages. فعّل App Check لتقليل الرسائل المزعجة.
- GSAP وLenis وFirebase وTesseract والخطوط تُحمّل من الإنترنت (CDN).
