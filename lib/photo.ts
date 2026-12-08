/** The database takes at most 400,000 base64 characters, about 300 KB. */
const MAX_BASE64 = 400_000;

/** Shrinks a picked image to base64 JPEG. Drawing it anew also drops its location data. */
export async function shrinkPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  try {
    for (const [size, quality] of [[1600, 0.75], [1280, 0.7], [1024, 0.6], [800, 0.5]]) {
      const scale = Math.min(1, size / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      // JPEG has no transparency
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", quality).split(",")[1];
      if (data.length <= MAX_BASE64) return data;
    }
  } finally {
    image.close();
  }
  throw new Error("Photo too detailed to shrink");
}
