# Medicine Refill Reminder PWA — PRD ও AI Build Prompt

## ১. প্রোডাক্ট ওভারভিউ

**প্রোডাক্টের নাম (ওয়ার্কিং):** MedRemind (পরে দোকানের নামে ব্র্যান্ড করা যাবে)

**কী এটা:** ছোট ওষুধের দোকানদারদের জন্য একটা সহজ PWA (মোবাইলে ইনস্টল করা যায়, অ্যাপ স্টোর লাগে না)। দোকানদার কাস্টমারের নাম, ফোন নম্বর আর কোন ওষুধ কত দিনের দেওয়া হল সেটা লিখে রাখবে। অ্যাপ নিজে হিসেব করবে পরের রিফিল কবে। রিফিলের ২-৩ দিন আগে কাস্টমারকে WhatsApp বা SMS-এ মেসেজ যাবে। আর যারা রোজ ওষুধ খায়, তাদের রোজকার ওষুধ খাওয়ার রিমাইন্ডারও যাবে।

**সমস্যা:** ছোট দোকানদাররা খাতায় লেখে। রেগুলার রোগী (ডায়াবেটিস, প্রেশার, থাইরয়েড ইত্যাদি) ওষুধ শেষ হলে ভুলে যায়, আর দোকানদারও মনে রাখতে পারে না। ফলে বিক্রি হারায়, রোগীও ওষুধ মিস করে।

**সমাধান:** এক জায়গায় কাস্টমার ও ওষুধের রেকর্ড, অটোমেটিক রিফিল ডেট, আর অটোমেটিক মেসেজ।

## ২. টার্গেট ইউজার

- **প্রাইমারি:** ছোট ফার্মেসির মালিক বা কাউন্টারের স্টাফ। কম্পিউটার জানা কম, মোবাইলেই কাজ করে, বাংলা ভাষা পছন্দ করে।
- **সেকেন্ডারি:** কাস্টমার। সে অ্যাপে লগইন করবে না, শুধু মেসেজ পাবে। পরের ভার্সনে ঐচ্ছিক একটা লিঙ্কে ক্লিক করে "আজকের ওষুধ খেয়েছি" জানাতে পারবে।

## ৩. গোল ও সাকসেস মেট্রিক

- নতুন কাস্টমার ও ওষুধ এন্ট্রি করতে ৩০ সেকেন্ডের কম লাগবে।
- দোকানদার অ্যাপ খুলে ১ ট্যাপে দেখতে পাবে আজ কাকে কাকে মেসেজ করতে হবে।
- রিফিল রিমাইন্ডারের পর কতজন ফিরে এসে ওষুধ কিনল, সেটা ট্র্যাক হবে।
- অ্যাপ ইন্টারনেট কম থাকলেও খুলবে (অফলাইন সাপোর্ট)।

## ৪. মূল ফিচার (MVP)

### ৪.১ লগইন

- ফোন নম্বর + OTP, অথবা ইমেইল-পাসওয়ার্ড। একটা দোকান, একটা অ্যাকাউন্ট। পরে একাধিক স্টাফ যোগ করা যাবে।

### ৪.২ কাস্টমার রেজিস্টার

ফিল্ড: নাম, ফোন নম্বর (WhatsApp নম্বর আলাদা হলে সেটাও), বয়স (ঐচ্ছিক), ঠিকানা (ঐচ্ছিক), নোট (ঐচ্ছিক), ভাষা পছন্দ (বাংলা বা ইংরেজি), মেসেজ পাঠানোর সম্মতি (হ্যাঁ বা না)।

- নাম বা ফোন নম্বর দিয়ে সার্চ।
- কাস্টমারের প্রোফাইলে পুরো পারচেজ হিস্ট্রি।

### ৪.৩ ওষুধ ও পারচেজ এন্ট্রি

এক কাস্টমারের জন্য একাধিক ওষুধ যোগ করা যায়। প্রতিটি ওষুধে:

