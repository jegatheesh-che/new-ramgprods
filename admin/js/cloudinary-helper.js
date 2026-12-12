// ================================================
// RAMG PRODUCTION — ADMIN CLOUDINARY & HTML HELPERS
// ================================================

export const CLOUD_NAME = "zci3mfhd";
export const UPLOAD_PRESET = "website_gallery";
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const MAX_DIRECT_UPLOAD_BYTES = 9.5 * 1024 * 1024;
const SKIP_COMPRESS_BYTES = 1.2 * 1024 * 1024;

/**
 * Escapes HTML special characters to prevent markup injection in template strings.
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Compresses and downscales large images in-browser to WebP so uploads stay well
 * under Cloudinary's 10 MB free-plan file limit.
 */
export async function compressImageToWebP(file, maxDimension = 2400) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    return file;
  }
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }
  if (file.type === "image/webp" && file.size <= SKIP_COMPRESS_BYTES) {
    return file;
  }

  let bitmap = null;
  let fallbackImg = null;
  let objectUrl = null;

  try {
    let srcWidth = 0;
    let srcHeight = 0;
    let drawSource = null;

    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      } catch {
        bitmap = await createImageBitmap(file);
      }
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
      drawSource = bitmap;
    } else {
      objectUrl = URL.createObjectURL(file);
      fallbackImg = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = objectUrl;
      });
      srcWidth = fallbackImg.naturalWidth || fallbackImg.width;
      srcHeight = fallbackImg.naturalHeight || fallbackImg.height;
      drawSource = fallbackImg;
    }

    if (!srcWidth || !srcHeight) {
      return file;
    }

    const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);

    const qualities = [0.92, 0.86, 0.78];
    for (const quality of qualities) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (blob && blob.size <= MAX_DIRECT_UPLOAD_BYTES) {
        const stem = (file.name || "image").replace(/\.[^/.]+$/, "");
        return new File([blob], `${stem}.webp`, { type: "image/webp" });
      }
    }

    if (file.size <= MAX_DIRECT_UPLOAD_BYTES) {
      return file;
    }
    throw new Error("Image is larger than 10 MB even after compression. Please use a smaller file.");
  } catch (err) {
    if (file.size <= MAX_DIRECT_UPLOAD_BYTES) {
      return file;
    }
    throw err instanceof Error ? err : new Error("Image exceeds 10 MB limit and could not be compressed.");
  } finally {
    if (bitmap && typeof bitmap.close === "function") bitmap.close();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Compresses an image if needed and uploads it to Cloudinary using the unsigned preset.
 */
export async function uploadImageToCloudinary(file, folder = "website-gallery") {
  const preparedFile = await compressImageToWebP(file);
  const formData = new FormData();
  formData.append("file", preparedFile);
  formData.append("upload_preset", UPLOAD_PRESET);
  if (folder) {
    formData.append("folder", folder);
  }

  const uploadRes = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: "POST",
    body: formData
  });

  const rawText = await uploadRes.text();
  let uploadData = {};
  try {
    uploadData = JSON.parse(rawText);
  } catch {
    uploadData = {};
  }

  if (!uploadRes.ok) {
    throw new Error(uploadData.error?.message || `Cloudinary upload failed (${uploadRes.status}).`);
  }

  return {
    secureUrl: uploadData.secure_url,
    publicId: uploadData.public_id
  };
}
