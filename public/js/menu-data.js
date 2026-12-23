/* ==========================================================================
   ملف بيانات المنيو الرقمي — "كشري شيخ البلد" (مطوبس، كفر الشيخ)
   Koshary Sheikh El Balad Digital Menu Data File — Bilingual (AR / EN)
   ==========================================================================
   الموقع: https://maps.app.goo.gl/zT4Y1WDLoo1xx9Jh8
   الإحداثيات: 31.2961766, 30.5252127 — مطوبس، كفر الشيخ 33625، مصر
   Plus Code: 7GWG+F3
   التليفون / واتساب: 01062597762
   المواعيد: مفتوح على مدار الساعة (24 ساعة)

   ملاحظة: الأسعار متروكة null لعدم اختراع أي سعر؛ عدّلها بسهولة من /admin.html
   أو مباشرة في هذا الملف. الصور المستخدمة صور تقريبية عادية لكل صنف.
   ========================================================================== */

window.RESTAURANT_INFO = {
  name: {
    ar: "كشري شيخ البلد",
    en: "Koshary Sheikh El Balad"
  },
  activity: {
    ar: "مطعم كشري وطواجن وسندوتشات",
    en: "Egyptian Koshary, Tajines & Sandwiches"
  },
  address: {
    ar: "مطوبس، كفر الشيخ 33625، مصر",
    en: "Metoubes, Kafr El Sheikh 33625, Egypt"
  },
  shortAddress: {
    ar: "مطوبس، كفر الشيخ",
    en: "Metoubes, Kafr El Sheikh"
  },
  plusCode: "7GWG+F3",
  coordinates: {
    lat: 31.2961766,
    lng: 30.5252127
  },
  phone: "01062597762",
  whatsappNumber: "201062597762",
  hours: {
    ar: "مفتوح على مدار الساعة",
    en: "Open 24 Hours"
  },
  services: {
    ar: "صالة · تيك أواي · توصيل",
    en: "Dine-in · Takeaway · Delivery"
  },
  mapsUrl: "https://maps.app.goo.gl/zT4Y1WDLoo1xx9Jh8",
  menuUrl: "https://ais-pre-y3deff3bazlxoe37ijr7cl-754002624174.europe-west2.run.app",
  heroImage: "./images/hero-koshary.webp",
  currency: {
    ar: "ج.م",
    en: "EGP"
  },
  missingPrice: {
    ar: "[السعر]",
    en: "[Price]"
  },
  missingImage: {
    ar: "[صورة الطبق]",
    en: "[Dish Photo]"
  },
  missingPhone: {
    ar: "[رقم التليفون]",
    en: "[Phone Number]"
  }
};

/* تصنيفات المنيو */
window.MENU_CATEGORIES = [
  { id: "all", label: { ar: "الكل", en: "All" } },
  { id: "koshary", label: { ar: "الكشري", en: "Koshary" } },
  { id: "bechamel", label: { ar: "مكرونة بشاميل", en: "Bechamel Pasta" } },
  { id: "tajines", label: { ar: "طواجن", en: "Tajines" } },
  { id: "sandwiches", label: { ar: "سندوتشات", en: "Sandwiches" } },
  { id: "hawawshi", label: { ar: "حواوشي", en: "Hawawshi" } },
  { id: "crepes", label: { ar: "الكريب", en: "Crepes" } },
  { id: "addons", label: { ar: "إضافات", en: "Add-ons" } },
  { id: "drinks", label: { ar: "المشروبات", en: "Drinks" } },
  { id: "desserts", label: { ar: "الحلو", en: "Desserts" } }
];