- ওষুধের নাম (আগে দেওয়া নামগুলো থেকে অটো-সাজেস্ট)।
- কবে কেনা হল (ডিফল্ট আজ)।
- কত দিনের ওষুধ দেওয়া হল (যেমন ৭, ১৫, ৩০ দিন, বা নিজে লেখা)। অথবা ট্যাবলেট সংখ্যা আর দিনে কয়টা, তাহলে অ্যাপ দিন হিসেব করবে।
- রেগুলার ওষুধ কিনা (টগল)।
- দিনে কখন খাবে: সকাল, দুপুর, রাত, বা নিজের সময়।
- **পরের রিফিল ডেট অটো হিসেব হবে:** কেনার তারিখ + দিনের সংখ্যা। দোকানদার চাইলে বদলাতে পারবে।
- "আবার একই ওষুধ দিলাম" নামে ১ ট্যাপ রিপিট বাটন।

### ৪.৪ ড্যাশবোর্ড (হোম স্ক্রিন)

বড় বড় কার্ড, তিনটা ভাগে:

1. **আজ রিফিল ডিউ:** আজ যাদের ওষুধ শেষ হচ্ছে।
2. **আসছে ৭ দিনে:** যাদের রিফিল আসছে।
3. **দেরি হয়ে গেছে:** যাদের ডেট পার হয়ে গেছে, কিন্তু কেনেনি। প্রতিটা কার্ডে কাস্টমারের নাম, ওষুধ, ডেট, আর দুটো বাটন: **WhatsApp পাঠান** ও **কল করুন**।

### ৪.৫ রিফিল রিমাইন্ডার মেসেজ

- রিফিলের ৩ দিন আগে আর ১ দিন আগে অটো মেসেজ (দিনের সংখ্যা দোকানদার সেটিংসে বদলাতে পারবে)।
- নমুনা মেসেজ: "নমস্কার রহিম বাবু, আপনার \[ওষুধের নাম\] ওষুধ আগামী \[তারিখ\] তারিখে শেষ হবে। অনুগ্রহ করে \[দোকানের নাম\] থেকে নিয়ে যাবেন। ফোন: \[নম্বর\]"
- মেসেজ টেমপ্লেট দোকানদার নিজে এডিট করতে পারবে, বাংলা ও ইংরেজি দুটোই।
- **পাঠানোর উপায়:** MVP-তে “WhatsApp পাঠান” বাটনে ট্যাপ করলে wa.me লিঙ্ক খুলবে আর মেসেজ আগে থেকে লেখা থাকবে, দোকানদার শুধু Send চাপবে। এটা ফ্রি আর সহজ। ভার্সন ২-তে WhatsApp Business API বা SMS গেটওয়ে (যেমন MSG91 বা Twilio) দিয়ে সম্পূর্ণ অটোমেটিক পাঠানো।

### ৪.৬ ডেইলি ওষুধ খাওয়ার রিমাইন্ডার

- যে কাস্টমার রেগুলার ওষুধ খায়, তার জন্য দিনের নির্দিষ্ট সময়ে মেসেজ: "আজকের \[সকালের\] ওষুধ খেয়েছেন তো?"
- দোকানদার প্রতি কাস্টমারের জন্য চালু বা বন্ধ করতে পারবে, আর সময় ঠিক করতে পারবে।
- ওষুধের কোর্স শেষ হলে এই রিমাইন্ডার নিজে বন্ধ হবে।
- MVP-তে এটা পুশ নোটিফিকেশন বা মেসেজের মাধ্যমে, ভার্সন ২-তে কাস্টমারের জন্য ছোট একটা লিঙ্ক পেজ যেখানে "খেয়েছি" বাটন থাকবে।

### ৪.৭ রিপোর্ট (সিম্পল)

- এই মাসে কতজন রেগুলার কাস্টমার, কতজনকে রিমাইন্ডার গেল, কতজন ফিরে এল।
- সবচেয়ে বেশি বিক্রি হওয়া রেগুলার ওষুধ।
- কাস্টমার লিস্ট CSV হিসেবে ডাউনলোড।

### ৪.৮ সেটিংস

দোকানের নাম, ফোন, ঠিকানা, মেসেজ টেমপ্লেট, রিমাইন্ডার কত দিন আগে যাবে, ভাষা (বাংলা বা ইংরেজি), ডেটা ব্যাকআপ ও এক্সপোর্ট।

## ৫. ইউআই ও ইউএক্স নির্দেশনা (খুব সহজ রাখতে হবে)

