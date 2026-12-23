/* ==========================================================================
   سكربت لوحة التحكم المستقلة — "كشري شيخ البلد" (/admin.html)
   Standalone Admin Control Panel — Syncs Live with Customer Menu via v5 Keys
   ========================================================================== */

(function () {
  "use strict";

  const DEFAULT_INFO = deepClone(window.RESTAURANT_INFO || {});
  const DEFAULT_CATEGORIES = deepClone(Array.isArray(window.MENU_CATEGORIES) ? window.MENU_CATEGORIES : []);
  const DEFAULT_ITEMS = deepClone(Array.isArray(window.MENU_ITEMS) ? window.MENU_ITEMS : []);

  /* نفس مفاتيح التخزين المستخدمة في صفحة المنيو (app.js) */
  const LANG_KEY = "koshary_sheikh_lang_v5";
  const CART_KEY = "koshary_sheikh_cart_v5";
  const STORE_KEY = "koshary_sheikh_store_v5";

  function deepClone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  let lang = loadLang();
  let store = loadStore();
  let activeTab = "products";
  let adminSearch = "";
  let adminCatFilter = "all";
  let editingImageData = "";
  let pendingDeleteItemId = null;
  let pendingDeleteCatId = null;
  let qrPreset = "menu";
  let toastTimer = null;

  const UI = {
    ar: {
      pageTitle: (name) => `لوحة تحكم ${name}`,
      pageSubtitle: "إدارة المنتجات، الأسعار، التصنيفات وبيانات المطعم — التغييرات تظهر فورًا في المنيو.",
      langLabel: "EN",
      langAria: "Switch language to English",
      viewMenu: "عرض المنيو",
      tabProducts: "المنتجات",
      tabCategories: "التصنيفات",
      tabInfo: "بيانات المطعم",
      tabQr: "باركود المنيو",
      tabBackup: "التصدير والنسخ",
      statsHtml: (total, avail, unavail, cats) =>
        `إجمالي الأصناف: <strong>${total}</strong> · المتاح: <strong>${avail}</strong> · المخفي: <strong>${unavail}</strong> · التصنيفات: <strong>${cats}</strong>`,
      btnAddProduct: "+ إضافة منتج جديد",
      formAddTitle: "إضافة منتج جديد",
      formEditTitle: "تعديل المنتج",
      cancel: "إلغاء",
      lblNameAr: "اسم الصنف (بالعربي) *",
      lblNameEn: "اسم الصنف (بالإنجليزي)",
      lblCat: "التصنيف *",
      lblPrice: "السعر (اختياري — اتركه فارغًا ليظهر [السعر])",
      lblDescAr: "الوصف (بالعربي)",
      lblDescEn: "الوصف (بالإنجليزي)",
      lblImage: "صورة الطبق (رفع من جهازك أو رابط / مسار صورة)",
      lblUploadImg: "رفع صورة",
      clearImg: "إزالة الصورة",
      noImg: "بدون صورة",
      lblAvailable: "المنتج متاح للطلب حاليًا",
      saveProduct: "حفظ المنتج",
      searchProducts: "ابحث في المنتجات...",
      allCats: "كل التصنيفات",
      emptyProducts: "لا توجد منتجات مطابقة للبحث.",
      statusOn: "متاح",
      statusOff: "غير متاح",
      actHide: "إخفاء",
      actShow: "إتاحة",
      actEdit: "تعديل",
      actDup: "نسخ",
      actDelete: "حذف",
      actConfirmDelete: "تأكيد الحذف",
      errProdName: "من فضلك اكتب اسم الصنف بالعربي.",
      errProdCat: "من فضلك اختر تصنيفًا للصنف.",
      catFormTitle: "إضافة تصنيف جديد",
      lblCatAr: "اسم التصنيف (بالعربي) *",
      lblCatEn: "اسم التصنيف (بالإنجليزي)",
      btnAddCat: "+ إضافة التصنيف",
      errCatName: "من فضلك اكتب اسم التصنيف بالعربي.",
      catItemsCount: (n) => `${n} صنف`,
      catDefaultBadge: "تصنيف أساسي",
      infoFormTitle: "بيانات المطعم والتواصل",
      lblInfoNameAr: "اسم المطعم (بالعربي) *",
      lblInfoNameEn: "اسم المطعم (بالإنجليزي)",
      lblInfoPhone: "رقم التليفون للاتصال",
      lblInfoWhatsapp: "رقم الواتساب (بالصيغة الدولية بدون +)",
      lblInfoHoursAr: "المواعيد (بالعربي)",
      lblInfoHoursEn: "المواعيد (بالإنجليزي)",
      lblInfoShortAddrAr: "عنوان مختصر (بالعربي)",
      lblInfoShortAddrEn: "عنوان مختصر (بالإنجليزي)",
      lblInfoAddrAr: "العنوان الكامل (بالعربي)",
      lblInfoAddrEn: "العنوان الكامل (بالإنجليزي)",
      lblInfoServicesAr: "الخدمات (بالعربي)",
      lblInfoServicesEn: "الخدمات (بالإنجليزي)",
      lblInfoPlusCode: "Plus Code",
      lblInfoMapsUrl: "رابط خرائط جوجل",
      lblInfoMenuUrl: "رابط المنيو (للباركود المجمع)",
      btnSaveInfo: "حفظ بيانات المطعم",
      qrAdminTitle: "توليد باركود QR للمنيو",
      qrAdminDesc: "اختر نوع الباركود أو اكتب رابط موقعك النهائي، ثم حمّل كارت جاهز للطباعة على الترابيزات أو الكاونتر أو الإعلانات.",
      qrPresetMenu: "باركود المنيو المجمع",
      qrPresetWhatsapp: "واتساب مباشر",
      qrPresetMaps: "خرائط جوجل",
      qrPresetOrigin: "رابط الصفحة الحالية",
      lblQrUrl: "الرابط داخل الباركود",
      qrDownloadCard: "تحميل كارت الطباعة (PNG)",
      qrDownloadPng: "تحميل الباركود فقط (PNG)",
      qrDownloadSvg: "تحميل SVG",
      qrPrint: "طباعة الكارت",
      qrCopy: "نسخ الرابط",
      qrBadgeMenu: "امسح الكود لفتح المنيو",
      qrSubMenu: "تصفح الأصناف واطلب عبر واتساب مباشرة",
      qrBadgeWa: "امسح الكود للتواصل واتساب",
      qrSubWa: "اطلب الأوردر مباشرة على الواتساب",
      qrBadgeMaps: "امسح الكود لموقع المطعم",
      qrSubMaps: "افتح الاتجاهات على خرائط جوجل",
      toastQrCopied: "تم نسخ الرابط بنجاح",
      toastQrSaved: "تم تحميل صورة الباركود",
      bkJsTitle: "تحميل ملف menu-data.js",
      bkJsDesc: "نزّل الملف بعد التعديل واستبدل به js/menu-data.js على الاستضافة عشان كل الزوار يشوفوا التعديلات الجديدة.",
      btnDownloadJs: "تحميل menu-data.js",
      bkExportTitle: "تصدير نسخة احتياطية (JSON)",
      bkExportDesc: "احفظ نسخة من جميع المنتجات والتصنيفات وبيانات المطعم في ملف JSON على جهازك.",
      btnExportJson: "تصدير JSON",
      bkImportTitle: "استيراد نسخة احتياطية (JSON)",
      bkImportDesc: "ارفع ملف JSON محفوظ سابقًا لاسترجاع المنيو بالكامل خلال ثوانٍ.",
      lblImportJson: "اختيار ملف JSON",
      bkResetTitle: "استعادة البيانات الأصلية",
      bkResetDesc: "إلغاء جميع التعديلات المحفوظة في المتصفح والرجوع للبيانات الافتراضية للمنيو.",
      btnReset: "استعادة الافتراضي",
      btnResetConfirm: "تأكيد الاستعادة",
      toastSaved: "تم حفظ التعديلات وتحديث المنيو",
      toastAdded: "تمت إضافة المنتج",
      toastDeleted: "تم حذف المنتج",
      toastDup: "تم نسخ المنتج",
      toastToggledOn: "تمت إتاحة المنتج",
      toastToggledOff: "تم إخفاء المنتج",
      toastCatAdded: "تمت إضافة التصنيف",
      toastCatDeleted: "تم حذف التصنيف",
      toastInfoSaved: "تم حفظ بيانات المطعم",
      toastImgReady: "تم تجهيز الصورة وضغطها",
      toastImgError: "تعذر قراءة ملف الصورة",
      toastStorageFull: "مساحة المتصفح ممتلئة — جرب صورة أصغر أو رابط صورة",
      toastExported: "تم تنزيل النسخة الاحتياطية",
      toastJsReady: "تم تحميل ملف menu-data.js",
      toastImported: "تم استيراد النسخة الاحتياطية بنجاح",
      toastImportErr: "الملف غير صالح — تأكد أنه نسخة JSON صحيحة",
      toastReset: "تمت استعادة البيانات الأصلية"
    },
    en: {
      pageTitle: (name) => `${name} Admin Panel`,
      pageSubtitle: "Manage products, prices, categories, and restaurant info — updates sync live with the menu.",
      langLabel: "عربي",
      langAria: "التبديل إلى اللغة العربية",
      viewMenu: "View Menu",
      tabProducts: "Products",
      tabCategories: "Categories",
      tabInfo: "Restaurant Info",
      tabQr: "Menu QR",
      tabBackup: "Export & Backup",
      statsHtml: (total, avail, unavail, cats) =>
        `Total items: <strong>${total}</strong> · Available: <strong>${avail}</strong> · Hidden: <strong>${unavail}</strong> · Categories: <strong>${cats}</strong>`,
      btnAddProduct: "+ Add New Product",
      formAddTitle: "Add New Product",
      formEditTitle: "Edit Product",
      cancel: "Cancel",
      lblNameAr: "Dish Name (Arabic) *",
      lblNameEn: "Dish Name (English)",
      lblCat: "Category *",
      lblPrice: "Price (optional — leave blank to show [Price])",
      lblDescAr: "Description (Arabic)",
      lblDescEn: "Description (English)",
      lblImage: "Dish Photo (upload or URL / local path)",
      lblUploadImg: "Upload Photo",
      clearImg: "Remove Photo",
      noImg: "No photo",
      lblAvailable: "Available for ordering",
      saveProduct: "Save Product",
      searchProducts: "Search products...",
      allCats: "All Categories",
      emptyProducts: "No products match your filter.",
      statusOn: "Available",
      statusOff: "Hidden",
      actHide: "Hide",
      actShow: "Show",
      actEdit: "Edit",
      actDup: "Duplicate",
      actDelete: "Delete",
      actConfirmDelete: "Confirm Delete",
      errProdName: "Please enter the Arabic dish name.",
      errProdCat: "Please select a category.",
      catFormTitle: "Add New Category",
      lblCatAr: "Category Name (Arabic) *",
      lblCatEn: "Category Name (English)",
      btnAddCat: "+ Add Category",
      errCatName: "Please enter the Arabic category name.",
      catItemsCount: (n) => `${n} item${n === 1 ? "" : "s"}`,
      catDefaultBadge: "Core Category",
      infoFormTitle: "Restaurant & Contact Info",
      lblInfoNameAr: "Restaurant Name (Arabic) *",
      lblInfoNameEn: "Restaurant Name (English)",
      lblInfoPhone: "Phone Number",
      lblInfoWhatsapp: "WhatsApp Number (intl format without +)",
      lblInfoHoursAr: "Hours (Arabic)",
      lblInfoHoursEn: "Hours (English)",
      lblInfoShortAddrAr: "Short Address (Arabic)",
      lblInfoShortAddrEn: "Short Address (English)",
      lblInfoAddrAr: "Full Address (Arabic)",
      lblInfoAddrEn: "Full Address (English)",
      lblInfoServicesAr: "Services (Arabic)",
      lblInfoServicesEn: "Services (English)",
      lblInfoPlusCode: "Plus Code",
      lblInfoMapsUrl: "Google Maps URL",
      lblInfoMenuUrl: "Menu URL (for QR Code)",
      btnSaveInfo: "Save Restaurant Info",
      qrAdminTitle: "Generate Menu QR Code",
      qrAdminDesc: "Pick a QR preset or paste your custom domain, then download a print-ready card for tables, counters, or flyers.",
      qrPresetMenu: "Unified Menu QR",
      qrPresetWhatsapp: "Direct WhatsApp",
      qrPresetMaps: "Google Maps",
      qrPresetOrigin: "Current Page URL",
      lblQrUrl: "URL Inside QR Code",
      qrDownloadCard: "Download Print Card (PNG)",
      qrDownloadPng: "Download QR Only (PNG)",
      qrDownloadSvg: "Download SVG",
      qrPrint: "Print Card",
      qrCopy: "Copy Link",
      qrBadgeMenu: "Scan to Open Menu",
      qrSubMenu: "Browse dishes and order via WhatsApp",
      qrBadgeWa: "Scan for WhatsApp",
      qrSubWa: "Send your order directly on WhatsApp",
      qrBadgeMaps: "Scan for Directions",
      qrSubMaps: "Open restaurant location on Google Maps",
      toastQrCopied: "Link copied",
      toastQrSaved: "QR image downloaded",
      bkJsTitle: "Download menu-data.js",
      bkJsDesc: "Download this file after editing and replace js/menu-data.js on your hosting so all visitors see your changes.",
      btnDownloadJs: "Download menu-data.js",
      bkExportTitle: "Export Backup (JSON)",
      bkExportDesc: "Save a backup copy of all products, categories, and restaurant info as JSON.",
      btnExportJson: "Export JSON",
      bkImportTitle: "Import Backup (JSON)",
      bkImportDesc: "Upload a previously saved JSON backup to restore your menu instantly.",
      lblImportJson: "Choose JSON File",
      bkResetTitle: "Reset to Defaults",
      bkResetDesc: "Discard all browser changes and restore the original menu data.",
      btnReset: "Reset Defaults",
      btnResetConfirm: "Confirm Reset",
      toastSaved: "Changes saved and menu updated",
      toastAdded: "Product added",
      toastDeleted: "Product deleted",
      toastDup: "Product duplicated",
      toastToggledOn: "Product is now available",
      toastToggledOff: "Product hidden from menu",
      toastCatAdded: "Category added",
      toastCatDeleted: "Category deleted",
      toastInfoSaved: "Restaurant info saved",
      toastImgReady: "Photo resized and ready",
      toastImgError: "Could not read image file",
      toastStorageFull: "Browser storage is full — try a smaller photo or URL",
      toastExported: "Backup JSON downloaded",
      toastJsReady: "menu-data.js downloaded",
      toastImported: "Backup imported successfully",
      toastImportErr: "Invalid JSON backup file",
      toastReset: "Original defaults restored"
    }
  };

  /* مراجع العناصر */
  const htmlEl = document.documentElement;
  const pageTitleEl = document.getElementById("admin-page-title");
  const pageSubtitleEl = document.getElementById("admin-page-subtitle");
  const langBtn = document.getElementById("admin-lang-btn");
  const langLabel = document.getElementById("admin-lang-label");
  const viewMenuLabel = document.getElementById("view-menu-label");

  const tabButtons = document.querySelectorAll(".admin-tab");
  const tabBtnProducts = document.getElementById("tab-btn-products");
  const tabBtnCategories = document.getElementById("tab-btn-categories");
  const tabBtnInfo = document.getElementById("tab-btn-info");
  const tabBtnQr = document.getElementById("tab-btn-qr");
  const tabBtnBackup = document.getElementById("tab-btn-backup");

  const paneProducts = document.getElementById("pane-products");
  const paneCategories = document.getElementById("pane-categories");
  const paneInfo = document.getElementById("pane-info");
  const paneQr = document.getElementById("pane-qr");
  const paneBackup = document.getElementById("pane-backup");

  const statsEl = document.getElementById("admin-stats");
  const btnShowAddForm = document.getElementById("btn-show-add-form");
  const productForm = document.getElementById("product-form");
  const productFormTitle = document.getElementById("product-form-title");
  const btnCancelProduct = document.getElementById("btn-cancel-product");
  const btnCancelProduct2 = document.getElementById("btn-cancel-product-2");
  const prodIdInput = document.getElementById("prod-id");
  const prodNameArInput = document.getElementById("prod-name-ar");
  const prodNameEnInput = document.getElementById("prod-name-en");
  const prodCategorySelect = document.getElementById("prod-category");
  const prodPriceInput = document.getElementById("prod-price");
  const prodDescArInput = document.getElementById("prod-desc-ar");
  const prodDescEnInput = document.getElementById("prod-desc-en");
  const prodImgPreview = document.getElementById("prod-img-preview");
  const prodImgFile = document.getElementById("prod-img-file");
  const prodImgUrl = document.getElementById("prod-img-url");
  const btnClearImg = document.getElementById("btn-clear-img");
  const prodAvailableInput = document.getElementById("prod-available");
  const productFormError = document.getElementById("product-form-error");
  const btnSaveProduct = document.getElementById("btn-save-product");

  const adminSearchInput = document.getElementById("admin-search-input");
  const adminFilterCat = document.getElementById("admin-filter-cat");
  const adminProductList = document.getElementById("admin-product-list");

  const categoryForm = document.getElementById("category-form");
  const catFormTitle = document.getElementById("cat-form-title");
  const catLabelArInput = document.getElementById("cat-label-ar");
  const catLabelEnInput = document.getElementById("cat-label-en");
  const catFormError = document.getElementById("cat-form-error");
  const btnAddCategory = document.getElementById("btn-add-category");
  const adminCatList = document.getElementById("admin-cat-list");

  const infoForm = document.getElementById("info-form");
  const infoFormTitle = document.getElementById("info-form-title");
  const infoNameAr = document.getElementById("info-name-ar");
  const infoNameEn = document.getElementById("info-name-en");
  const infoPhone = document.getElementById("info-phone");
  const infoWhatsapp = document.getElementById("info-whatsapp");
  const infoHoursAr = document.getElementById("info-hours-ar");
  const infoHoursEn = document.getElementById("info-hours-en");
  const infoShortAddrAr = document.getElementById("info-short-addr-ar");
  const infoShortAddrEn = document.getElementById("info-short-addr-en");
  const infoAddrAr = document.getElementById("info-addr-ar");
  const infoAddrEn = document.getElementById("info-addr-en");
  const infoServicesAr = document.getElementById("info-services-ar");
  const infoServicesEn = document.getElementById("info-services-en");
  const infoPlusCode = document.getElementById("info-plus-code");
  const infoMapsUrl = document.getElementById("info-maps-url");
  const infoMenuUrl = document.getElementById("info-menu-url");
  const btnSaveInfo = document.getElementById("btn-save-info");

  const qrPresetButtons = document.querySelectorAll(".qr-preset-btn");
  const qrTargetUrlInput = document.getElementById("qr-target-url");
  const adminQrDownloadCard = document.getElementById("admin-qr-download-card");
  const adminQrDownloadPng = document.getElementById("admin-qr-download-png");
  const adminQrDownloadSvg = document.getElementById("admin-qr-download-svg");
  const adminQrPrint = document.getElementById("admin-qr-print");
  const adminQrCopy = document.getElementById("admin-qr-copy");
  const adminQrBrand = document.getElementById("admin-qr-brand");
  const adminQrBadge = document.getElementById("admin-qr-badge");
  const adminQrSub = document.getElementById("admin-qr-sub");
  const adminQrSvg = document.getElementById("admin-qr-svg");
  const adminQrPhone = document.getElementById("admin-qr-phone");
  const adminQrInfo = document.getElementById("admin-qr-info");
  const adminQrUrlText = document.getElementById("admin-qr-url-text");

  const btnDownloadJs = document.getElementById("btn-download-js");
  const btnExportJson = document.getElementById("btn-export-json");
  const inputImportJson = document.getElementById("input-import-json");
  const btnResetStore = document.getElementById("btn-reset-store");
  const btnResetConfirm = document.getElementById("btn-reset-confirm");
  const btnResetCancel = document.getElementById("btn-reset-cancel");

  const toastEl = document.getElementById("toast");

  /* ---------- دوال مساعدة ---------- */

  function t() {
    return UI[lang];
  }

  function loc(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.ar || obj.en || "";
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  function loadLang() {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.info && Array.isArray(parsed.categories) && Array.isArray(parsed.items)) {
          return {
            info: { ...DEFAULT_INFO, ...parsed.info },
            categories: parsed.categories,
            items: parsed.items.map((it) => ({ ...it, available: it.available !== false }))
          };
        }
      }
    } catch {
      /* استخدام البيانات الافتراضية */
    }
    return {
      info: deepClone(DEFAULT_INFO),
      categories: deepClone(DEFAULT_CATEGORIES),
      items: deepClone(DEFAULT_ITEMS).map((it) => ({ ...it, available: it.available !== false }))
    };
  }

  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      return true;
    } catch {
      showToast(t().toastStorageFull);
      return false;
    }
  }

  /* حذف صنف محذوف أو مخفي من سلة العميل تلقائيًا */
  function removeItemFromSavedCart(itemId) {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return;
      const cart = JSON.parse(raw);
      if (cart && typeof cart === "object" && Object.prototype.hasOwnProperty.call(cart, itemId)) {
        delete cart[itemId];
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      }
    } catch {
      /* تجاهل */
    }
  }

  function slugify(str) {
    const cleaned = String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned || "id";
  }

  function formatPrice(price) {
    if (typeof price === "number" && Number.isFinite(price) && price > 0) {
      return `${price} ${loc(store.info.currency)}`;
    }
    return loc(store.info.missingPrice);
  }

  function getRealCategories() {
    return store.categories.filter((c) => c.id !== "all");
  }

  function getCategoryLabel(catId) {
    const found = store.categories.find((c) => c.id === catId);
    return found ? loc(found.label) : "";
  }

  /* ---------- تطبيق اللغة ---------- */

  function setLabelText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function applyLanguage() {
    const dict = t();
    const restName = loc(store.info.name);
    htmlEl.lang = lang;
    htmlEl.dir = lang === "ar" ? "rtl" : "ltr";

    document.title = dict.pageTitle(restName);
    pageTitleEl.textContent = dict.pageTitle(restName);
    pageSubtitleEl.textContent = dict.pageSubtitle;
    langLabel.textContent = dict.langLabel;
    langBtn.setAttribute("aria-label", dict.langAria);
    viewMenuLabel.textContent = dict.viewMenu;

    tabBtnProducts.textContent = dict.tabProducts;
    tabBtnCategories.textContent = dict.tabCategories;
    tabBtnInfo.textContent = dict.tabInfo;
    if (tabBtnQr) tabBtnQr.textContent = dict.tabQr;
    tabBtnBackup.textContent = dict.tabBackup;

    btnShowAddForm.textContent = dict.btnAddProduct;
    productFormTitle.textContent = prodIdInput.value ? dict.formEditTitle : dict.formAddTitle;
    btnCancelProduct.textContent = dict.cancel;
    btnCancelProduct2.textContent = dict.cancel;

    setLabelText("lbl-prod-name-ar", dict.lblNameAr);
    setLabelText("lbl-prod-name-en", dict.lblNameEn);
    setLabelText("lbl-prod-category", dict.lblCat);
    setLabelText("lbl-prod-price", dict.lblPrice);
    setLabelText("lbl-prod-desc-ar", dict.lblDescAr);
    setLabelText("lbl-prod-desc-en", dict.lblDescEn);
    setLabelText("lbl-prod-image", dict.lblImage);
    setLabelText("lbl-upload-img", dict.lblUploadImg);
    btnClearImg.textContent = dict.clearImg;
    setLabelText("lbl-prod-available", dict.lblAvailable);
    btnSaveProduct.textContent = dict.saveProduct;
    adminSearchInput.placeholder = dict.searchProducts;

    catFormTitle.textContent = dict.catFormTitle;
    setLabelText("lbl-cat-ar", dict.lblCatAr);
    setLabelText("lbl-cat-en", dict.lblCatEn);
    btnAddCategory.textContent = dict.btnAddCat;

    infoFormTitle.textContent = dict.infoFormTitle;
    setLabelText("lbl-info-name-ar", dict.lblInfoNameAr);
    setLabelText("lbl-info-name-en", dict.lblInfoNameEn);
    setLabelText("lbl-info-phone", dict.lblInfoPhone);
    setLabelText("lbl-info-whatsapp", dict.lblInfoWhatsapp);
    setLabelText("lbl-info-hours-ar", dict.lblInfoHoursAr);
    setLabelText("lbl-info-hours-en", dict.lblInfoHoursEn);
    setLabelText("lbl-info-short-addr-ar", dict.lblInfoShortAddrAr);
    setLabelText("lbl-info-short-addr-en", dict.lblInfoShortAddrEn);
    setLabelText("lbl-info-addr-ar", dict.lblInfoAddrAr);
    setLabelText("lbl-info-addr-en", dict.lblInfoAddrEn);
    setLabelText("lbl-info-services-ar", dict.lblInfoServicesAr);
    setLabelText("lbl-info-services-en", dict.lblInfoServicesEn);
    setLabelText("lbl-info-plus-code", dict.lblInfoPlusCode);
    setLabelText("lbl-info-maps-url", dict.lblInfoMapsUrl);
    setLabelText("lbl-info-menu-url", dict.lblInfoMenuUrl);
    btnSaveInfo.textContent = dict.btnSaveInfo;

    setLabelText("qr-admin-title", dict.qrAdminTitle);
    setLabelText("qr-admin-desc", dict.qrAdminDesc);
    setLabelText("qr-preset-menu", dict.qrPresetMenu);
    setLabelText("qr-preset-whatsapp", dict.qrPresetWhatsapp);
    setLabelText("qr-preset-maps", dict.qrPresetMaps);
    setLabelText("qr-preset-origin", dict.qrPresetOrigin);
    setLabelText("lbl-qr-url", dict.lblQrUrl);
    if (adminQrDownloadCard) adminQrDownloadCard.textContent = dict.qrDownloadCard;
    if (adminQrDownloadPng) adminQrDownloadPng.textContent = dict.qrDownloadPng;
    if (adminQrDownloadSvg) adminQrDownloadSvg.textContent = dict.qrDownloadSvg;
    if (adminQrPrint) adminQrPrint.textContent = dict.qrPrint;
    if (adminQrCopy) adminQrCopy.textContent = dict.qrCopy;

    setLabelText("bk-js-title", dict.bkJsTitle);
    setLabelText("bk-js-desc", dict.bkJsDesc);
    btnDownloadJs.textContent = dict.btnDownloadJs;
    setLabelText("bk-export-title", dict.bkExportTitle);
    setLabelText("bk-export-desc", dict.bkExportDesc);
    btnExportJson.textContent = dict.btnExportJson;
    setLabelText("bk-import-title", dict.bkImportTitle);
    setLabelText("bk-import-desc", dict.bkImportDesc);
    setLabelText("lbl-import-json", dict.lblImportJson);
    setLabelText("bk-reset-title", dict.bkResetTitle);
    setLabelText("bk-reset-desc", dict.bkResetDesc);
    btnResetStore.textContent = dict.btnReset;
    btnResetConfirm.textContent = dict.btnResetConfirm;
    btnResetCancel.textContent = dict.cancel;

    renderCategorySelects();
    renderStats();
    renderProducts();
    renderCategoriesList();
    renderImagePreview();
    fillInfoForm();
    syncQrPresetUrl(false);
    renderAdminQrPreview();
  }

  /* ---------- التبويبات ---------- */

  function switchTab(tab) {
    activeTab = tab;
    const map = {
      products: paneProducts,
      categories: paneCategories,
      info: paneInfo,
      qr: paneQr,
      backup: paneBackup
    };

    tabButtons.forEach((btn) => {
      const selected = btn.getAttribute("data-tab") === tab;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
    });

    Object.entries(map).forEach(([key, pane]) => {
      if (pane) pane.hidden = key !== tab;
    });

    if (tab === "info") fillInfoForm();
    if (tab === "categories") renderCategoriesList();
    if (tab === "qr") {
      syncQrPresetUrl(false);
      renderAdminQrPreview();
    }
    if (tab === "products") {
      renderCategorySelects();
      renderStats();
      renderProducts();
    }
  }

  /* ---------- تبويب المنتجات ---------- */

  function renderStats() {
    const total = store.items.length;
    const avail = store.items.filter((i) => i.available !== false).length;
    const unavail = total - avail;
    const cats = getRealCategories().length;
    statsEl.innerHTML = t().statsHtml(total, avail, unavail, cats);
  }

  function renderCategorySelects() {
    const realCats = getRealCategories();
    const prevProdCat = prodCategorySelect.value;

    prodCategorySelect.innerHTML = realCats
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(loc(c.label))}</option>`)
      .join("");

    if (prevProdCat && realCats.some((c) => c.id === prevProdCat)) {
      prodCategorySelect.value = prevProdCat;
    }

    if (adminCatFilter !== "all" && !realCats.some((c) => c.id === adminCatFilter)) {
      adminCatFilter = "all";
    }

    adminFilterCat.innerHTML =
      `<option value="all">${escapeHtml(t().allCats)}</option>` +
      realCats
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(loc(c.label))}</option>`)
        .join("");
    adminFilterCat.value = adminCatFilter;
  }

  function renderImagePreview() {
    const src = editingImageData || prodImgUrl.value.trim();
    if (src) {
      prodImgPreview.innerHTML = `<img src="${escapeHtml(src)}" alt="" />`;
      const img = prodImgPreview.querySelector("img");
      if (img) {
        img.addEventListener("error", () => {
          prodImgPreview.textContent = t().noImg;
        });
      }
      btnClearImg.hidden = false;
    } else {
      prodImgPreview.textContent = t().noImg;
      btnClearImg.hidden = true;
    }
  }

  function resetProductForm() {
    prodIdInput.value = "";
    prodNameArInput.value = "";
    prodNameEnInput.value = "";
    const realCats = getRealCategories();
    if (realCats.length > 0) prodCategorySelect.value = realCats[0].id;
    prodPriceInput.value = "";
    prodDescArInput.value = "";
    prodDescEnInput.value = "";
    prodImgUrl.value = "";
    prodImgFile.value = "";
    editingImageData = "";
    prodAvailableInput.checked = true;
    productFormError.hidden = true;
    productFormTitle.textContent = t().formAddTitle;
    renderImagePreview();
  }

  function openAddProductForm() {
    resetProductForm();
    productForm.hidden = false;
    prodNameArInput.focus();
  }

  function openEditProductForm(item) {
    resetProductForm();
    prodIdInput.value = item.id;
    prodNameArInput.value = item.name?.ar || "";
    prodNameEnInput.value = item.name?.en || "";
    if (item.category) prodCategorySelect.value = item.category;
    prodPriceInput.value = typeof item.price === "number" && item.price > 0 ? String(item.price) : "";
    prodDescArInput.value = item.description?.ar || "";
    prodDescEnInput.value = item.description?.en || "";
    prodAvailableInput.checked = item.available !== false;

    if (item.image && String(item.image).startsWith("data:")) {
      editingImageData = item.image;
      prodImgUrl.value = "";
    } else {
      editingImageData = "";
      prodImgUrl.value = item.image || "";
    }

    productFormTitle.textContent = t().formEditTitle;
    renderImagePreview();
    productForm.hidden = false;
    productForm.scrollIntoView({ behavior: "smooth", block: "start" });
    prodNameArInput.focus();
  }

  function renderProducts() {
    const dict = t();
    const q = adminSearch.trim().toLowerCase();

    const filtered = store.items.filter((item) => {
      if (adminCatFilter !== "all" && item.category !== adminCatFilter) return false;
      if (!q) return true;
      const hay = [
        item.name?.ar || "",
        item.name?.en || "",
        item.description?.ar || "",
        item.description?.en || "",
        getCategoryLabel(item.category)
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      adminProductList.innerHTML = `<div class="admin-empty">${escapeHtml(dict.emptyProducts)}</div>`;
      return;
    }

    adminProductList.innerHTML = filtered
      .map((item) => {
        const isAvailable = item.available !== false;
        const name = loc(item.name);
        const catLabel = getCategoryLabel(item.category);
        const isConfirming = pendingDeleteItemId === item.id;
        const thumbHtml = item.image
          ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy" />`
          : `<span>${escapeHtml(dict.noImg)}</span>`;

        return `
          <div class="admin-product-row" data-item-row="${escapeHtml(item.id)}">
            <div class="admin-product-thumb">${thumbHtml}</div>
            <div class="admin-product-info">
              <div class="admin-product-title">
                <span>${escapeHtml(name)}</span>
                <span class="admin-status-text ${isAvailable ? "" : "is-off"}">
                  ${escapeHtml(isAvailable ? dict.statusOn : dict.statusOff)}
                </span>
              </div>
              <div class="admin-product-meta">
                <span>${escapeHtml(catLabel)}</span>
                <span>·</span>
                <span>${escapeHtml(formatPrice(item.price))}</span>
              </div>
            </div>
            <div class="admin-product-actions">
              <button type="button" class="btn btn-outline btn-sm" data-p-act="toggle" data-id="${escapeHtml(item.id)}">
                ${escapeHtml(isAvailable ? dict.actHide : dict.actShow)}
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-p-act="edit" data-id="${escapeHtml(item.id)}">
                ${escapeHtml(dict.actEdit)}
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-p-act="dup" data-id="${escapeHtml(item.id)}">
                ${escapeHtml(dict.actDup)}
              </button>
              ${
                isConfirming
                  ? `<button type="button" class="btn btn-danger-solid btn-sm" data-p-act="confirm-del" data-id="${escapeHtml(item.id)}">${escapeHtml(dict.actConfirmDelete)}</button>
                     <button type="button" class="btn btn-ghost btn-sm" data-p-act="cancel-del" data-id="${escapeHtml(item.id)}">${escapeHtml(dict.cancel)}</button>`
                  : `<button type="button" class="btn btn-danger-outline btn-sm" data-p-act="del" data-id="${escapeHtml(item.id)}">${escapeHtml(dict.actDelete)}</button>`
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ضغط الصور المرفوعة إلى WebP (أو JPEG احتياطيًا) قبل الحفظ */
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read-error"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("img-error"));
        img.onload = () => {
          const maxWidth = 720;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("canvas-error"));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          let dataUrl = canvas.toDataURL("image/webp", 0.78);
          if (!dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.78);
          }
          resolve(dataUrl);
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- تبويب التصنيفات ---------- */

  function renderCategoriesList() {
    const dict = t();
    const realCats = getRealCategories();

    adminCatList.innerHTML = realCats
      .map((cat) => {
        const count = store.items.filter((i) => i.category === cat.id).length;
        const canDelete = realCats.length > 1;
        const isConfirming = pendingDeleteCatId === cat.id;

        return `
          <div class="admin-cat-row">
            <div class="admin-cat-info">
              <div class="admin-cat-name">${escapeHtml(cat.label?.ar || cat.id)} ${cat.label?.en ? `· ${escapeHtml(cat.label.en)}` : ""}</div>
              <div class="admin-cat-sub">${escapeHtml(dict.catItemsCount(count))}</div>
            </div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
              ${
                !canDelete
                  ? `<span class="admin-cat-sub">${escapeHtml(dict.catDefaultBadge)}</span>`
                  : isConfirming
                    ? `<button type="button" class="btn btn-danger-solid btn-sm" data-c-act="confirm-del" data-id="${escapeHtml(cat.id)}">${escapeHtml(dict.actConfirmDelete)}</button>
                       <button type="button" class="btn btn-ghost btn-sm" data-c-act="cancel-del" data-id="${escapeHtml(cat.id)}">${escapeHtml(dict.cancel)}</button>`
                    : `<button type="button" class="btn btn-danger-outline btn-sm" data-c-act="del" data-id="${escapeHtml(cat.id)}">${escapeHtml(dict.actDelete)}</button>`
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ---------- تبويب بيانات المطعم ---------- */

  function fillInfoForm() {
    infoNameAr.value = store.info.name?.ar || "";
    infoNameEn.value = store.info.name?.en || "";
    infoPhone.value = store.info.phone || "";
    infoWhatsapp.value = store.info.whatsappNumber || "";
    infoHoursAr.value = store.info.hours?.ar || "";
    infoHoursEn.value = store.info.hours?.en || "";
    infoShortAddrAr.value = store.info.shortAddress?.ar || "";
    infoShortAddrEn.value = store.info.shortAddress?.en || "";
    infoAddrAr.value = store.info.address?.ar || "";
    infoAddrEn.value = store.info.address?.en || "";
    infoServicesAr.value = store.info.services?.ar || "";
    infoServicesEn.value = store.info.services?.en || "";
    infoPlusCode.value = store.info.plusCode || "";
    infoMapsUrl.value = store.info.mapsUrl || "";
    if (infoMenuUrl) infoMenuUrl.value = store.info.menuUrl || "";
  }

  /* ---------- تبويب باركود المنيو (QR Code) ---------- */

  function getPresetUrl(preset) {
    const waNum = (store.info.whatsappNumber || "").replace(/[^\d]/g, "");
    if (preset === "whatsapp" && waNum) {
      return `https://wa.me/${waNum}`;
    }
    if (preset === "maps") {
      return (store.info.mapsUrl || "https://maps.app.goo.gl/zT4Y1WDLoo1xx9Jh8").trim();
    }
    if (preset === "origin") {
      return `${window.location.origin}/`;
    }
    return (store.info.menuUrl || `${window.location.origin}/`).trim();
  }

  function getQrLabels() {
    const dict = t();
    if (qrPreset === "whatsapp") {
      return { badge: dict.qrBadgeWa, sub: dict.qrSubWa };
    }
    if (qrPreset === "maps") {
      return { badge: dict.qrBadgeMaps, sub: dict.qrSubMaps };
    }
    return { badge: dict.qrBadgeMenu, sub: dict.qrSubMenu };
  }

  function syncQrPresetUrl(forceOverwrite) {
    if (!qrTargetUrlInput) return;
    qrPresetButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-qr-preset") === qrPreset ? "true" : "false");
    });
    if (forceOverwrite || !qrTargetUrlInput.value.trim()) {
      qrTargetUrlInput.value = getPresetUrl(qrPreset);
    }
  }

  function renderAdminQrPreview() {
    if (!qrTargetUrlInput || !adminQrSvg) return;
    const url = qrTargetUrlInput.value.trim() || getPresetUrl(qrPreset);
    const { badge, sub } = getQrLabels();
    const restName = loc(store.info.name);
    const phone = (store.info.phone || "").trim();
    const infoLine = [loc(store.info.hours), loc(store.info.shortAddress)].filter(Boolean).join(" · ");

    if (adminQrBrand) adminQrBrand.textContent = restName;
    if (adminQrBadge) adminQrBadge.textContent = badge;
    if (adminQrSub) adminQrSub.textContent = sub;
    if (adminQrPhone) {
      adminQrPhone.textContent = phone;
      adminQrPhone.hidden = !phone;
    }
    if (adminQrInfo) adminQrInfo.textContent = infoLine;
    if (adminQrUrlText) adminQrUrlText.textContent = url.replace(/^https?:\/\//i, "").replace(/\/$/, "");

    if (window.KosharyQR) {
      window.KosharyQR.renderSvg(adminQrSvg, url, { margin: 3 });
    }
  }

  async function copyText(text) {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(ta);
    }
    if (copied) showToast(t().toastQrCopied);
  }

  /* ---------- التصدير والنسخ الاحتياطي ---------- */

  function triggerDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function generateMenuDataJsContent() {
    return [
      "/* ==========================================================================",
      "   ملف بيانات المنيو الرقمي — تم تصديره من لوحة التحكم (/admin.html)",
      "   استبدل به ملف js/menu-data.js على الاستضافة لتحديث المنيو لكل الزوار.",
      "   ========================================================================== */",
      "",
      `window.RESTAURANT_INFO = ${JSON.stringify(store.info, null, 2)};`,
      "",
      `window.MENU_CATEGORIES = ${JSON.stringify(store.categories, null, 2)};`,
      "",
      `window.MENU_ITEMS = ${JSON.stringify(store.items, null, 2)};`,
      ""
    ].join("\n");
  }

  /* ---------- الأحداث ---------- */

  function bindEvents() {
    langBtn.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      try {
        localStorage.setItem(LANG_KEY, lang);
      } catch {
        /* تجاهل */
      }
      applyLanguage();
    });

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    btnShowAddForm.addEventListener("click", openAddProductForm);
    btnCancelProduct.addEventListener("click", () => {
      productForm.hidden = true;
      resetProductForm();
    });
    btnCancelProduct2.addEventListener("click", () => {
      productForm.hidden = true;
      resetProductForm();
    });

    prodImgFile.addEventListener("change", async () => {
      const file = prodImgFile.files && prodImgFile.files[0];
      if (!file) return;
      try {
        editingImageData = await compressImageFile(file);
        prodImgUrl.value = "";
        renderImagePreview();
        showToast(t().toastImgReady);
      } catch {
        showToast(t().toastImgError);
      }
    });

    prodImgUrl.addEventListener("input", () => {
      if (prodImgUrl.value.trim()) {
        editingImageData = "";
      }
      renderImagePreview();
    });

    btnClearImg.addEventListener("click", () => {
      editingImageData = "";
      prodImgUrl.value = "";
      prodImgFile.value = "";
      renderImagePreview();
    });

    productForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameAr = prodNameArInput.value.trim();
      const nameEn = prodNameEnInput.value.trim() || nameAr;
      const category = prodCategorySelect.value;

      if (!nameAr) {
        productFormError.textContent = t().errProdName;
        productFormError.hidden = false;
        prodNameArInput.focus();
        return;
      }
      if (!category) {
        productFormError.textContent = t().errProdCat;
        productFormError.hidden = false;
        return;
      }
      productFormError.hidden = true;

      const rawPrice = prodPriceInput.value.trim();
      const numPrice = rawPrice === "" ? null : Number(rawPrice);
      const price = numPrice !== null && Number.isFinite(numPrice) && numPrice > 0 ? numPrice : null;

      const descAr = prodDescArInput.value.trim();
      const descEn = prodDescEnInput.value.trim() || descAr;
      const imgValue = editingImageData || prodImgUrl.value.trim() || null;
      const available = prodAvailableInput.checked;
      const existingId = prodIdInput.value;

      if (existingId) {
        const idx = store.items.findIndex((it) => it.id === existingId);
        if (idx !== -1) {
          store.items[idx] = {
            ...store.items[idx],
            category,
            available,
            name: { ar: nameAr, en: nameEn },
            description: { ar: descAr, en: descEn },
            price,
            image: imgValue,
            imageAlt: { ar: nameAr, en: nameEn }
          };
          if (!available) removeItemFromSavedCart(existingId);
        }
        if (saveStore()) {
          showToast(t().toastSaved);
          productForm.hidden = true;
          resetProductForm();
        }
      } else {
        const newItem = {
          id: `item-${Date.now().toString(36)}-${slugify(nameEn).slice(0, 12)}`,
          category,
          available,
          name: { ar: nameAr, en: nameEn },
          description: { ar: descAr, en: descEn },
          price,
          image: imgValue,
          imageAlt: { ar: nameAr, en: nameEn }
        };
        store.items.unshift(newItem);
        if (saveStore()) {
          showToast(t().toastAdded);
          productForm.hidden = true;
          resetProductForm();
        }
      }

      renderStats();
      renderProducts();
    });

    adminSearchInput.addEventListener("input", () => {
      adminSearch = adminSearchInput.value;
      renderProducts();
    });

    adminFilterCat.addEventListener("change", () => {
      adminCatFilter = adminFilterCat.value;
      renderProducts();
    });

    adminProductList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-p-act][data-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const act = btn.getAttribute("data-p-act");
      const item = store.items.find((it) => it.id === id);
      if (!item) return;

      if (act === "toggle") {
        item.available = item.available === false ? true : false;
        if (!item.available) removeItemFromSavedCart(id);
        if (saveStore()) {
          showToast(item.available ? t().toastToggledOn : t().toastToggledOff);
        }
        renderStats();
        renderProducts();
      } else if (act === "edit") {
        openEditProductForm(item);
      } else if (act === "dup") {
        const copy = deepClone(item);
        copy.id = `item-${Date.now().toString(36)}`;
        copy.name = {
          ar: `${item.name?.ar || ""} (نسخة)`,
          en: `${item.name?.en || item.name?.ar || ""} (Copy)`
        };
        store.items.unshift(copy);
        if (saveStore()) showToast(t().toastDup);
        renderStats();
        renderProducts();
      } else if (act === "del") {
        pendingDeleteItemId = id;
        renderProducts();
      } else if (act === "cancel-del") {
        pendingDeleteItemId = null;
        renderProducts();
      } else if (act === "confirm-del") {
        store.items = store.items.filter((it) => it.id !== id);
        pendingDeleteItemId = null;
        removeItemFromSavedCart(id);
        if (saveStore()) showToast(t().toastDeleted);
        renderStats();
        renderProducts();
      }
    });

    categoryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ar = catLabelArInput.value.trim();
      const en = catLabelEnInput.value.trim() || ar;
      if (!ar) {
        catFormError.textContent = t().errCatName;
        catFormError.hidden = false;
        catLabelArInput.focus();
        return;
      }
      catFormError.hidden = true;
      const newCat = {
        id: `cat-${Date.now().toString(36)}-${slugify(en).slice(0, 10)}`,
        label: { ar, en }
      };
      store.categories.push(newCat);
      if (saveStore()) {
        catLabelArInput.value = "";
        catLabelEnInput.value = "";
        showToast(t().toastCatAdded);
      }
      renderCategorySelects();
      renderCategoriesList();
      renderStats();
    });

    adminCatList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-c-act][data-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const act = btn.getAttribute("data-c-act");

      if (act === "del") {
        pendingDeleteCatId = id;
        renderCategoriesList();
      } else if (act === "cancel-del") {
        pendingDeleteCatId = null;
        renderCategoriesList();
      } else if (act === "confirm-del") {
        const remaining = getRealCategories().filter((c) => c.id !== id);
        if (remaining.length === 0) return;
        const fallbackId = remaining[0].id;
        store.categories = store.categories.filter((c) => c.id !== id);
        store.items.forEach((it) => {
          if (it.category === id) it.category = fallbackId;
        });
        pendingDeleteCatId = null;
        if (saveStore()) showToast(t().toastCatDeleted);
        renderCategorySelects();
        renderCategoriesList();
        renderStats();
        renderProducts();
      }
    });

    infoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameAr = infoNameAr.value.trim();
      if (!nameAr) {
        infoNameAr.focus();
        return;
      }
      store.info = {
        ...store.info,
        name: { ar: nameAr, en: infoNameEn.value.trim() || nameAr },
        phone: infoPhone.value.trim(),
        whatsappNumber: infoWhatsapp.value.replace(/[^\d]/g, ""),
        hours: { ar: infoHoursAr.value.trim(), en: infoHoursEn.value.trim() || infoHoursAr.value.trim() },
        shortAddress: { ar: infoShortAddrAr.value.trim(), en: infoShortAddrEn.value.trim() || infoShortAddrAr.value.trim() },
        address: { ar: infoAddrAr.value.trim(), en: infoAddrEn.value.trim() || infoAddrAr.value.trim() },
        services: { ar: infoServicesAr.value.trim(), en: infoServicesEn.value.trim() || infoServicesAr.value.trim() },
        plusCode: infoPlusCode.value.trim(),
        mapsUrl: infoMapsUrl.value.trim(),
        menuUrl: infoMenuUrl ? infoMenuUrl.value.trim() : store.info.menuUrl
      };
      if (saveStore()) {
        pageTitleEl.textContent = t().pageTitle(loc(store.info.name));
        document.title = t().pageTitle(loc(store.info.name));
        if (qrPreset === "menu") syncQrPresetUrl(true);
        renderAdminQrPreview();
        showToast(t().toastInfoSaved);
      }
    });

    qrPresetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        qrPreset = btn.getAttribute("data-qr-preset") || "menu";
        syncQrPresetUrl(true);
        renderAdminQrPreview();
      });
    });

    if (qrTargetUrlInput) {
      qrTargetUrlInput.addEventListener("input", renderAdminQrPreview);
    }

    if (adminQrDownloadCard) {
      adminQrDownloadCard.addEventListener("click", () => {
        if (!window.KosharyQR) return;
        const url = qrTargetUrlInput.value.trim() || getPresetUrl(qrPreset);
        const { badge, sub } = getQrLabels();
        window.KosharyQR.downloadPrintableCardPng({
          url,
          lang,
          title: loc(store.info.name),
          badge,
          subtitle: sub,
          phone: (store.info.phone || "").trim(),
          hours: loc(store.info.hours),
          address: loc(store.info.shortAddress),
          filename: `koshary-qr-card-${qrPreset}.png`
        });
        showToast(t().toastQrSaved);
      });
    }

    if (adminQrDownloadPng) {
      adminQrDownloadPng.addEventListener("click", () => {
        if (!window.KosharyQR) return;
        const url = qrTargetUrlInput.value.trim() || getPresetUrl(qrPreset);
        window.KosharyQR.downloadQrPng(url, `koshary-qr-${qrPreset}.png`, 1024);
        showToast(t().toastQrSaved);
      });
    }

    if (adminQrDownloadSvg) {
      adminQrDownloadSvg.addEventListener("click", () => {
        if (!window.KosharyQR) return;
        const url = qrTargetUrlInput.value.trim() || getPresetUrl(qrPreset);
        window.KosharyQR.downloadSvg(url, `koshary-qr-${qrPreset}.svg`, { margin: 4 });
        showToast(t().toastQrSaved);
      });
    }

    if (adminQrPrint) {
      adminQrPrint.addEventListener("click", () => {
        window.print();
      });
    }

    if (adminQrCopy) {
      adminQrCopy.addEventListener("click", () => {
        const url = qrTargetUrlInput.value.trim() || getPresetUrl(qrPreset);
        copyText(url);
      });
    }

    btnDownloadJs.addEventListener("click", () => {
      triggerDownload(generateMenuDataJsContent(), "menu-data.js", "application/javascript;charset=utf-8");
      showToast(t().toastJsReady);
    });

    btnExportJson.addEventListener("click", () => {
      triggerDownload(JSON.stringify(store, null, 2), "koshary-menu-backup.json", "application/json;charset=utf-8");
      showToast(t().toastExported);
    });

    inputImportJson.addEventListener("change", () => {
      const file = inputImportJson.files && inputImportJson.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.info || !Array.isArray(parsed.categories) || !Array.isArray(parsed.items)) {
            throw new Error("invalid-shape");
          }
          store = {
            info: { ...DEFAULT_INFO, ...parsed.info },
            categories: parsed.categories,
            items: parsed.items.map((it) => ({ ...it, available: it.available !== false }))
          };
          if (saveStore()) {
            applyLanguage();
            showToast(t().toastImported);
          }
        } catch {
          showToast(t().toastImportErr);
        } finally {
          inputImportJson.value = "";
        }
      };
      reader.readAsText(file);
    });

    btnResetStore.addEventListener("click", () => {
      btnResetStore.hidden = true;
      btnResetConfirm.hidden = false;
      btnResetCancel.hidden = false;
    });

    btnResetCancel.addEventListener("click", () => {
      btnResetStore.hidden = false;
      btnResetConfirm.hidden = true;
      btnResetCancel.hidden = true;
    });

    btnResetConfirm.addEventListener("click", () => {
      store = {
        info: deepClone(DEFAULT_INFO),
        categories: deepClone(DEFAULT_CATEGORIES),
        items: deepClone(DEFAULT_ITEMS).map((it) => ({ ...it, available: it.available !== false }))
      };
      try {
        localStorage.removeItem(STORE_KEY);
      } catch {
        /* تجاهل */
      }
      btnResetStore.hidden = false;
      btnResetConfirm.hidden = true;
      btnResetCancel.hidden = true;
      applyLanguage();
      showToast(t().toastReset);
    });

    /* مزامنة لو فُتحت صفحتان من لوحة التحكم معًا */
    window.addEventListener("storage", (e) => {
      if (e.key === STORE_KEY) {
        store = loadStore();
        applyLanguage();
      }
    });
  }

  applyLanguage();
  switchTab(activeTab);
  bindEvents();
})();
