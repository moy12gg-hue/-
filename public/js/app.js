/* ==========================================================================
   سكربت واجهة المنيو للعملاء — "كشري شيخ البلد" (سلة تفاعلية بدون رسائل زائدة)
   Customer Digital Menu Script — Smooth Interactive Cart & WhatsApp Order
   ========================================================================== */

(function () {
  "use strict";

  const DEFAULT_INFO = deepClone(window.RESTAURANT_INFO || {});
  const DEFAULT_CATEGORIES = deepClone(Array.isArray(window.MENU_CATEGORIES) ? window.MENU_CATEGORIES : []);
  const DEFAULT_ITEMS = deepClone(Array.isArray(window.MENU_ITEMS) ? window.MENU_ITEMS : []);

  /* نفس مفتاح التخزين المستخدم في صفحة لوحة التحكم /admin.html */
  const LANG_KEY = "koshary_sheikh_lang_v5";
  const CART_KEY = "koshary_sheikh_cart_v5";
  const FORM_KEY = "koshary_sheikh_customer_v5";
  const STORE_KEY = "koshary_sheikh_store_v5";

  function deepClone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  let store = loadStore();
  let lang = loadLang();
  let activeCategory = "all";
  let searchQuery = "";
  let cart = loadCart();
  let serviceKey = "delivery";

  const UI = {
    ar: {
      pageTitle: (name) => `منيو ${name} – اطلب عبر واتساب`,
      skipLink: "انتقل إلى المنيو",
      langBtnLabel: "EN",
      langBtnAria: "Switch language to English",
      cartBtnLabel: "السلة",
      cartBtnAria: "فتح سلة المشتريات",
      bannerTitle: (name) => `منيو ${name}`,
      mapLabel: "الاتجاهات",
      qrBtnLabel: "باركود المنيو",
      qrModalTitle: "باركود المنيو المجمع",
      qrCloseAria: "إغلاق نافذة الباركود",
      qrBadge: "امسح الكود لفتح المنيو",
      qrSub: "تصفح الأصناف واطلب عبر واتساب مباشرة",
      qrDownloadCard: "تحميل كارت الطباعة (PNG)",
      qrCopyUrl: "نسخ الرابط",
      searchPlaceholder: "دوّر على صنف...",
      searchAria: "بحث في المنيو",
      menuNotice: "اضغط على أي صنف لإضافته للسلة، وافتح السلة من الأعلى لمراجعة أصنافك وإرسال الطلب عبر واتساب.",
      menuEmpty: "مفيش أصناف مطابقة لبحثك دلوقتي.",
      addBtn: "أضف للسلة",
      unavailable: "غير متاح حاليًا",
      removeBtn: "حذف",
      footerMapLink: "خرائط جوجل",
      copiedLabel: "تم النسخ ✓",
      drawerTitle: "سلة المشتريات",
      drawerCloseAria: "إغلاق السلة",
      emptyTitle: "سلتك فاضية لسه",
      emptyDesc: "ضيف أي طبق من المنيو وهيظهر هنا فورًا جاهز للطلب على واتساب.",
      emptyBrowse: "تصفح المنيو",
      summaryLabel: "إجمالي الأصناف",
      summaryUnpriced: (n) => `${n} صنف · السعر يُؤكد على واتساب`,
      summaryPartial: (n, total, cur) => `${n} صنف · ${total} ${cur} + أصناف غير مسعرة`,
      summaryPriced: (n, total, cur) => `${n} صنف · ${total} ${cur}`,
      formHeading: "بيانات الطلب",
      serviceLabel: "طريقة الاستلام",
      srvDelivery: "توصيل",
      srvTakeaway: "تيك أواي",
      srvDinein: "في المكان",
      nameLabel: "الاسم *",
      namePlaceholder: "مثال: أحمد محمد",
      addressLabel: "العنوان / أقرب علامة في مطوبس *",
      addressPlaceholder: "مثال: شارع كذا بجوار...",
      phoneLabel: "رقم تليفونك (اختياري)",
      notesLabel: "ملاحظات (اختياري)",
      notesPlaceholder: "مثال: صلصة زيادة، شطة خفيفة، بدون بصل...",
      previewSummary: "معاينة رسالة واتساب",
      sendWhatsapp: "إرسال الطلب عبر واتساب",
      copyOrder: "نسخ الرسالة",
      clearCart: "تفريغ السلة",
      errName: "من فضلك اكتب اسمك لإكمال الطلب.",
      errAddress: "من فضلك اكتب العنوان أو أقرب علامة للتوصيل.",
      errWaMissing: "رقم الواتساب غير مضاف حاليًا.",
      waGreeting: (name) => `أهلاً مطعم ${name}، عايز أطلب الأوردر ده:`,
      waTotalFull: (total, cur) => `الإجمالي: ${total} ${cur}`,
      waTotalPartial: (total, cur) => `إجمالي الأصناف المسعرة: ${total} ${cur} (+ باقي الأصناف يُؤكد سعرها)`,
      waTotalUnpriced: "الإجمالي: يُؤكد السعر على واتساب",
      waService: "طريقة الاستلام",
      waName: "الاسم",
      waAddress: "العنوان",
      waPhone: "التليفون",
      waNotes: "ملاحظات",
      waNotEntered: "[لم يُكتب بعد]"
    },
    en: {
      pageTitle: (name) => `${name} Menu – Order on WhatsApp`,
      skipLink: "Skip to menu",
      langBtnLabel: "عربي",
      langBtnAria: "التبديل إلى اللغة العربية",
      cartBtnLabel: "Cart",
      cartBtnAria: "Open shopping cart",
      bannerTitle: (name) => `${name} Menu`,
      mapLabel: "Directions",
      qrBtnLabel: "Menu QR",
      qrModalTitle: "Menu QR Code",
      qrCloseAria: "Close QR code window",
      qrBadge: "Scan to Open Menu",
      qrSub: "Browse dishes and order via WhatsApp",
      qrDownloadCard: "Download Print Card (PNG)",
      qrCopyUrl: "Copy Link",
      searchPlaceholder: "Search dishes...",
      searchAria: "Search menu",
      menuNotice: "Tap any dish to add it to your cart, then open Cart at the top to review items and order via WhatsApp.",
      menuEmpty: "No dishes match your search right now.",
      addBtn: "Add",
      unavailable: "Unavailable",
      removeBtn: "Remove",
      footerMapLink: "Google Maps",
      copiedLabel: "Copied ✓",
      drawerTitle: "Your Cart",
      drawerCloseAria: "Close cart",
      emptyTitle: "Your cart is empty",
      emptyDesc: "Add any dish from the menu and it will appear here ready for WhatsApp.",
      emptyBrowse: "Browse Menu",
      summaryLabel: "Total Items",
      summaryUnpriced: (n) => `${n} item${n === 1 ? "" : "s"} · Confirmed on WhatsApp`,
      summaryPartial: (n, total, cur) => `${n} item${n === 1 ? "" : "s"} · ${total} ${cur} + unpriced`,
      summaryPriced: (n, total, cur) => `${n} item${n === 1 ? "" : "s"} · ${total} ${cur}`,
      formHeading: "Order Details",
      serviceLabel: "Order Type",
      srvDelivery: "Delivery",
      srvTakeaway: "Takeaway",
      srvDinein: "Dine-in",
      nameLabel: "Name *",
      namePlaceholder: "e.g., Ahmed Mohamed",
      addressLabel: "Address / Landmark *",
      addressPlaceholder: "e.g., Street name near...",
      phoneLabel: "Phone Number (optional)",
      notesLabel: "Notes (optional)",
      notesPlaceholder: "e.g., extra salsa, mild spice, no onions...",
      previewSummary: "Preview WhatsApp message",
      sendWhatsapp: "Send Order via WhatsApp",
      copyOrder: "Copy Message",
      clearCart: "Clear Cart",
      errName: "Please enter your name to complete the order.",
      errAddress: "Please enter your delivery address or nearest landmark.",
      errWaMissing: "WhatsApp number is not configured yet.",
      waGreeting: (name) => `Hello ${name}, I would like to place this order:`,
      waTotalFull: (total, cur) => `Total: ${total} ${cur}`,
      waTotalPartial: (total, cur) => `Priced items subtotal: ${total} ${cur} (+ remaining confirmed)`,
      waTotalUnpriced: "Total: To be confirmed on WhatsApp",
      waService: "Order Type",
      waName: "Name",
      waAddress: "Address",
      waPhone: "Phone",
      waNotes: "Notes",
      waNotEntered: "[Not entered]"
    }
  };

  /* مراجع العناصر */
  const htmlEl = document.documentElement;
  const brandNameEl = document.getElementById("brand-name");
  const skipLinkEl = document.getElementById("skip-link");
  const langToggleBtn = document.getElementById("lang-toggle-btn");
  const langToggleLabel = document.getElementById("lang-toggle-label");
  const headerCartBtn = document.getElementById("header-cart-btn");
  const headerCartLabel = document.getElementById("header-cart-label");
  const headerCartBadge = document.getElementById("header-cart-badge");

  const bannerTitleEl = document.getElementById("banner-title");
  const bannerHoursEl = document.getElementById("banner-hours");
  const bannerAddressEl = document.getElementById("banner-address");
  const bannerServicesEl = document.getElementById("banner-services");
  const bannerCallBtn = document.getElementById("banner-call-btn");
  const bannerMapBtn = document.getElementById("banner-map-btn");
  const bannerMapLabelEl = document.getElementById("banner-map-label");
  const bannerQrBtn = document.getElementById("banner-qr-btn");
  const bannerQrLabelEl = document.getElementById("banner-qr-label");

  const searchInput = document.getElementById("search-input");
  const categoryTabsEl = document.getElementById("category-tabs");
  const menuNoticeEl = document.getElementById("menu-notice");
  const menuGridEl = document.getElementById("menu-grid");

  const footerAddressEl = document.getElementById("footer-address");
  const footerPhoneEl = document.getElementById("footer-phone-link");
  const footerMapLinkEl = document.getElementById("footer-map-link");
  const footerQrBtn = document.getElementById("footer-qr-btn");
  const copyPlusCodeBtn = document.getElementById("copy-plus-code-btn");

  const qrBackdrop = document.getElementById("qr-backdrop");
  const qrModalTitleEl = document.getElementById("qr-modal-title");
  const qrCloseBtn = document.getElementById("qr-close-btn");
  const qrCardBrandEl = document.getElementById("qr-card-brand");
  const qrCardBadgeEl = document.getElementById("qr-card-badge");
  const qrCardSubEl = document.getElementById("qr-card-sub");
  const menuQrSvgEl = document.getElementById("menu-qr-svg");
  const qrCardPhoneEl = document.getElementById("qr-card-phone");
  const qrCardInfoEl = document.getElementById("qr-card-info");
  const qrCardUrlEl = document.getElementById("qr-card-url");
  const qrDownloadCardBtn = document.getElementById("qr-download-card-btn");
  const qrCopyUrlBtn = document.getElementById("qr-copy-url-btn");

  const cartBackdrop = document.getElementById("cart-backdrop");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartDrawerTitle = document.getElementById("cart-drawer-title");
  const drawerCartBadge = document.getElementById("drawer-cart-badge");
  const cartCloseBtn = document.getElementById("cart-close-btn");
  const cartEmptyState = document.getElementById("cart-empty-state");
  const emptyTitleEl = document.getElementById("empty-title");
  const emptyDescEl = document.getElementById("empty-desc");
  const emptyBrowseBtn = document.getElementById("empty-browse-btn");
  const cartFilledState = document.getElementById("cart-filled-state");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartSummaryLabel = document.getElementById("cart-summary-label");
  const cartSummaryValue = document.getElementById("cart-summary-value");
  const cartFooter = document.getElementById("cart-footer");

  const formHeadingEl = document.getElementById("form-heading");
  const serviceLabelEl = document.getElementById("service-label");
  const serviceButtons = document.querySelectorAll(".service-option");
  const srvDeliveryBtn = document.getElementById("srv-delivery");
  const srvTakeawayBtn = document.getElementById("srv-takeaway");
  const srvDineinBtn = document.getElementById("srv-dinein");

  const nameLabelEl = document.getElementById("name-label");
  const customerNameInput = document.getElementById("customer-name");
  const addressFieldWrap = document.getElementById("address-field-wrap");
  const addressLabelEl = document.getElementById("address-label");
  const customerAddressInput = document.getElementById("customer-address");
  const phoneLabelEl = document.getElementById("phone-label");
  const customerPhoneInput = document.getElementById("customer-phone");
  const notesLabelEl = document.getElementById("notes-label");
  const customerNotesInput = document.getElementById("customer-notes");
  const orderFormError = document.getElementById("order-form-error");
  const previewSummaryEl = document.getElementById("preview-summary");
  const whatsappPreviewEl = document.getElementById("whatsapp-preview");
  const whatsappSendLink = document.getElementById("whatsapp-send-link");
  const sendWhatsappLabel = document.getElementById("send-whatsapp-label");
  const copyOrderBtn = document.getElementById("copy-order-btn");
  const clearCartBtn = document.getElementById("clear-cart-btn");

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

  function hasNumericPrice(item) {
    return item && typeof item.price === "number" && Number.isFinite(item.price) && item.price > 0;
  }

  function formatPrice(price) {
    if (typeof price === "number" && Number.isFinite(price) && price > 0) {
      return `${price} ${loc(store.info.currency)}`;
    }
    return loc(store.info.missingPrice);
  }

  function getItemById(id) {
    return store.items.find((it) => it.id === id);
  }

  function getCategoryLabel(catId) {
    const found = store.categories.find((c) => c.id === catId);
    return found ? loc(found.label) : "";
  }

  function getTotalCount() {
    return Object.values(cart).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
  }

  function getServiceDisplayName() {
    if (serviceKey === "takeaway") return t().srvTakeaway;
    if (serviceKey === "dinein") return t().srvDinein;
    return t().srvDelivery;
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

  function loadLang() {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      const cleaned = {};
      if (parsed && typeof parsed === "object") {
        Object.entries(parsed).forEach(([id, qty]) => {
          const n = Number(qty);
          if (store.items.some((i) => i.id === id) && Number.isInteger(n) && n > 0) {
            cleaned[id] = n;
          }
        });
      }
      return cleaned;
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* تجاهل */
    }
  }

  function loadCustomerDraft() {
    try {
      const raw = localStorage.getItem(FORM_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.name) customerNameInput.value = data.name;
      if (data.address) customerAddressInput.value = data.address;
      if (data.phone) customerPhoneInput.value = data.phone;
      if (["delivery", "takeaway", "dinein"].includes(data.serviceKey)) {
        serviceKey = data.serviceKey;
      }
    } catch {
      /* تجاهل */
    }
  }

  function saveCustomerDraft() {
    try {
      localStorage.setItem(
        FORM_KEY,
        JSON.stringify({
          name: customerNameInput.value.trim(),
          address: customerAddressInput.value.trim(),
          phone: customerPhoneInput.value.trim(),
          serviceKey
        })
      );
    } catch {
      /* تجاهل */
    }
  }

  function triggerBounce(el) {
    if (!el) return;
    el.classList.remove("is-bouncing");
    void el.offsetWidth;
    el.classList.add("is-bouncing");
  }

  function animateFlyToCart(sourceEl) {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sourceEl || !headerCartBtn) return;

    const startRect = sourceEl.getBoundingClientRect();
    const targetRect = headerCartBtn.getBoundingClientRect();

    const dot = document.createElement("div");
    dot.className = "fly-dot";
    dot.textContent = "+1";
    dot.style.left = `${startRect.left + startRect.width / 2}px`;
    dot.style.top = `${startRect.top + startRect.height / 2}px`;
    document.body.appendChild(dot);

    const dx = targetRect.left + targetRect.width / 2 - (startRect.left + startRect.width / 2);
    const dy = targetRect.top + targetRect.height / 2 - (startRect.top + startRect.height / 2);

    const anim = dot.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.35 - 40}px)) scale(0.9)`, opacity: 0.95 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.35)`, opacity: 0.25 }
      ],
      { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );

    anim.onfinish = () => {
      dot.remove();
      triggerBounce(headerCartBtn);
      triggerBounce(headerCartBadge);
    };
  }

  function createPlaceholderMarkup(label) {
    return `
      <div class="image-placeholder" aria-label="${escapeHtml(label)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 12h16a8 8 0 0 1-16 0z"></path>
          <path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4"></path>
          <line x1="9" y1="20" x2="15" y2="20"></line>
        </svg>
        <span>${escapeHtml(label)}</span>
      </div>
    `;
  }

  /* نسخ نص مع تأكيد خفيف على نفس الزر فقط بدون رسائل عائمة */
  async function copyWithButtonFeedback(text, btnEl, defaultText) {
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
    if (copied && btnEl) {
      btnEl.textContent = t().copiedLabel;
      window.setTimeout(() => {
        btnEl.textContent = defaultText;
      }, 1400);
    }
  }

  /* ---------- تطبيق اللغة وتحديث معلومات المطعم ---------- */

  function refreshRestaurantChrome() {
    const dict = t();
    const restName = loc(store.info.name);
    const phone = (store.info.phone || "").trim();
    const mapsUrl = store.info.mapsUrl || "https://maps.app.goo.gl/zT4Y1WDLoo1xx9Jh8";

    document.title = dict.pageTitle(restName);
    brandNameEl.textContent = restName;
    bannerTitleEl.textContent = dict.bannerTitle(restName);
    bannerHoursEl.textContent = loc(store.info.hours);
    bannerAddressEl.textContent = loc(store.info.shortAddress);
    bannerServicesEl.textContent = loc(store.info.services);

    if (phone) {
      bannerCallBtn.hidden = false;
      bannerCallBtn.href = `tel:${phone}`;
      const callSpan = bannerCallBtn.querySelector("span");
      if (callSpan) callSpan.textContent = phone;
    } else {
      bannerCallBtn.hidden = true;
    }
    bannerMapBtn.href = mapsUrl;

    footerAddressEl.textContent = `${loc(store.info.address)} · ${loc(store.info.hours)}`;
    copyPlusCodeBtn.textContent = store.info.plusCode || "7GWG+F3";
    footerMapLinkEl.href = mapsUrl;

    if (footerPhoneEl) {
      if (phone) {
        footerPhoneEl.hidden = false;
        footerPhoneEl.href = `tel:${phone}`;
        footerPhoneEl.textContent = phone;
      } else {
        footerPhoneEl.hidden = true;
      }
    }
  }

  function applyLanguage() {
    const dict = t();
    htmlEl.lang = lang;
    htmlEl.dir = lang === "ar" ? "rtl" : "ltr";

    skipLinkEl.textContent = dict.skipLink;
    langToggleLabel.textContent = dict.langBtnLabel;
    langToggleBtn.setAttribute("aria-label", dict.langBtnAria);
    headerCartLabel.textContent = dict.cartBtnLabel;
    headerCartBtn.setAttribute("aria-label", dict.cartBtnAria);
    bannerMapLabelEl.textContent = dict.mapLabel;
    if (bannerQrLabelEl) bannerQrLabelEl.textContent = dict.qrBtnLabel;
    if (footerQrBtn) footerQrBtn.textContent = dict.qrBtnLabel;
    if (qrModalTitleEl) qrModalTitleEl.textContent = dict.qrModalTitle;
    if (qrCloseBtn) qrCloseBtn.setAttribute("aria-label", dict.qrCloseAria);
    if (qrCardBadgeEl) qrCardBadgeEl.textContent = dict.qrBadge;
    if (qrCardSubEl) qrCardSubEl.textContent = dict.qrSub;
    if (qrDownloadCardBtn) qrDownloadCardBtn.textContent = dict.qrDownloadCard;
    if (qrCopyUrlBtn) qrCopyUrlBtn.textContent = dict.qrCopyUrl;

    searchInput.placeholder = dict.searchPlaceholder;
    searchInput.setAttribute("aria-label", dict.searchAria);
    menuNoticeEl.textContent = dict.menuNotice;
    footerMapLinkEl.textContent = dict.footerMapLink;

    cartDrawerTitle.textContent = dict.drawerTitle;
    cartCloseBtn.setAttribute("aria-label", dict.drawerCloseAria);
    emptyTitleEl.textContent = dict.emptyTitle;
    emptyDescEl.textContent = dict.emptyDesc;
    emptyBrowseBtn.textContent = dict.emptyBrowse;
    cartSummaryLabel.textContent = dict.summaryLabel;

    formHeadingEl.textContent = dict.formHeading;
    serviceLabelEl.textContent = dict.serviceLabel;
    srvDeliveryBtn.textContent = dict.srvDelivery;
    srvTakeawayBtn.textContent = dict.srvTakeaway;
    srvDineinBtn.textContent = dict.srvDinein;

    nameLabelEl.textContent = dict.nameLabel;
    customerNameInput.placeholder = dict.namePlaceholder;
    addressLabelEl.textContent = dict.addressLabel;
    customerAddressInput.placeholder = dict.addressPlaceholder;
    phoneLabelEl.textContent = dict.phoneLabel;
    notesLabelEl.textContent = dict.notesLabel;
    customerNotesInput.placeholder = dict.notesPlaceholder;
    previewSummaryEl.textContent = dict.previewSummary;
    sendWhatsappLabel.textContent = dict.sendWhatsapp;
    copyOrderBtn.textContent = dict.copyOrder;
    clearCartBtn.textContent = dict.clearCart;

    orderFormError.hidden = true;
    refreshRestaurantChrome();
    renderCategories();
    renderMenu();
    syncServiceUI();
    renderCart();
  }

  /* ---------- عرض التصنيفات والأصناف ---------- */

  function renderCategories() {
    if (!store.categories.some((c) => c.id === activeCategory)) {
      activeCategory = "all";
    }
    categoryTabsEl.innerHTML = store.categories
      .map((cat) => {
        const pressed = cat.id === activeCategory ? "true" : "false";
        return `
          <button type="button" class="category-tab" data-category="${escapeHtml(cat.id)}" aria-pressed="${pressed}">
            ${escapeHtml(loc(cat.label))}
          </button>
        `;
      })
      .join("");
  }

  function renderMenu() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = store.items.filter((item) => {
      const matchesCat = activeCategory === "all" || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        item.name?.ar || "",
        item.name?.en || "",
        item.description?.ar || "",
        item.description?.en || ""
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (filtered.length === 0) {
      menuGridEl.innerHTML = `<div class="menu-empty">${escapeHtml(t().menuEmpty)}</div>`;
      return;
    }

    const missingImg = loc(store.info.missingImage);

    menuGridEl.innerHTML = filtered
      .map((item, idx) => {
        const isAvailable = item.available !== false;
        const qty = cart[item.id] || 0;
        const priced = hasNumericPrice(item);
        const name = loc(item.name);
        const desc = loc(item.description);
        const alt = loc(item.imageAlt) || name;
        const delay = Math.min(idx * 20, 140);

        const mediaHtml = item.image
          ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-label="${escapeHtml(missingImg)}" />`
          : createPlaceholderMarkup(missingImg);

        let actionHtml = "";
        if (!isAvailable) {
          actionHtml = `<span class="unavailable-label">${escapeHtml(t().unavailable)}</span>`;
        } else if (qty > 0) {
          actionHtml = `
            <div class="qty-stepper" aria-label="${escapeHtml(name)}">
              <button type="button" class="qty-btn" data-action="inc" data-id="${escapeHtml(item.id)}" aria-label="+ ${escapeHtml(name)}">+</button>
              <span class="qty-value">${qty}</span>
              <button type="button" class="qty-btn" data-action="dec" data-id="${escapeHtml(item.id)}" aria-label="- ${escapeHtml(name)}">−</button>
            </div>
          `;
        } else {
          actionHtml = `
            <button type="button" class="btn btn-primary btn-sm" data-action="add" data-id="${escapeHtml(item.id)}">
              ${escapeHtml(t().addBtn)}
            </button>
          `;
        }

        return `
          <article class="menu-card ${qty > 0 && isAvailable ? "in-cart" : ""} ${!isAvailable ? "is-unavailable" : ""}" style="animation-delay:${delay}ms;">
            <div class="menu-card-media">${mediaHtml}</div>
            <div class="menu-card-body">
              <span class="menu-card-cat">${escapeHtml(getCategoryLabel(item.category))}</span>
              <h2 class="menu-card-title">${escapeHtml(name)}</h2>
              <p class="menu-card-desc">${escapeHtml(desc)}</p>
              <div class="menu-card-footer">
                <span class="${priced ? "menu-card-price" : "menu-card-price is-placeholder"}">
                  ${escapeHtml(formatPrice(item.price))}
                </span>
                ${actionHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    menuGridEl.querySelectorAll("img[data-fallback-label]").forEach((img) => {
      img.addEventListener("error", () => {
        const label = img.getAttribute("data-fallback-label") || missingImg;
        if (img.parentElement) {
          img.parentElement.innerHTML = createPlaceholderMarkup(label);
        }
      });
    });
  }

  /* ---------- السلة التفاعلية وإجمالي الأصناف داخل السلة فقط ---------- */

  function updateItemQuantity(id, delta, sourceEl) {
    const item = getItemById(id);
    if (!item || (delta > 0 && item.available === false)) return;
    const current = cart[id] || 0;
    const next = current + delta;

    if (next <= 0) {
      delete cart[id];
    } else {
      cart[id] = next;
      if (delta > 0) {
        if (sourceEl) {
          animateFlyToCart(sourceEl);
        } else {
          triggerBounce(headerCartBadge);
          triggerBounce(drawerCartBadge);
        }
      }
    }

    saveCart();
    renderMenu();
    renderCart();
  }

  function removeItemWithAnimation(id, rowEl) {
    if (rowEl) {
      rowEl.classList.add("is-removing");
      window.setTimeout(() => {
        delete cart[id];
        saveCart();
        renderMenu();
        renderCart();
      }, 190);
    } else {
      delete cart[id];
      saveCart();
      renderMenu();
      renderCart();
    }
  }

  function calculateTotals() {
    const entries = Object.entries(cart)
      .map(([id, qty]) => ({ item: getItemById(id), qty }))
      .filter((e) => e.item && e.qty > 0);

    let pricedTotal = 0;
    let unpricedCount = 0;
    entries.forEach(({ item, qty }) => {
      if (hasNumericPrice(item)) {
        pricedTotal += item.price * qty;
      } else {
        unpricedCount += qty;
      }
    });

    return { entries, pricedTotal, unpricedCount };
  }

  function buildWhatsAppMessage() {
    const dict = t();
    const cur = loc(store.info.currency);
    const { entries, pricedTotal, unpricedCount } = calculateTotals();
    const lines = [dict.waGreeting(loc(store.info.name)), ""];

    entries.forEach(({ item, qty }) => {
      const name = loc(item.name);
      if (hasNumericPrice(item)) {
        lines.push(`• ${name} × ${qty} = ${item.price * qty} ${cur}`);
      } else {
        lines.push(`• ${name} × ${qty}`);
      }
    });

    lines.push("");
    if (pricedTotal > 0 && unpricedCount === 0) {
      lines.push(dict.waTotalFull(pricedTotal, cur));
    } else if (pricedTotal > 0 && unpricedCount > 0) {
      lines.push(dict.waTotalPartial(pricedTotal, cur));
    } else {
      lines.push(dict.waTotalUnpriced);
    }

    lines.push(`${dict.waService}: ${getServiceDisplayName()}`);

    const name = customerNameInput.value.trim();
    const address = customerAddressInput.value.trim();
    const phone = customerPhoneInput.value.trim();
    const notes = customerNotesInput.value.trim();

    lines.push(`${dict.waName}: ${name || dict.waNotEntered}`);
    if (serviceKey === "delivery") {
      lines.push(`${dict.waAddress}: ${address || dict.waNotEntered}`);
    } else if (address) {
      lines.push(`${dict.waAddress}: ${address}`);
    }
    if (phone) lines.push(`${dict.waPhone}: ${phone}`);
    if (notes) lines.push(`${dict.waNotes}: ${notes}`);

    return lines.join("\n");
  }

  function updateWhatsAppLink() {
    const msg = buildWhatsAppMessage();
    whatsappPreviewEl.textContent = msg;
    const number = (store.info.whatsappNumber || "").replace(/[^\d]/g, "");
    whatsappSendLink.href = number
      ? `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
      : "#";
  }

  function syncServiceUI() {
    serviceButtons.forEach((btn) => {
      const selected = btn.getAttribute("data-service") === serviceKey;
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    const isDelivery = serviceKey === "delivery";
    addressFieldWrap.style.display = isDelivery ? "flex" : "none";
    customerAddressInput.required = isDelivery;
    updateWhatsAppLink();
  }

  function renderCart() {
    const dict = t();
    const cur = loc(store.info.currency);
    const totalCount = getTotalCount();
    const { entries, pricedTotal, unpricedCount } = calculateTotals();

    headerCartBadge.textContent = String(totalCount);
    drawerCartBadge.textContent = String(totalCount);

    if (entries.length === 0) {
      cartEmptyState.hidden = false;
      cartFilledState.hidden = true;
      cartFooter.hidden = true;
      return;
    }

    cartEmptyState.hidden = true;
    cartFilledState.hidden = false;
    cartFooter.hidden = false;

    cartItemsList.innerHTML = entries
      .map(({ item, qty }) => {
        const name = loc(item.name);
        const lineMeta = hasNumericPrice(item)
          ? `${item.price} × ${qty} = ${item.price * qty} ${cur}`
          : loc(store.info.missingPrice);

        return `
          <div class="cart-item" data-cart-row="${escapeHtml(item.id)}">
            <div class="cart-item-info">
              <div class="cart-item-name">${escapeHtml(name)}</div>
              <div class="cart-item-meta">${escapeHtml(lineMeta)}</div>
            </div>
            <div class="cart-item-controls">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-cart-action="inc" data-id="${escapeHtml(item.id)}" aria-label="+ ${escapeHtml(name)}">+</button>
                <span class="qty-value">${qty}</span>
                <button type="button" class="qty-btn" data-cart-action="dec" data-id="${escapeHtml(item.id)}" aria-label="- ${escapeHtml(name)}">−</button>
              </div>
              <button type="button" class="cart-remove-btn" data-cart-action="remove" data-id="${escapeHtml(item.id)}">
                ${escapeHtml(dict.removeBtn)}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    if (pricedTotal > 0 && unpricedCount === 0) {
      cartSummaryValue.textContent = dict.summaryPriced(totalCount, pricedTotal, cur);
    } else if (pricedTotal > 0 && unpricedCount > 0) {
      cartSummaryValue.textContent = dict.summaryPartial(totalCount, pricedTotal, cur);
    } else {
      cartSummaryValue.textContent = dict.summaryUnpriced(totalCount);
    }

    updateWhatsAppLink();
  }

  function validateOrderForm() {
    const dict = t();
    const name = customerNameInput.value.trim();
    const address = customerAddressInput.value.trim();
    const errors = [];

    if (!name) errors.push(dict.errName);
    if (serviceKey === "delivery" && !address) errors.push(dict.errAddress);

    if (errors.length > 0) {
      orderFormError.textContent = errors.join(" ");
      orderFormError.hidden = false;
      if (!name) customerNameInput.focus();
      else customerAddressInput.focus();
      return false;
    }

    orderFormError.hidden = true;
    orderFormError.textContent = "";
    return true;
  }

  function getMenuShareUrl() {
    const configured = (store.info.menuUrl || "").trim();
    if (configured) return configured;
    return window.location.href.split("#")[0];
  }

  function renderQrModalContent() {
    const url = getMenuShareUrl();
    const restName = loc(store.info.name);
    const phone = (store.info.phone || "").trim();
    const infoLine = [loc(store.info.hours), loc(store.info.shortAddress)].filter(Boolean).join(" · ");

    if (qrCardBrandEl) qrCardBrandEl.textContent = restName;
    if (qrCardPhoneEl) {
      qrCardPhoneEl.textContent = phone;
      qrCardPhoneEl.hidden = !phone;
    }
    if (qrCardInfoEl) qrCardInfoEl.textContent = infoLine;
    if (qrCardUrlEl) qrCardUrlEl.textContent = url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    if (window.KosharyQR && menuQrSvgEl) {
      window.KosharyQR.renderSvg(menuQrSvgEl, url, { margin: 3 });
    }
  }

  function openQrModal() {
    if (!qrBackdrop) return;
    renderQrModalContent();
    qrBackdrop.classList.add("is-open");
    qrBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (qrCloseBtn) qrCloseBtn.focus();
  }

  function closeQrModal() {
    if (!qrBackdrop) return;
    qrBackdrop.classList.remove("is-open");
    qrBackdrop.setAttribute("aria-hidden", "true");
    if (!cartDrawer.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function openCart() {
    renderCart();
    cartBackdrop.classList.add("is-open");
    cartBackdrop.setAttribute("aria-hidden", "false");
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    cartCloseBtn.focus();
  }

  function closeCart() {
    cartBackdrop.classList.remove("is-open");
    cartBackdrop.setAttribute("aria-hidden", "true");
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ---------- الأحداث ---------- */

  function bindEvents() {
    langToggleBtn.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      try {
        localStorage.setItem(LANG_KEY, lang);
      } catch {
        /* تجاهل */
      }
      applyLanguage();
    });

    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      renderMenu();
    });

    categoryTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      activeCategory = btn.getAttribute("data-category");
      renderCategories();
      renderMenu();
    });

    menuGridEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action][data-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-action");
      if (action === "add" || action === "inc") {
        updateItemQuantity(id, 1, btn);
      } else if (action === "dec") {
        updateItemQuantity(id, -1, null);
      }
    });

    cartItemsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cart-action][data-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      const action = btn.getAttribute("data-cart-action");
      if (action === "inc") {
        updateItemQuantity(id, 1, null);
      } else if (action === "dec") {
        const current = cart[id] || 0;
        if (current <= 1) {
          removeItemWithAnimation(id, btn.closest("[data-cart-row]"));
        } else {
          updateItemQuantity(id, -1, null);
        }
      } else if (action === "remove") {
        removeItemWithAnimation(id, btn.closest("[data-cart-row]"));
      }
    });

    headerCartBtn.addEventListener("click", openCart);
    cartCloseBtn.addEventListener("click", closeCart);
    cartBackdrop.addEventListener("click", closeCart);
    emptyBrowseBtn.addEventListener("click", closeCart);

    serviceButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        serviceKey = btn.getAttribute("data-service");
        orderFormError.hidden = true;
        saveCustomerDraft();
        syncServiceUI();
      });
    });

    [customerNameInput, customerAddressInput, customerPhoneInput, customerNotesInput].forEach((input) => {
      input.addEventListener("input", () => {
        orderFormError.hidden = true;
        saveCustomerDraft();
        updateWhatsAppLink();
      });
    });

    whatsappSendLink.addEventListener("click", (e) => {
      if (!validateOrderForm()) {
        e.preventDefault();
        return;
      }
      const number = (store.info.whatsappNumber || "").replace(/[^\d]/g, "");
      if (!number) {
        e.preventDefault();
        orderFormError.textContent = t().errWaMissing;
        orderFormError.hidden = false;
        return;
      }
      updateWhatsAppLink();
    });

    copyOrderBtn.addEventListener("click", () => {
      if (!validateOrderForm()) return;
      copyWithButtonFeedback(buildWhatsAppMessage(), copyOrderBtn, t().copyOrder);
    });

    clearCartBtn.addEventListener("click", () => {
      cart = {};
      saveCart();
      renderMenu();
      renderCart();
    });

    if (bannerQrBtn) bannerQrBtn.addEventListener("click", openQrModal);
    if (footerQrBtn) footerQrBtn.addEventListener("click", openQrModal);
    if (qrCloseBtn) qrCloseBtn.addEventListener("click", closeQrModal);
    if (qrBackdrop) {
      qrBackdrop.addEventListener("click", (e) => {
        if (e.target === qrBackdrop) closeQrModal();
      });
    }
    if (qrDownloadCardBtn) {
      qrDownloadCardBtn.addEventListener("click", () => {
        if (!window.KosharyQR) return;
        window.KosharyQR.downloadPrintableCardPng({
          url: getMenuShareUrl(),
          lang,
          title: loc(store.info.name),
          badge: t().qrBadge,
          subtitle: t().qrSub,
          phone: (store.info.phone || "").trim(),
          hours: loc(store.info.hours),
          address: loc(store.info.shortAddress),
          filename: "koshary-sheikh-menu-qr-card.png"
        });
      });
    }
    if (qrCopyUrlBtn) {
      qrCopyUrlBtn.addEventListener("click", () => {
        copyWithButtonFeedback(getMenuShareUrl(), qrCopyUrlBtn, t().qrCopyUrl);
      });
    }

    copyPlusCodeBtn.addEventListener("click", () => {
      const code = store.info.plusCode || "7GWG+F3";
      copyWithButtonFeedback(code, copyPlusCodeBtn, code);
    });

    /* تحديث المنيو تلقائيًا لو المالك عدّل في /admin.html في تاب تانية */
    window.addEventListener("storage", (e) => {
      if (e.key === STORE_KEY) {
        store = loadStore();
        cart = loadCart();
        refreshRestaurantChrome();
        renderCategories();
        renderMenu();
        renderCart();
        if (qrBackdrop && qrBackdrop.classList.contains("is-open")) {
          renderQrModalContent();
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeCart();
        closeQrModal();
      }
    });
  }

  loadCustomerDraft();
  applyLanguage();
  bindEvents();
})();