/* الأصناف مع صور تقريبية عادية لكل قسم */
window.MENU_ITEMS = [
  /* ---------- 1. الكشري ---------- */
  {
    id: "k-small",
    category: "koshary",
    available: true,
    name: { ar: "كشري صغير", en: "Small Koshary" },
    description: { ar: "طبق كشري مصري طازة بالصلصة والبصل المحمر.", en: "Fresh Egyptian koshary with tomato sauce and crispy onions." },
    price: null,
    image: "./images/koshary-classic.webp",
    imageAlt: { ar: "طبق كشري صغير", en: "Small koshary bowl" }
  },
  {
    id: "k-medium",
    category: "koshary",
    available: true,
    name: { ar: "كشري وسط", en: "Medium Koshary" },
    description: { ar: "حجم وسط مع الصلصة والدقة والشطة والبصل المقرمش.", en: "Medium bowl served with salsa, daqqa, shatta, and crispy onions." },
    price: null,
    image: "./images/koshary-classic.webp",
    imageAlt: { ar: "طبق كشري وسط", en: "Medium koshary bowl" }
  },
  {
    id: "k-large",
    category: "koshary",
    available: true,
    name: { ar: "كشري كبير", en: "Large Koshary" },
    description: { ar: "حجم كبير يشبّع مع كل الإضافات الأساسية.", en: "Large filling bowl with classic sauces and crispy onions." },
    price: null,
    image: "./images/hero-koshary.webp",
    imageAlt: { ar: "طبق كشري كبير", en: "Large koshary bowl" }
  },
  {
    id: "k-family",
    category: "koshary",
    available: true,
    name: { ar: "علبة كشري عائلي", en: "Family Koshary Box" },
    description: { ar: "حجم عائلي مناسب للمشاركة مع علب صلصة ودقة وشطة.", en: "Family-size box for sharing with extra sauces." },
    price: null,
    image: "./images/hero-koshary.webp",
    imageAlt: { ar: "علبة كشري عائلي", en: "Family koshary box" }
  },

  /* ---------- 2. مكرونة بشاميل ---------- */
  {
    id: "b-meat",
    category: "bechamel",
    available: true,
    name: { ar: "مكرونة بشاميل لحمة مفرومة", en: "Bechamel Pasta (Minced Meat)" },
    description: { ar: "صينية مكرونة بشاميل باللحمة المفرومة المتبّلة.", en: "Baked pasta with creamy bechamel and spiced minced meat." },
    price: null,
    image: "./images/bechamel.webp",
    imageAlt: { ar: "مكرونة بشاميل باللحمة", en: "Bechamel pasta with minced meat" }
  },
  {
    id: "b-chicken",
    category: "bechamel",
    available: true,
    name: { ar: "مكرونة بشاميل فراخ", en: "Bechamel Pasta (Chicken)" },
    description: { ar: "مكرونة بشاميل بقطع الفراخ المتبّلة.", en: "Baked pasta with creamy bechamel and seasoned chicken." },
    price: null,
    image: "./images/bechamel.webp",
    imageAlt: { ar: "مكرونة بشاميل بالفراخ", en: "Bechamel pasta with chicken" }
  },

  /* ---------- 3. طواجن ---------- */
  {
    id: "t-meat",
    category: "tajines",
    available: true,
    name: { ar: "طاجن لحمة مفرومة", en: "Minced Meat Tajine" },
    description: { ar: "طاجن مكرونة باللحمة المفرومة والصلصة في الفرن.", en: "Oven-baked pasta tajine with seasoned minced meat." },
    price: null,
    image: "./images/koshary-meat.webp",
    imageAlt: { ar: "طاجن لحمة مفرومة", en: "Minced meat tajine" }
  },
  {
    id: "t-chicken",
    category: "tajines",
    available: true,
    name: { ar: "طاجن فراخ", en: "Chicken Tajine" },
    description: { ar: "طاجن مكرونة بقطع الفراخ المتبّلة والصلصة.", en: "Oven-baked pasta tajine with seasoned chicken." },
    price: null,
    image: "./images/koshary-meat.webp",
    imageAlt: { ar: "طاجن فراخ", en: "Chicken tajine" }
  },
  {
    id: "t-sausage",
    category: "tajines",
    available: true,
    name: { ar: "طاجن سجق", en: "Sausage Tajine" },
    description: { ar: "طاجن مكرونة بالسجق الشرقي المتبّل.", en: "Oven-baked pasta tajine with spiced Egyptian sausage." },
    price: null,
    image: "./images/koshary-meat.webp",
    imageAlt: { ar: "طاجن سجق", en: "Sausage tajine" }
  },
  {
    id: "t-liver",
    category: "tajines",
    available: true,
    name: { ar: "طاجن كبدة", en: "Liver Tajine" },
    description: { ar: "طاجن مكرونة بالكبدة المتبّلة في الفرن.", en: "Oven-baked pasta tajine with seasoned liver." },
    price: null,
    image: "./images/koshary-meat.webp",
    imageAlt: { ar: "طاجن كبدة", en: "Liver tajine" }
  },

  /* ---------- 4. سندوتشات ---------- */
  {
    id: "s-liver",
    category: "sandwiches",
    available: true,
    name: { ar: "سندوتش كبدة", en: "Liver Sandwich" },
    description: { ar: "كبدة متبّلة بالثوم والفلفل في عيش طازة.", en: "Seasoned liver sandwich in fresh bread." },
    price: null,
    image: "./images/sandwiches.webp",
    imageAlt: { ar: "سندوتش كبدة", en: "Liver sandwich" }
  },
  {
    id: "s-sausage",
    category: "sandwiches",
    available: true,
    name: { ar: "سندوتش سجق", en: "Sausage Sandwich" },
    description: { ar: "سجق شرقي متبّل مع فلفل وبصل.", en: "Spiced Egyptian sausage sandwich." },
    price: null,
    image: "./images/sandwiches.webp",
    imageAlt: { ar: "سندوتش سجق", en: "Sausage sandwich" }
  },
  {
    id: "s-fries",
    category: "sandwiches",
    available: true,
    name: { ar: "سندوتش بطاطس", en: "Fries Sandwich" },
    description: { ar: "بطاطس مقرمشة ساخنة.", en: "Hot crispy fries sandwich." },
    price: null,
    image: "./images/sandwiches.webp",
    imageAlt: { ar: "سندوتش بطاطس", en: "Fries sandwich" }
  },

  /* ---------- 5. حواوشي ---------- */
  {
    id: "h-meat",
    category: "hawawshi",
    available: true,
    name: { ar: "حواوشي لحمة", en: "Meat Hawawshi" },
    description: { ar: "حواوشي بلدي باللحمة المفرومة المتبّلة.", en: "Traditional Egyptian spiced meat hawawshi." },
    price: null,
    image: "./images/hawawshi.webp",
    imageAlt: { ar: "حواوشي لحمة", en: "Meat hawawshi" }
  },
  {
    id: "h-sausage",
    category: "hawawshi",
    available: true,
    name: { ar: "حواوشي سجق", en: "Sausage Hawawshi" },
    description: { ar: "حواوشي مقرمش بالسجق الشرقي.", en: "Crispy spiced sausage hawawshi." },
    price: null,
    image: "./images/hawawshi.webp",
    imageAlt: { ar: "حواوشي سجق", en: "Sausage hawawshi" }
  },

  /* ---------- 6. الكريب ---------- */
  {
    id: "c-chicken",
    category: "crepes",
    available: true,
    name: { ar: "كريب فراخ / بانيه", en: "Chicken / Pane Crepe" },
    description: { ar: "كريب بحشوة قطع فراخ مقرمشة وجبنة.", en: "Savory crispy chicken crepe with melted cheese." },
    price: null,
    image: "./images/crepe.webp",
    imageAlt: { ar: "كريب فراخ", en: "Chicken crepe" }
  },
  {
    id: "c-meat",
    category: "crepes",
    available: true,
    name: { ar: "كريب كبدة / سجق", en: "Liver / Sausage Crepe" },
    description: { ar: "كريب شرقي ساخن بالخلطة.", en: "Hot savory Egyptian liver or sausage crepe." },
    price: null,
    image: "./images/crepe.webp",
    imageAlt: { ar: "كريب كبدة أو سجق", en: "Liver or sausage crepe" }
  },
  {
    id: "c-fries",
    category: "crepes",
    available: true,
    name: { ar: "كريب بطاطس", en: "Fries Crepe" },
    description: { ar: "كريب بطاطس مقرمشة مع الصوصات.", en: "Crispy fries crepe with sauces." },
    price: null,
    image: "./images/crepe.webp",
    imageAlt: { ar: "كريب بطاطس", en: "Fries crepe" }
  },

  /* ---------- 7. إضافات ---------- */
  {
    id: "a-onions",
    category: "addons",
    available: true,
    name: { ar: "بصل محمر", en: "Crispy Fried Onions" },
    description: { ar: "إضافة بصل ذهبي مقرمش.", en: "Extra golden crispy onions." },
    price: null,
    image: "./images/koshary-addons.webp",
    imageAlt: { ar: "إضافات الكشري", en: "Koshary toppings and sauces" }
  },
  {
    id: "a-salsa",
    category: "addons",
    available: true,
    name: { ar: "صلصة إضافية", en: "Extra Tomato Salsa" },
    description: { ar: "علبة صلصة طماطم متسبكة.", en: "Side cup of spiced tomato salsa." },
    price: null,
    image: "./images/koshary-addons.webp",
    imageAlt: { ar: "صلصة إضافية", en: "Extra tomato salsa" }
  },
  {
    id: "a-chickpeas",
    category: "addons",
    available: true,
    name: { ar: "حمص إضافي", en: "Extra Chickpeas" },
    description: { ar: "علبة حمص مسلوق ومتبّل.", en: "Side cup of seasoned chickpeas." },
    price: null,
    image: "./images/koshary-addons.webp",
    imageAlt: { ar: "حمص إضافي", en: "Extra chickpeas" }
  },
  {
    id: "a-daqqa",
    category: "addons",
    available: true,
    name: { ar: "دقة وشطة", en: "Daqqa & Shatta" },
    description: { ar: "دقة خل بالثوم وشطة زيت.", en: "Garlic vinegar daqqa and chili oil." },
    price: null,
    image: "./images/koshary-addons.webp",
    imageAlt: { ar: "دقة وشطة", en: "Daqqa and shatta" }
  },

  /* ---------- 8. المشروبات ---------- */
  {
    id: "d-water",
    category: "drinks",
    available: true,
    name: { ar: "مياه معدنية", en: "Bottled Water" },
    description: { ar: "زجاجة مياه باردة.", en: "Chilled mineral water." },
    price: null,
    image: "./images/drinks.webp",
    imageAlt: { ar: "مياه معدنية باردة", en: "Chilled bottled water" }
  },
  {
    id: "d-soda",
    category: "drinks",
    available: true,
    name: { ar: "مشروب غازي", en: "Soft Drink" },
    description: { ar: "مشروبات غازية باردة حسب المتاح.", en: "Chilled soft drinks." },
    price: null,
    image: "./images/drinks.webp",
    imageAlt: { ar: "مشروبات غازية باردة", en: "Chilled soft drinks" }
  },

  /* ---------- 9. الحلو ---------- */
  {
    id: "ds-roz",
    category: "desserts",
    available: true,
    name: { ar: "أرز بلبن", en: "Rice Pudding" },
    description: { ar: "أرز بلبن كريمي طازة.", en: "Creamy Egyptian rice pudding." },
    price: null,
    image: "./images/rice-pudding.webp",
    imageAlt: { ar: "طبق أرز بلبن", en: "Rice pudding" }
  },
  {
    id: "ds-roz-oven",
    category: "desserts",
    available: true,
    name: { ar: "أرز بلبن فرن", en: "Baked Rice Pudding" },
    description: { ar: "أرز بلبن في الفرن بوش محمر.", en: "Oven-baked rice pudding with golden top." },
    price: null,
    image: "./images/rice-pudding.webp",
    imageAlt: { ar: "أرز بلبن فرن", en: "Baked rice pudding" }
  },
  {
    id: "ds-jelly",
    category: "desserts",
    available: true,
    name: { ar: "جيلي", en: "Jelly" },
    description: { ar: "تحلية جيلي باردة.", en: "Chilled fruit jelly cup." },
    price: null,
    image: "./images/jelly.webp",
    imageAlt: { ar: "كوب جيلي فراولة", en: "Chilled strawberry jelly cup" }
  }
];
