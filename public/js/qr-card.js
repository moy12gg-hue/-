/* ==========================================================================
   أداة توليد باركود QR للمنيو + كارت جاهز للطباعة (بدون أي خدمات خارجية)
   Offline QR Code Renderer & Printable Restaurant Card Exporter
   ========================================================================== */

(function () {
  "use strict";

  function buildQr(text, ecLevel) {
    if (typeof window.qrcode !== "function") {
      throw new Error("QR library not loaded");
    }
    const safeText = String(text || "").trim() || window.location.href;
    const qr = window.qrcode(0, ecLevel || "M");
    qr.addData(safeText, "Byte");
    qr.make();
    return qr;
  }

  function createSvgMarkup(text, opts) {
    const options = opts || {};
    const fg = options.fg || "#1d120c";
    const bg = options.bg || "#ffffff";
    const margin = typeof options.margin === "number" ? options.margin : 4;
    const qr = buildQr(text, options.ecLevel || "M");
    const count = qr.getModuleCount();
    const total = count + margin * 2;

    let pathD = "";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          pathD += `M${c + margin},${r + margin}h1v1h-1z`;
        }
      }
    }

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" shape-rendering="crispEdges">`,
      `<rect width="${total}" height="${total}" fill="${bg}"/>`,
      `<path d="${pathD}" fill="${fg}"/>`,
      `</svg>`
    ].join("");
  }

  function renderSvg(container, text, opts) {
    if (!container) return false;
    try {
      container.innerHTML = createSvgMarkup(text, opts);
      return true;
    } catch {
      container.textContent = "QR";
      return false;
    }
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function downloadSvg(text, filename, opts) {
    const markup = createSvgMarkup(text, opts);
    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    triggerBlobDownload(blob, filename || "menu-qr.svg");
  }

  function drawQrOnCanvas(ctx, qr, x, y, size, fg, bg) {
    const count = qr.getModuleCount();
    const margin = 4;
    const totalModules = count + margin * 2;
    const moduleSize = Math.floor(size / totalModules);
    const actualSize = moduleSize * totalModules;
    const offsetX = Math.round(x + (size - actualSize) / 2);
    const offsetY = Math.round(y + (size - actualSize) / 2);

    ctx.fillStyle = bg || "#ffffff";
    ctx.fillRect(offsetX, offsetY, actualSize, actualSize);

    ctx.fillStyle = fg || "#1d120c";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            offsetX + (c + margin) * moduleSize,
            offsetY + (r + margin) * moduleSize,
            moduleSize,
            moduleSize
          );
        }
      }
    }
  }

  function downloadQrPng(text, filename, size) {
    const px = size || 1024;
    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const qr = buildQr(text, "M");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, px, px);
    drawQrOnCanvas(ctx, qr, 0, 0, px, "#1d120c", "#ffffff");

    canvas.toBlob((blob) => {
      if (blob) triggerBlobDownload(blob, filename || "menu-qr.png");
    }, "image/png");
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  async function downloadPrintableCardPng(opts) {
    const o = opts || {};
    const url = String(o.url || "").trim() || window.location.href;
    const lang = o.lang === "en" ? "en" : "ar";
    const title = o.title || (lang === "en" ? "Koshary Sheikh El Balad" : "كشري شيخ البلد");
    const badge = o.badge || (lang === "en" ? "Scan to View Menu" : "امسح الكود لفتح المنيو");
    const subtitle = o.subtitle || (lang === "en" ? "Order easily via WhatsApp" : "تصفح المنيو واطلب بسهولة عبر واتساب");
    const phone = o.phone || "";
    const hours = o.hours || "";
    const address = o.address || "";
    const filename = o.filename || "koshary-menu-qr-card.png";

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        /* تجاهل */
      }
    }

    const W = 1080;
    const H = 1420;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontDisplay = lang === "en"
      ? '"Plus Jakarta Sans", "Cairo", sans-serif'
      : '"Cairo", "Tajawal", sans-serif';

    ctx.direction = lang === "en" ? "ltr" : "rtl";
    ctx.textAlign = "center";

    /* الخلفية الكريمية */
    ctx.fillStyle = "#fbf7f0";
    ctx.fillRect(0, 0, W, H);

    /* إطار الكارت الخارجي */
    ctx.save();
    roundRect(ctx, 48, 48, W - 96, H - 96, 36);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#24160f";
    ctx.stroke();
    ctx.clip();

    /* شريط علوي أحمر الصلصة */
    ctx.fillStyle = "#b42824";
    ctx.fillRect(48, 48, W - 96, 26);

    /* شريط سفلي بني داكن */
    ctx.fillStyle = "#24160f";
    ctx.fillRect(48, H - 68, W - 96, 20);
    ctx.restore();

    /* اسم المطعم */
    ctx.fillStyle = "#24160f";
    ctx.font = `800 68px ${fontDisplay}`;
    ctx.fillText(title, W / 2, 185);

    /* شارة نوع الباركود */
    ctx.font = `700 32px ${fontDisplay}`;
    const badgeMetrics = ctx.measureText(badge);
    const badgeW = Math.min(W - 180, Math.max(360, badgeMetrics.width + 76));
    const badgeH = 66;
    const badgeX = (W - badgeW) / 2;
    const badgeY = 228;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.fillStyle = "#faeae9";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#b42824";
    ctx.stroke();

    ctx.fillStyle = "#b42824";
    ctx.fillText(badge, W / 2, badgeY + 45);

    /* وصف قصير */
    ctx.fillStyle = "#4a3428";
    ctx.font = `600 31px ${fontDisplay}`;
    ctx.fillText(subtitle, W / 2, 355);

    /* إطار الباركود الأبيض */
    const frameSize = 680;
    const frameX = (W - frameSize) / 2;
    const frameY = 408;
    roundRect(ctx, frameX, frameY, frameSize, frameSize, 28);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#d4c1a8";
    ctx.stroke();

    const qr = buildQr(url, "M");
    drawQrOnCanvas(ctx, qr, frameX + 26, frameY + 26, frameSize - 52, "#1d120c", "#ffffff");

    /* خط فاصل خفيف */
    ctx.strokeStyle = "#e5d8c5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 1140);
    ctx.lineTo(W - 140, 1140);
    ctx.stroke();

    /* بيانات التواصل */
    if (phone) {
      ctx.fillStyle = "#24160f";
      ctx.font = `800 44px ${fontDisplay}`;
      ctx.direction = "ltr";
      ctx.fillText(phone, W / 2, 1208);
      ctx.direction = lang === "en" ? "ltr" : "rtl";
    }

    const metaParts = [hours, address].filter(Boolean).join("  ·  ");
    if (metaParts) {
      ctx.fillStyle = "#6e5242";
      ctx.font = `700 28px ${fontDisplay}`;
      ctx.fillText(metaParts, W / 2, 1262);
    }

    /* رابط مختصر أسفل الكارت */
    const displayUrl = url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    const truncated = displayUrl.length > 56 ? `${displayUrl.slice(0, 53)}...` : displayUrl;
    ctx.fillStyle = "#8a6d5a";
    ctx.font = `500 21px "Plus Jakarta Sans", monospace`;
    ctx.direction = "ltr";
    ctx.fillText(truncated, W / 2, 1316);

    canvas.toBlob((blob) => {
      if (blob) triggerBlobDownload(blob, filename);
    }, "image/png");
  }

  window.KosharyQR = {
    buildQr,
    createSvgMarkup,
    renderSvg,
    downloadSvg,
    downloadQrPng,
    downloadPrintableCardPng
  };
})();
