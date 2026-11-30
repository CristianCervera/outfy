/**
 * Downscales a photo in the browser before uploading it, so a 12 MP camera
 * shot does not take ages on mobile data. EXIF orientation is applied.
 */
export async function prepareImage(
  file: File,
  maxSize = 1600,
): Promise<{ blob: Blob; url: string }> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.88),
    );
    return { blob, url: URL.createObjectURL(blob) };
  } catch {
    // Formats the browser cannot decode (e.g. HEIC on desktop): send as is.
    return { blob: file, url: URL.createObjectURL(file) };
  }
}
