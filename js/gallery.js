// ================================================
// RAMG PRODUCTION — DYNAMIC FIRESTORE GALLERY (OPTIMIZED)
// Instant sessionStorage cache + Cloudinary responsive WebP + background sync
// ================================================

import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const GALLERY_CACHE_KEY = "ramg_cache_gallery_v1";

function renderGalleryItems(galleryMasonry, items) {
  galleryMasonry.innerHTML = "";
  const frag = document.createDocumentFragment();
  items.forEach((item, index) => {
    frag.appendChild(createGalleryCardDOM(item, index));
  });
  galleryMasonry.appendChild(frag);

  if (typeof window.initScrollReveal === "function") {
    window.initScrollReveal();
  }
  if (typeof window.initGalleryInteractions === "function") {
    window.initGalleryInteractions();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const galleryMasonry = document.getElementById("galleryMasonry");
  if (galleryMasonry) {
    try {
      const cachedRaw = sessionStorage.getItem(GALLERY_CACHE_KEY);
      if (cachedRaw) {
        const cachedItems = JSON.parse(cachedRaw);
        if (Array.isArray(cachedItems) && cachedItems.length > 0) {
          renderGalleryItems(galleryMasonry, cachedItems);
        }
      }
    } catch (e) {}
  }

  if (typeof window.initGalleryInteractions === "function") {
    window.initGalleryInteractions();
  }
  loadFirestoreGallery();
});

async function loadFirestoreGallery() {
  const galleryMasonry = document.getElementById("galleryMasonry");
  if (!galleryMasonry) return;

  try {
    const querySnapshot = await getDocs(collection(db, "gallery"));

    if (querySnapshot.empty) {
      return;
    }

    const items = [];
    querySnapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...docSnap.data() });
    });

    items.sort((a, b) => (a.order || 0) - (b.order || 0));

    if (items.length > 0) {
      const serialized = JSON.stringify(items.map(({ createdAt, updatedAt, ...rest }) => rest));
      let prevSerialized = null;
      try { prevSerialized = sessionStorage.getItem(GALLERY_CACHE_KEY); } catch (e) {}

      if (prevSerialized !== serialized || galleryMasonry.children.length === 0) {
        renderGalleryItems(galleryMasonry, items);
        try { sessionStorage.setItem(GALLERY_CACHE_KEY, serialized); } catch (e) {}
      }
    }
  } catch (error) {
    console.warn("[Firestore Gallery] Notice loading gallery:", error);
  }
}

function getOptimizedCloudinaryUrl(url, width = 900) {
  if (!url || typeof url !== "string") return "";
  const marker = "/image/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1 || !url.includes("res.cloudinary.com/")) return url;
  const after = url.slice(idx + marker.length);
  // Skip if already transformed
  if (/^(?:[a-z]_[^/]+,?)+(\/|$)/i.test(after) && !/^v\d+\//.test(after)) {
    return url;
  }
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto:good,c_limit,w_${width}/${after}`;
}

function extractYoutubeId(input) {
  if (!input) return "";
  input = String(input).trim();
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = input.match(regExp);
  if (match && match[2] && match[2].length === 11) {
    return match[2];
  }
  const clean = input.split(/[?&#]/)[0].replace(/^.*[\\\/]/, "");
  return clean.length === 11 ? clean : input;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function createGalleryCardDOM(item, index = 0) {
  const card = document.createElement("div");
  card.className = `gallery-card ${item.tiltClass || ""} reveal`;
  card.dataset.id = item.id;
  card.dataset.category = item.category || "uncategorized";
  card.dataset.title = item.title || "";

  const isEager = index < 3;
  const loadAttr = isEager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';

  if (item.mediaType === "video") {
    const cleanYtId = extractYoutubeId(item.youtubeId);
    card.setAttribute("data-youtube-id", cleanYtId);

    const customThumb = item.cloudinaryUrl || item.imageUrl || "";
    const gridWidth = window.innerWidth <= 768 ? 720 : 900;
    const primaryThumb = customThumb
      ? getOptimizedCloudinaryUrl(customThumb, gridWidth)
      : `https://img.youtube.com/vi/${cleanYtId}/hqdefault.jpg`;
    const mqThumb = `https://img.youtube.com/vi/${cleanYtId}/mqdefault.jpg`;
    const brandFallback = `assets/images/ramg-prods-logo.webp`;

    const onerrorAttr = `if(!this.dataset.failStep){this.dataset.failStep=1;this.src='${escapeHtml(mqThumb)}';}else{this.src='${brandFallback}';}`;

    card.innerHTML = `
      <img src="${escapeHtml(primaryThumb)}" alt="${escapeHtml(item.title || "Video")}" ${loadAttr} decoding="async" onerror="${onerrorAttr}" />
      <div class="gallery-card__video-badge">
        <svg viewBox="0 0 24 24">
          <polygon points="6 3 20 12 6 21 6 3"></polygon>
        </svg>
      </div>
      <div class="gallery-card__expand">&#10530;</div>
    `;
  } else {
    const rawUrl = item.cloudinaryUrl || item.imageUrl || "";
    const gridWidth = window.innerWidth <= 768 ? 720 : 900;
    const gridUrl = getOptimizedCloudinaryUrl(rawUrl, gridWidth);
    const fullUrl = getOptimizedCloudinaryUrl(rawUrl, 1800);
    card.setAttribute("data-image-url", gridUrl);
    card.setAttribute("data-full-url", fullUrl);
    card.innerHTML = `
      <img src="${escapeHtml(gridUrl)}" alt="${escapeHtml(item.title || "Photo")}" ${loadAttr} decoding="async" />
      <div class="gallery-card__expand">&#10530;</div>
    `;
  }

  return card;
}
