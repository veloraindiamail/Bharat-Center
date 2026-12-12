import type {UploadedOrderDocument} from '../data/mockPreviewData';

const MAX_IMAGE_WIDTH = 900;
const INITIAL_JPEG_QUALITY = 0.65;
const MAX_SINGLE_BASE64_CHARS = 195_000; // ~145 KB binary equivalent, well under 150 KB
const MAX_TOTAL_DOCS_CHARS = 720_000; // Keep total Firestore order doc safely under 1 MB limit

/**
 * Compresses JPG/PNG/WebP image files via HTML5 <canvas> (max width 900px, JPEG quality 0.65)
 * into a lightweight Base64 Data URL well under 150 KB for Free-Tier Firestore storage.
 * Returns undefined for PDFs or non-image files (which keep clean metadata only).
 */
export async function compressImageForFirestore(file: File): Promise<string | undefined> {
  if (!file.type.startsWith('image/')) {
    return undefined;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let targetWidth = img.naturalWidth || img.width;
        let targetHeight = img.naturalHeight || img.height;

        if (targetWidth > MAX_IMAGE_WIDTH) {
          const ratio = MAX_IMAGE_WIDTH / targetWidth;
          targetWidth = MAX_IMAGE_WIDTH;
          targetHeight = Math.max(1, Math.round(targetHeight * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(undefined);
          return;
        }

        // White background so transparent PNGs (e.g. signatures) remain crisp in JPEG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        let quality = INITIAL_JPEG_QUALITY;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);

        // If still over ~145 KB, step down quality / dimensions cleanly
        while (dataUrl.length > MAX_SINGLE_BASE64_CHARS && quality > 0.3) {
          quality = Math.max(0.28, quality - 0.12);
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > MAX_SINGLE_BASE64_CHARS) {
          const shrinkRatio = 0.72;
          canvas.width = Math.max(240, Math.round(canvas.width * shrinkRatio));
          canvas.height = Math.max(240, Math.round(canvas.height * shrinkRatio));
          const ctx2 = canvas.getContext('2d');
          if (ctx2) {
            ctx2.fillStyle = '#FFFFFF';
            ctx2.fillRect(0, 0, canvas.width, canvas.height);
            ctx2.drawImage(img, 0, 0, canvas.width, canvas.height);
            dataUrl = canvas.toDataURL('image/jpeg', 0.45);
          }
        }

        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl.length <= MAX_SINGLE_BASE64_CHARS * 1.15 ? dataUrl : undefined);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(undefined);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(undefined);
    };

    img.src = objectUrl;
  });
}

/**
 * Ensures the combined previewDataUrl payload across all documents inside a single
 * Firestore order document remains safely below Firestore's 1 MB document limit.
 */
export function fitDocumentsToFirestoreBudget(
  docs: UploadedOrderDocument[]
): UploadedOrderDocument[] {
  let runningChars = 0;
  return docs.map((doc) => {
    if (!doc.previewDataUrl) {
      return {...doc, previewDataUrl: undefined};
    }
    if (runningChars + doc.previewDataUrl.length <= MAX_TOTAL_DOCS_CHARS) {
      runningChars += doc.previewDataUrl.length;
      return doc;
    }
    // Preserve full file metadata while dropping preview if document budget would be exceeded
    return {
      ...doc,
      previewDataUrl: undefined,
    };
  });
}