- **মোবাইল-ফার্স্ট।** এক হাতে চালানো যায় এমন বড় বাটন, নিচে ৪টা ট্যাব: হোম, কাস্টমার, নতুন বিক্রি (মাঝখানে বড় + বাটন), সেটিংস।
- **বাংলা ডিফল্ট ভাষা,** ইংরেজিতে বদলানো যায়। বড় ও পরিষ্কার ফন্ট (কমপক্ষে ১৬ পিক্সেল), Noto Sans Bengali।
- **রঙ:** সাদা ব্যাকগ্রাউন্ড, সবুজ প্রাইমারি (ফার্মেসির অনুভূতি)। ডিউ মানে কমলা, দেরি মানে লাল, ঠিক আছে মানে সবুজ।
- **কম টাইপিং:** ড্রপডাউন, কুইক চিপ (৭ দিন, ১৫ দিন, ৩০ দিন), অটো-সাজেস্ট, আগের এন্ট্রি থেকে কপি।
- **নতুন বিক্রি ফ্লো:** ফোন নম্বর লিখলেই পুরনো কাস্টমার পাওয়া যাবে, না থাকলে নাম লিখে নতুন তৈরি। তারপর ওষুধ, দিন, সেভ। ৩ স্ক্রিনের বেশি নয়।
- ভুল করলে সহজে আনডু বা এডিট।
- নতুন ইউজারের জন্য প্রথমবার ৩ ধাপের ছোট গাইড।
- অফলাইনে ডেটা এন্ট্রি চলবে, নেট এলে সিঙ্ক হবে।

## ৬. PWA প্রয়োজনীয়তা

- ওয়েব অ্যাপ ম্যানিফেস্ট, ইনস্টল প্রম্পট ("হোম স্ক্রিনে যোগ করুন")।
- সার্ভিস ওয়ার্কার দিয়ে অফলাইন ক্যাশ।
- ওয়েব পুশ নোটিফিকেশন (দোকানদারের জন্য "আজ ৫ জনের রিফিল ডিউ")।
- IndexedDB-তে লোকাল ডেটা, ক্লাউডে সিঙ্ক।
- দ্রুত লোড, ২জি বা ৩জি নেটেও চলবে।

## ৭. টেকনিক্যাল সাজেশন

- **ফ্রন্টএন্ড:** Next.js বা Vite + React, Tailwind CSS, PWA প্লাগইন।
- **ব্যাকএন্ড ও ডাটাবেস:** Supabase (Postgres, অথ, রো-লেভেল সিকিউরিটি), অথবা Firebase।
- **শিডিউলার:** Supabase Edge Function বা cron, যেটা রোজ সকালে ডিউ রিফিল হিসেব করবে।
- **মেসেজিং:** MVP-তে wa.me লিঙ্ক, পরে WhatsApp Cloud API বা MSG91।
- **হোস্টিং:** Vercel বা Netlify।

## ৮. ডেটা মডেল

- **shops:** id, name, phone, address, language, reminder\_days\_before, templates।
- **customers:** id, shop\_id, name, phone, whatsapp\_phone, age, address, notes, language, consent, created\_at।
- **medicines:** id, shop\_id, name (সাজেশনের জন্য)।
- **purchases:** id, customer\_id, medicine\_id, purchase\_date, days\_supply, quantity, is\_regular, next\_refill\_date, daily\_times (সকাল, দুপুর, রাত), daily\_reminder\_enabled, status (active, refilled, stopped)।
- **reminders\_log:** id, customer\_id, purchase\_id, type (refill বা daily), sent\_at, channel, status।

## ৯. প্রাইভেসি ও সিকিউরিটি

- ওষুধের তথ্য সংবেদনশীল, তাই শুধু দোকানের নিজের ডেটা সে দেখতে পাবে (রো-লেভেল সিকিউরিটি)।
- কাস্টমারের সম্মতি ছাড়া মেসেজ পাঠানো হবে না।
- কাস্টমার "আর মেসেজ চাই না" বললে এক ট্যাপে বন্ধ।
- HTTPS বাধ্যতামূলক, ডেটা এনক্রিপ্টেড স্টোরেজ।
- ভারতের ডেটা প্রাইভেসি আইন মেনে চলার জন্য প্রাইভেসি পলিসি পেজ।

## ১০. ফেজ ও রোডম্যাপ

- **ফেজ ১ (MVP):** লগইন, কাস্টমার ও ওষুধ এন্ট্রি, অটো রিফিল ডেট, ড্যাশবোর্ড, wa.me দিয়ে মেসেজ, PWA ও অফলাইন।
- **ফেজ ২:** অটোমেটিক WhatsApp বা SMS, ডেইলি রিমাইন্ডারের জন্য কাস্টমার লিঙ্ক পেজ, রিপোর্ট।
- **ফেজ ৩:** একাধিক স্টাফ, বিল বা ইনভয়েস, স্টক ম্যানেজমেন্ট, সাবস্ক্রিপশন প্ল্যান (SaaS)।

