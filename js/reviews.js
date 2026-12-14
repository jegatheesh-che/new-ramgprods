// ================================================
// RAMG PRODUCTION — DYNAMIC FIRESTORE REVIEWS (OPTIMIZED)
// Instant sessionStorage cache + Cloudinary avatar sizing + background sync
// ================================================

import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const REVIEWS_CACHE_KEY = "ramg_cache_reviews_v1";

function renderReviews(reviewsGrid, items) {
  reviewsGrid.innerHTML = "";
  const frag = document.createDocumentFragment();
  items.forEach((item, index) => {
    frag.appendChild(createReviewCardDOM(item, index));
  });
  reviewsGrid.appendChild(frag);

  if (typeof window.initReviewFilters === "function") {
    window.initReviewFilters();
  }
  if (typeof window.initScrollReveal === "function") {
    window.initScrollReveal();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const reviewsGrid = document.querySelector(".reviews-grid");
  if (reviewsGrid) {
    try {
      const cachedRaw = sessionStorage.getItem(REVIEWS_CACHE_KEY);
      if (cachedRaw) {
        const cachedItems = JSON.parse(cachedRaw);
        if (Array.isArray(cachedItems) && cachedItems.length > 0) {
          renderReviews(reviewsGrid, cachedItems);
        }
      }
    } catch (e) {}
  }
  loadFirestoreReviews();
});

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getAvatarThumbUrl(url) {
  if (!url || typeof url !== "string") return "";
  const marker = "/image/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1 || !url.includes("res.cloudinary.com/")) return url;
  const after = url.slice(idx + marker.length);
  if (/^(?:[a-z]_[^/]+,?)+(\/|$)/i.test(after) && !/^v\d+\//.test(after)) {
    return url;
  }
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto:good,c_fill,g_face,w_160,h_160/${after}`;
}

function renderStars(rating = 5) {
  const num = parseInt(rating, 10) || 5;
  return "★".repeat(num) + "☆".repeat(5 - num);
}

async function loadFirestoreReviews() {
  const reviewsGrid = document.querySelector(".reviews-grid");
  if (!reviewsGrid) return;

  try {
    const querySnapshot = await getDocs(collection(db, "reviews"));
    if (querySnapshot.empty) return;

    const items = [];
    querySnapshot.forEach((docSnap) => {
      items.push({ id: docSnap.id, ...docSnap.data() });
    });

    items.sort((a, b) => (a.order || 0) - (b.order || 0));

    if (items.length > 0) {
      const serialized = JSON.stringify(items.map(({ createdAt, updatedAt, ...rest }) => rest));
      let prevSerialized = null;
      try { prevSerialized = sessionStorage.getItem(REVIEWS_CACHE_KEY); } catch (e) {}

      if (prevSerialized !== serialized) {
        renderReviews(reviewsGrid, items);
        try { sessionStorage.setItem(REVIEWS_CACHE_KEY, serialized); } catch (e) {}
      }
    }
  } catch (err) {
    console.warn("[Firestore Reviews] Displaying pre-hydrated reviews:", err);
  }
}

function createReviewCardDOM(item, index = 0) {
  const card = document.createElement("article");
  const delayClass = index % 3 === 1 ? "reveal-delay-1" : index % 3 === 2 ? "reveal-delay-2" : "";
  card.className = `review-card reveal ${delayClass}`;
  card.dataset.category = item.category || "wedding";

  const defaultAvatar = "assets/images/excellents/DSC09416.webp";
  const avatarSrc = item.avatarUrl ? getAvatarThumbUrl(item.avatarUrl) : defaultAvatar;
  const starsString = renderStars(item.stars || 5);

  card.innerHTML = `
    <div class="review-card__header">
      <div class="review-card__avatar">
        <img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(item.name || "Client")}" loading="lazy" decoding="async" />
      </div>
      <div>
        <h3 class="review-card__name">${escapeHtml(item.name || "Anonymous Couple")}</h3>
        <p class="review-card__location">${escapeHtml(item.subtitle || "Client Story")}</p>
      </div>
    </div>
    <div class="review-card__stars">${starsString}</div>
    <p class="review-card__text">
      &ldquo;${escapeHtml(item.text || "")}&rdquo;
    </p>
    <div class="review-card__footer">
      <span class="review-card__badge">${escapeHtml(item.badge || "Verified Client")}</span>
    </div>
  `;

  return card;
}
