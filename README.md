# Meal Recipe App

تطبيق ويب لعرض الوصفات (Recipes) باستخدام **TheMealDB API**، مع صفحة تفاصيل ديناميكية تعرض معلومات الدولة الخاصة بالوصفة باستخدام **REST Countries API**.

## المميزات (Features)

- عرض قائمة وجبات (Meals) مع Load More (تحميل دفعات من 6).
- بحث بالاسم + فلترة بالـ Area (الدولة/المطبخ).
- صفحة Details ديناميكية:
  - تستخدم `fetch` مع `lookup.php?i=ID` من TheMealDB.
  - تعرض المكونات (Ingredients) والـ Instructions ورابط الفيديو.
  - تستدعي **REST Countries API** (`https://restcountries.com`) لعرض (العلم - العاصمة - المنطقة - عدد السكان) للدولة المرتبطة بالوصفة.
- Dark Mode محفوظ في localStorage.

## التقنيات (Tech)

- HTML5 / CSS3 / Bootstrap 5
- JavaScript ES6+ (Fetch API, Arrow Functions, Template Literals, Optional Chaining)
- TheMealDB API
- REST Countries API (v3.1)

## ازاي تشغّل المشروع locally

افتح `index.html` مباشرة في المتصفح، أو استخدم لايف سيرفر (Live Server extension في VS Code) لتجنب أي مشاكل CORS مع بعض المتصفحات.

## رفع المشروع على GitHub Pages

1. اعمل ريبو جديد على GitHub (مثلاً: `meal-recipe-app`).
2. من جوه فولدر المشروع (اللي فيه `index.html` و `assets`)، نفّذ:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Meal Recipe App"
   git branch -M main
   git remote add origin https://github.com/USERNAME/meal-recipe-app.git
   git push -u origin main
   ```
3. روح على الريبو في GitHub → **Settings** → **Pages**.
4. تحت **Build and deployment** → **Source**، اختار **Deploy from a branch**.
5. اختار Branch: `main` و الفولدر: `/ (root)`، ثم **Save**.
6. بعد دقيقة أو اتنين، هيظهر لينك الموقع في نفس الصفحة بالشكل:
   ```
   https://USERNAME.github.io/meal-recipe-app/
   ```
7. افتح اللينك وتأكد إن البحث والـ Details والـ Country API شغالين (لازم تكون متصل بالإنترنت لأن الداتا جاية من APIs خارجية).

## ملاحظات

- لو ظهرت مشكلة إن الصور أو الـ APIs مش بتظهر بعد النشر، تأكد إن مسارات الملفات (`./assets/...`) نسبية (relative) كما هي، ولا تستخدم مسارات مطلقة بتبدأ بـ `/`.