## ১১. যা MVP-তে নেই

স্টক ও ইনভেন্টরি, GST বিলিং, ডাক্তারের প্রেসক্রিপশন আপলোড, অনলাইন অর্ডার। এগুলো পরে।

## ১১ক. SaaS মডেল: সুপার অ্যাডমিন ও অটো অনবোর্ডিং

আপনি (সুপার অ্যাডমিন) এই অ্যাপ ওষুধের দোকানদারদের কাছে সাবস্ক্রিপশনে বিক্রি করবেন। প্রত্যেক দোকানদারের নিজের আলাদা Supabase প্রজেক্ট থাকবে, আর সে কোনো টেকনিক্যাল কাজ করবে না।

### দোকানদারের অনবোর্ডিং (শুধু Google লগইন)

1. দোকানদার আপনার অ্যাপে গিয়ে “Google দিয়ে শুরু করুন” চাপে। এতে অ্যাপে তার অ্যাকাউন্ট তৈরি হয়।
2. পরের স্ক্রিনে "আপনার ডেটা সুরক্ষিত জায়গায় রাখুন" লেখা একটা বাটন, “Supabase-এর সাথে কানেক্ট করুন”। চাপলে Supabase-এর লগইন পেজ খোলে। সেখানে সে Google দিয়ে ঢোকে (Supabase অ্যাকাউন্ট না থাকলে Google দিয়েই তৈরি হয়ে যায়) আর একবার “Authorize” চাপে।
3. অ্যাপ Supabase OAuth (Management API) থেকে অ্যাক্সেস টোকেন পায়।
4. এরপর অ্যাপের সার্ভার নিজে নিজে: নতুন প্রজেক্ট খোলে, ডেটাবেস প্রস্তুত হওয়ার জন্য অপেক্ষা করে, সব SQL মাইগ্রেশন (টেবিল, ইনডেক্স, RLS) চালায়, Edge Function ও cron ডেপ্লয় করে, আর প্রজেক্টের URL ও কী দোকানদারের শপ রেকর্ডে এনক্রিপ্ট করে রাখে।
5. দোকানদার একটা ধাপে ধাপে স্ক্রিনে দেখে: "তৈরি হচ্ছে... ডেটাবেস... রিমাইন্ডার... তৈরি", তারপর সোজা হোম ডেশবোর্ডে যায়।
6. মাঝপথে ব্যর্থ হলে "আবার চেষ্টা করুন" বাটন থাকবে। প্রতিটা ধাপ আবার চালানো নিরাপদ (idempotent) হতে হবে।

### সুপার অ্যাডমিন প্যানেল (শুধু আপনার জন্য)

- আপনার নিজের Supabase প্রজেক্টে একটা কেন্দ্রীয় "কন্ট্রোল ডেটাবেস" থাকবে: দোকানদার, তাদের প্রজেক্ট রেফারেন্স, প্ল্যান, সাবস্ক্রিপশনের অবস্থা, অনবোর্ডিংয়ের ধাপ।
- আলাদা `/admin` রুট, শুধু সুপার অ্যাডমিনের Google অ্যাকাউন্টে (ইমেইল অ্যালাউলিস্ট) খোলে।
- প্যানেলে: সব দোকানদারের তালিকা, অনবোর্ডিংয়ের অবস্থা (সম্পূর্ণ/ব্যর্থ), প্ল্যান ও মেয়াদ, সাবস্ক্রিপশন চালু বা বন্ধ করার বাটন, নতুন মাইগ্রেশন সব দোকানদারের ডেটাবেসে একসাথে চালানো, আর কত রিমাইন্ডার গেছে তার সারাংশ।
- সাবস্ক্রিপশন বন্ধ করলে দোকানদার অ্যাপে ঢুকতে পারবে, কিন্তু নতুন এন্ট্রি ও রিমাইন্ডার বন্ধ হবে। পুরনো ডেটা সে এক্সপোর্ট করতে পারবে।

### গুরুত্বপূর্ণ নিরাপত্তা ও সীমা

