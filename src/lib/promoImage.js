// Imagen de una publicación (1080 × 1350, el formato vertical que WhatsApp e
// Instagram muestran entero) dibujada en un <canvas> del navegador: foto del
// producto, etiqueta, precio, precio de Amazon tachado y nombre de la tienda.
// Las fotos de Amazon permiten usarse en un canvas (Access-Control-Allow-Origin).
import { formatPrice } from "./format.js";
import { amazonImage } from "./images.js";

export const PROMO_SIZE = { width: 1080, height: 1350 };

const C = {
  ink50: "#faf9f7",
  ink100: "#f3f2ef",
  ink300: "#d3d0c9",
  ink500: "#7c786f",
  ink950: "#100f0e",
  brand600: "#c23b20",
  white: "#ffffff",
};
const FONT = `Inter, ui-sans-serif, system-ui, sans-serif`;
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar la foto: ${src}`));
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Texto con espaciado entre letras (para etiquetas en mayúsculas). */
function spacedText(ctx, text, x, y, spacing) {
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = "0px";
    return;
  }
  ctx.fillText(text, x, y);
}

/** Parte `text` en como mucho `maxLines` líneas de `maxWidth` (con «…»). */
function wrapLines(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.includes(" ") && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, last.lastIndexOf(" "));
  }
  kept[maxLines - 1] = `${last.replace(/[\s,;:–—…-]+$/, "")}…`;
  return kept;
}

/**
 * Dibuja la publicación de un producto y la devuelve como archivo PNG.
 * @param {object} product
 * @param {{ label: string, accent?: boolean, storeName: string }} options
 * @returns {Promise<File>}
 */
export async function renderPromoImage(product, { label, accent = false, storeName }) {
  await Promise.all([
    document.fonts?.load(font(800, 40)),
    document.fonts?.load(font(600, 40)),
  ]).catch(() => {});

  const { width: W, height: H } = PROMO_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = C.white;
  ctx.fillRect(0, 0, W, H);

  // Cabecera con la etiqueta.
  const headerH = 120;
  ctx.fillStyle = accent ? C.brand600 : C.ink950;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = C.white;
  ctx.font = font(800, 46);
  spacedText(ctx, label.toUpperCase(), 64, 78, 4);

  // Foto sobre un panel gris claro (el blanco de la foto se funde con él).
  const panel = { x: 0, y: headerH, w: W, h: 700 };
  ctx.fillStyle = C.ink100;
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  const img = await loadImage(amazonImage(product.image, 1000));
  const pad = 80;
  const scale = Math.min(
    (panel.w - pad * 2) / img.naturalWidth,
    (panel.h - pad * 2) / img.naturalHeight,
  );
  const iw = img.naturalWidth * scale;
  const ih = img.naturalHeight * scale;
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(img, (W - iw) / 2, panel.y + (panel.h - ih) / 2, iw, ih);
  ctx.globalCompositeOperation = "source-over";

  if (product.discount != null) {
    ctx.font = font(800, 60);
    const text = `−${product.discount} %`;
    const tw = ctx.measureText(text).width;
    roundRect(ctx, 56, panel.y + 48, tw + 56, 96, 12, C.brand600);
    ctx.fillStyle = C.white;
    ctx.fillText(text, 84, panel.y + 118);
  }

  // Marca, nombre y precio.
  let y = panel.y + panel.h + 78;
  const left = 64;
  const maxW = W - left * 2;
  if (product.brandName) {
    ctx.fillStyle = C.ink500;
    ctx.font = font(700, 30);
    spacedText(ctx, product.brandName.toUpperCase(), left, y, 3);
    y += 64;
  } else {
    y += 16;
  }
  ctx.fillStyle = C.ink950;
  ctx.font = font(600, 50);
  const lines = wrapLines(ctx, product.shortTitle, maxW, product.brandName ? 2 : 3);
  for (const line of lines) {
    ctx.fillText(line, left, y);
    y += 62;
  }

  const priceY = H - 150;
  ctx.font = font(800, 112);
  const price = formatPrice(product.price);
  ctx.fillText(price, left - 4, priceY);
  if (product.discount != null) {
    const px = left + ctx.measureText(price).width + 36;
    ctx.font = font(500, 44);
    ctx.fillStyle = C.ink500;
    const original = formatPrice(product.originalPrice);
    ctx.fillText(original, px, priceY - 46);
    const ow = ctx.measureText(original).width;
    ctx.fillRect(px, priceY - 62, ow, 4);
    ctx.font = font(500, 30);
    ctx.fillText("en Amazon", px, priceY);
  }

  // Pie con la tienda.
  const footerH = 96;
  ctx.fillStyle = C.ink950;
  ctx.fillRect(0, H - footerH, W, footerH);
  ctx.fillStyle = C.white;
  ctx.font = font(800, 38);
  ctx.fillText(storeName, left, H - 36);
  ctx.fillStyle = C.ink300;
  ctx.font = font(500, 28);
  const tagline = "Nuevo y precintado · Pide por WhatsApp";
  ctx.fillText(tagline, W - left - ctx.measureText(tagline).width, H - 38);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  return new File([blob], `${product.id}.png`, { type: "image/png" });
}
