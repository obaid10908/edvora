// بيانات مشروع Firebase (مفاتيح الويب علنية بطبيعتها — الحماية تتم عبر firestore.rules)
window.firebaseConfig = {
  apiKey: "AIzaSyAXwwGw6FeGi-GRSYJmqG_Brf7MhT9qXgM",
  authDomain: "edvora-cc680.firebaseapp.com",
  projectId: "edvora-cc680",
  storageBucket: "edvora-cc680.firebasestorage.app",
  messagingSenderId: "772473822748",
  appId: "1:772473822748:web:0fc8e68f108d98b517c9d9",
  measurementId: "G-MSX3QQBFMN"
};

// إعدادات Edvora AI (Firebase AI Logic + Gemini)
window.EDV_AI = {
  sdk: "13.5.0",                                   // إصدار Firebase Web SDK (نفس إصدار الرابط الذي أرسلته)
  models: ["gemini-3.8-flash", "gemini-3.5-flash-lite"], // يُجرَّب بالترتيب، غيّرها من هنا فقط إن تغيّرت أسماء النماذج
  appCheckKey: "",                                 // مفتاح موقع App Check (reCAPTCHA) — يلزم لأن Firebase يفرض App Check على AI Logic
  appCheckProvider: "enterprise"                   // "enterprise" أو "v3" حسب ما فعّلته في Console
};