- দোকানদারের Supabase টোকেন কখনো ব্রাউজারে যাবে না। শুধু সার্ভারে, এনক্রিপ্ট করে।
- আপনার সার্ভার ওই টোকেন দিয়ে শুধু দরকারি কাজ করবে, আর দোকানদার চাইলে সংযোগ বাতিল করতে পারবে।
- ওষুধ কেনার ডেটা প্রত্যেক দোকানের নিজের ডেটাবেসেই থাকে, আপনার কেন্দ্রীয় ডেটাবেসে নয়। এতে ডেটা আলাদা থাকে।
- Supabase-এর ফ্রি প্ল্যানে প্রজেক্ট সংখ্যায় সীমা ও নিষ্ক্রিয় প্রজেক্ট থেমে যাওয়ার নিয়ম আছে। খরচ দোকানদারের Supabase অ্যাকাউন্টে যায়। বানানোর আগে Supabase-এর বর্তমান নিয়ম মিলিয়ে নিতে হবে।

## ১২. AI Build Prompt (ভাইব কোডিং এজেন্টকে দেওয়ার জন্য)

নিচের অংশটা হুবহু কপি করে আপনার ভাইব কোডিং এজেন্টে দিন।

```markdown
You are a senior full-stack engineer and UX designer. Build a production-ready, mobile-first PWA called "MedRemind" for small medicine shop owners in India. The UI must be in Bengali by default (English switchable) and extremely simple for non-technical shopkeepers.

## GOAL
The shopkeeper registers customers and the medicines they buy. The app auto-calculates the next refill date, shows who is due for refill, and helps send refill reminders (2-3 days before) and daily "did you take today's medicine?" reminders to regular patients.

## TECH STACK
- Vite + React + TypeScript, Tailwind CSS, vite-plugin-pwa (installable, offline-first, service worker)
- Supabase (Postgres + Auth + Row Level Security + Edge Functions + cron)
- IndexedDB (via Dexie) for offline cache with sync when online
- i18n with react-i18next: Bengali (default) and English
- Font: Noto Sans Bengali; base font size 16px or more
- Deploy target: Vercel

## DESIGN RULES
- Mobile-first, one-hand use, big tap targets (min 48px)
- White background, green primary color. Status colors: green = ok, orange = due soon, red = overdue
- Bottom nav with 4 tabs: Home, Customers, New Sale (big center button), Settings
- Maximum 3 screens to complete a sale
- Quick chips for days (7, 15, 30, 60, 90) and times (Morning, Afternoon, Night)
- Autosuggest for customer and medicine names; remember past entries
- First-time users see a 3-step intro

## DATA MODEL (Postgres, all tables have shop_id and RLS so a shop sees only its own data)
- shops: id, owner_id, name, phone, address, language, remind_days_before (default 3), message_template_bn, message_template_en
- customers: id, shop_id, name, phone, whatsapp_phone, age (optional), address (optional), notes, language, reminder_consent (bool), created_at
- medicines: id, shop_id, name
- purchases: id, shop_id, customer_id, medicine_id, purchase_date, quantity, days_supply, is_regular (bool), next_refill_date (computed = purchase_date + days_supply), daily_times (array: morning/afternoon/night/custom time), daily_reminder_enabled (bool), status (active/refilled/stopped)
- reminders_log: id, shop_id, customer_id, purchase_id, type (refill/daily), channel (whatsapp/sms/push), sent_at, status

## FEATURES (MVP)
1. Auth: phone OTP or email+password via Supabase. One shop per account.
2. Customer register: name, phone, optional age/address/notes, language, reminder consent. Search by name or phone. Profile shows full purchase history.
3. New Sale flow: pick or create customer (typing a phone number finds an existing customer), add one or more medicines, choose days supply by chips or custom, toggle Regular medicine, choose daily times. Next refill date is auto-calculated and editable. A "Repeat last purchase" button copies the previous sale in one tap.
4. Home dashboard with three big cards: Refill due today, Coming in 7 days, Overdue. Each row shows customer name, medicine, date, and two buttons: Send WhatsApp and Call.
5. Refill reminder: at remind_days_before (default 3) and 1 day before the refill date, create a reminder. In MVP, the Send WhatsApp button opens a wa.me link with the message pre-filled from the template; the shopkeeper just presses Send. Log it in reminders_log. Design the code so WhatsApp Cloud API or MSG91 SMS can be plugged in later via a single sendMessage() adapter.
6. Daily medicine reminder: for regular purchases with daily_reminder_enabled, a scheduled job (Supabase cron / Edge Function) creates daily reminders at the chosen times with the text "Have you taken today's [medicine]?". Add a simple public page /t/:token (no login) with a big "I took it" button for the customer. Stop automatically when the supply days end.
7. Refill tracking: when a customer buys the same medicine again, mark the old purchase as refilled and create the new one. Show a simple monthly report: regular customers, reminders sent, customers who returned, top regular medicines. Export customers as CSV.
8. Settings: shop info, message templates (Bengali and English, with placeholders {customer_name}, {medicine}, {date}, {shop_name}, {shop_phone}), reminder days, language, backup/export.
9. PWA: installable with an install prompt, offline support, web push notifications for the shopkeeper ("5 refills due today") via a daily scheduled job.

## DEFAULT BENGALI MESSAGE TEMPLATE
"নমস্কার {customer_name}, আপনার {medicine} ওষুধ {date} তারিখে শেষ হবে। অনুগ্রহ করে {shop_name} থেকে নিয়ে যাবেন। ফোন: {shop_phone}"

## PRIVACY AND SAFETY
- RLS on every table; never expose one shop's data to another
- Send messages only to customers with reminder_consent = true; include an easy opt-out
- HTTPS only; add a privacy policy page
- The app gives reminders only. It must never give medical advice or suggest doses

## DELIVERABLES
- Full working source code with clear folder structure
- SQL migration file with tables, indexes, and RLS policies
- Edge Function for the daily reminder job
- A seed script with sample Bengali customers and medicines
- README with setup steps (Supabase, env variables, deploy to Vercel)
- PWA manifest and icons, Lighthouse PWA score above 90

## MULTI-TENANT SAAS AND AUTO ONBOARDING (IMPORTANT)
I am the super admin and will sell this app to many medicine shop owners as a subscription. Each shop owner gets their OWN separate Supabase project, created automatically. The shop owner must never do anything technical.

Shop owner onboarding flow:
1. Owner signs in to my app with Google.
2. A single screen with a button "Connect Supabase" starts the Supabase OAuth flow (Supabase Management API OAuth). The owner signs in to Supabase with Google and presses Authorize once.
3. My server receives the access and refresh tokens and stores them encrypted, server side only. Never expose them to the browser.
4. The server then automatically: creates a new Supabase project for the owner, waits until it is healthy, runs all SQL migrations (tables, indexes, RLS), deploys the Edge Functions and cron schedule for reminders, and saves the project URL and keys encrypted in my control database.
5. The owner sees a friendly step-by-step progress screen in Bengali (creating database, setting up reminders, ready) and then lands on the Home dashboard.
6. Every step must be idempotent, with a Retry button and clear logs, so a failure halfway can be resumed.

Super admin panel (/admin, only for allow-listed super admin Google emails):
- Central control database in MY OWN Supabase project: shops, owner email, linked project reference, plan, subscription status, expiry, onboarding step and status.
- List all shops with onboarding status and subscription status; activate or suspend a shop; extend or change plan.
- Button to run a new migration across all shop projects safely (version table in each project, run only pending ones, report failures per shop).
- Summary of reminders sent per shop.
- Suspended shops can still log in and export data, but cannot add entries or send reminders.
- Customer medicine data stays in each shop's own Supabase project, not in my control database.
- Owners can revoke the Supabase connection; handle that state gracefully.
- Note in the README that Supabase free-tier limits (project count, paused inactive projects) and billing apply to the owner's Supabase account, and verify current Supabase terms.

## BUILD ORDER
Start with the database and auth, then customer and sale screens, then dashboard, then reminders, then PWA/offline, then reports. After each step, run the app and fix errors before moving on. Ask me only if something is truly blocked; otherwise make sensible choices and note them in the README.
```

