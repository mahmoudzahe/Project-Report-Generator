import {
  LOGO_JPEG_QUALITY,
  LOGO_MIME_TYPES,
  MAX_LOGO_BYTES,
  MAX_LOGO_HEIGHT,
  MAX_LOGO_WIDTH,
} from "../constants";

export async function prepareLogo(file: File): Promise<string> {
  if (!LOGO_MIME_TYPES.some((type) => type === file.type)) {
    throw new Error("Choose a PNG or JPEG image.");
  }
  if (file.size > MAX_LOGO_BYTES) {
    throw new Error("The logo must be 10 MB or smaller.");
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("The selected image is invalid.");
    }
    const scale = Math.min(
      MAX_LOGO_WIDTH / image.naturalWidth,
      MAX_LOGO_HEIGHT / image.naturalHeight,
      1,
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image processing is unavailable.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL(file.type, LOGO_JPEG_QUALITY);
    if (!data.startsWith("data:image/"))
      throw new Error("Could not process the logo.");
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}
