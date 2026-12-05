const RGB_MAX = 255;
const LUMINANCE_THRESHOLD = 0.179;

export function getContrastColor(hex: string): string {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / RGB_MAX;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance =
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > LUMINANCE_THRESHOLD ? "#000000" : "#FFFFFF";
}