## শেষ কথা

এই প্রম্পটে প্রথমে wa.me লিঙ্ক দিয়ে মেসেজ রাখা হয়েছে, যাতে খরচ লাগে না। পরে দোকান চললে WhatsApp Business API বা SMS গেটওয়ে যোগ করলেই সব অটোমেটিক হবে।

# DESIGN.md — MedRemind

এই ডিজাইন গাইডটা ভাইব কোডিং এজেন্টের সাথে PRD-এর পাশে দিতে হবে। সব UI সিদ্ধান্ত এখান থেকে নিতে হবে।

```markdown
# DESIGN.md — MedRemind

## Principles
- Built for small medicine shop owners in India. Non-technical, one-hand mobile use, busy counter.
- Bengali first (English switchable). Plain words, no jargon.
- Fewest taps possible. A sale must finish in 3 screens.
- Big, clear, forgiving. Easy undo and edit everywhere.

## Colors
- Background: #FFFFFF; surface/cards: #F6F8F7
- Primary (green): #16A34A; primary dark: #15803D
- Text: #111827; muted text: #6B7280; borders: #E5E7EB
- Status: ok = green #16A34A, due soon = orange #F59E0B, overdue = red #DC2626
- Never rely on color alone: always pair with an icon or label.

## Typography
- Font: Noto Sans Bengali (fallback: system-ui)
- Base 16px minimum; body 16-18px; card titles 20px semibold; screen titles 24px bold
- Line height 1.5 for Bengali text

## Spacing and shape
- 8px grid. Screen padding 16px. Card radius 16px. Button radius 12px.
- Tap targets at least 48px tall. Primary buttons full width.
- Soft shadow on cards only; no heavy borders.

## Navigation
- Bottom nav, 4 tabs: Home (হোম), Customers (কাস্টমার), Settings (সেটিংস)
- Center: large round green button "+ নতুন বিক্রি" (New Sale), raised above the bar
- Top bar: shop name on the left, language toggle (বাং / EN) on the right

## Screen 1: Home dashboard
- Greeting "নমস্কার" and today's date
- Three big cards, stacked:
  1. আজ রিফিল ডিউ (orange)
  2. আসছে ৭ দিনে (green)
  3. দেরি হয়ে গেছে (red)
- Each card shows a count badge and its rows. Each row: customer name (bold), medicine, refill date, and two buttons: "WhatsApp পাঠান" (green) and "কল করুন" (outline)
- Empty state: friendly text "আজ কোনো রিফিল বাকি নেই"

## Screen 2: New Sale (3 steps, progress dots on top)
### Step 1: Customer
- One big phone number field (numeric keypad). Typing finds an existing customer instantly and shows their name with a tick.
- If not found, show a name field and the message "নতুন কাস্টমার". Name is required; age, address, notes are optional and hidden under "আরও তথ্য".
- Checkbox: "রিমাইন্ডার মেসেজ পাঠানোর সম্মতি আছে" (default on, must be confirmed by the shopkeeper)
- Button: "পরের ধাপ"
### Step 2: Medicines
- Medicine name field with autosuggest from past entries
- Days supply chips: 7, 15, 30, 60, 90, and "নিজে লিখুন"
- Toggle "রেগুলার ওষুধ" and, when on, time chips: সকাল, দুপুর, রাত (multi-select) plus the daily reminder switch
- "+ আরেকটা ওষুধ যোগ করুন" to add more
- If the customer has a past sale, a "আগের মতোই দিন" button repeats it in one tap
### Step 3: Confirm
- Summary card: customer, medicines, and the auto-calculated next refill date for each (editable by tapping the date)
- Big green button "সেভ করুন"
- After save: success tick, then offer "WhatsApp-এ সম্মতি/নিশ্চিতকরণ পাঠান" (optional) and "হোমে ফিরুন"

## Screen 3: Customers
- Search bar at top (name or phone)
- List: name, phone, next refill date with status color dot
- Plus button (bottom right) to register a customer without a sale
- Tapping a customer opens the profile: details, purchase history, buttons for WhatsApp, Call, and "নতুন বিক্রি"

## Screen 4: Settings
- Shop info, reminder days before refill (default 3), message templates (Bengali/English) with placeholders, language, export CSV, backup, privacy policy

## Customer page /t/:token (no login)
- Very simple, one screen: shop name, medicine name, big green button "আমি আজকের ওষুধ খেয়েছি", and a small "আর মেসেজ চাই না" link

## Behavior and feedback
- Every save shows a short success toast in Bengali
- Show undo for deletes and edits
- Works offline; show a small "অফলাইন" badge and sync automatically when online
- First launch: 3-step intro (customer add, sale, reminders), skippable
- Loading uses skeleton cards, not spinners

## Accessibility
- Contrast ratio 4.5:1 or better
- Support larger system font sizes
- Icons always have text labels
- Haptic feedback on main actions where supported
```
