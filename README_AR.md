# WAFI | وافي — حزمة الموقع والتطبيق

## الموجود في الحزمة
- موقع عربي متجاوب.
- PWA للتثبيت من Chrome على Android ومن Safari على iPhone (إضافة إلى الشاشة الرئيسية).
- مشروع Capacitor تمهيداً لبناء Android وiOS.
- تسجيل مطعم، دخول، لوحة أولية، إضافة زبائن ونقاط.
- `database.sql` لإنشاء جداول مستقلة باسم `wafi_*` مع سياسات وصول لكل مطعم.

## خطوة الربط الضرورية
1. افتح Supabase ثم SQL Editor وشغّل محتوى `database.sql`.
2. افتح Project Settings → API (أو API Keys).
3. انسخ Project URL وPublishable key (أو anon public key القديم).
4. ضع المفتاح العام في `config.js` مكان `PASTE_YOUR...`.
   **لا تستخدم service_role key أبداً في الموقع أو التطبيق.**
5. من Authentication → URL Configuration اضبط Site URL على رابط موقعك المنشور، وأضف رابط الموقع ضمن Redirect URLs.
6. انشر محتويات المجلد على استضافة HTTPS مثل GitHub Pages أو Netlify أو Vercel. الروابط داخل الحزمة نسبية لتناسب رابط GitHub Pages الذي يكون عادةً ضمن مسار المستودع.

## التثبيت كـ PWA
- Android: افتح رابط الموقع في Chrome ثم القائمة ⋮ ثم Install app / Add to Home screen.
- iPhone: افتح الرابط في Safari ثم Share ثم Add to Home Screen.
قد تختلف تسمية الخيار حسب إصدار النظام والمتصفح.

## بناء تطبيق Android وiOS الأصلي
يتطلب ذلك Node.js وبيئة بناء مناسبة:
- Android: Android Studio وAndroid SDK؛ ثم `npm install` و`npm run sync` و`npx cap open android`.
- iOS: جهاز Mac مع Xcode؛ ثم `npm install` و`npm run sync` و`npx cap open ios`.
- إخراج APK/IPA النهائي يحتاج إعداد التوقيع والشهادات وحسابات المتاجر. لا تحتوي هذه الحزمة على توقيع أو حسابات نشر.

## حدود النسخة الحالية
هذه نسخة تأسيسية قابلة للربط والاختبار، وليست نظاماً تجارياً مكتملاً بعد. يلزم اختبار إعدادات البريد وتأكيد الحسابات، وإضافة ميزات مثل المكافآت والاستبدال وسجل العمليات وإدارة الاشتراكات ولوحة Super Admin قبل البيع للعملاء.
