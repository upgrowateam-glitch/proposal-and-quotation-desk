const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024; // 5 MB raw upload limit
const MAX_DATA_URL_LENGTH = 42000; // Safe margin under Google Sheets 50k cell limit

export async function processImageUpload(
  file: File,
  maxWidth = 420,
  maxHeight = 200
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Please upload a PNG, JPG, WEBP, or SVG image.");
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error("Image file size must be under 5 MB.");
  }

  if (file.type === "image/svg+xml") {
    const text = await file.text();
    const base64 = btoa(unescape(encodeURIComponent(text)));
    const dataUrl = `data:image/svg+xml;base64,${base64}`;
    if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
      return dataUrl;
    }
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not read image file."));
      image.src = bitmapUrl;
    });

    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    // Try PNG first to preserve transparency for logos & signatures
    let result = canvas.toDataURL("image/png");
    if (result.length <= MAX_DATA_URL_LENGTH) {
      return result;
    }

    // Fallback to WEBP/JPEG quality steps if PNG is too large
    for (const quality of [0.85, 0.7, 0.55, 0.4]) {
      result = canvas.toDataURL("image/webp", quality);
      if (result.length <= MAX_DATA_URL_LENGTH) {
        return result;
      }
    }

    // Final smaller dimension pass
    canvas.width = Math.max(1, Math.round(width * 0.65));
    canvas.height = Math.max(1, Math.round(height * 0.65));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    result = canvas.toDataURL("image/jpeg", 0.75);
    if (result.length > MAX_DATA_URL_LENGTH) {
      throw new Error(
        "Image is too complex to store. Please choose a simpler logo or signature."
      );
    }
    return result;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
