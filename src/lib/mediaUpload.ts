import { isSupabaseConfigured, supabase } from './supabase';

export type MediaFolder = 'hero' | 'aircraft' | 'team' | 'gallery' | 'sponsors' | 'updates' | 'docs';

export interface UploadResult {
  url: string;
  isLocalPreview: boolean;
}

const MAX_IMAGE_WIDTH = 1600;
const IMAGE_QUALITY = 0.84;

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'asset';
}

function fileToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Optimizes raster images (PNG/JPG/WebP) in the browser:
 * - Resizes down to max 1600px width preserving aspect ratio
 * - Encodes as WebP (falls back to JPEG if browser lacks WebP encoding)
 * - Leaves SVG, GIF, MP4, and PDF files untouched
 */
export async function optimizeImageFile(file: File): Promise<{ blob: Blob; extension: string; contentType: string }> {
  const isRasterImage =
    file.type.startsWith('image/') &&
    file.type !== 'image/svg+xml' &&
    file.type !== 'image/gif';

  if (!isRasterImage) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
    return {
      blob: file,
      extension: ext,
      contentType: file.type || 'application/octet-stream',
    };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const scale = img.naturalWidth > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.naturalWidth : 1;
      const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        resolve({ blob: file, extension: ext, contentType: file.type });
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);

      // Preserve transparency for PNG/WebP via WebP; fallback to JPEG
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.type === 'image/webp') {
            resolve({ blob: webpBlob, extension: 'webp', contentType: 'image/webp' });
            return;
          }
          canvas.toBlob(
            (jpegBlob) => {
              if (jpegBlob) {
                resolve({ blob: jpegBlob, extension: 'jpg', contentType: 'image/jpeg' });
              } else {
                const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
                resolve({ blob: file, extension: ext, contentType: file.type });
              }
            },
            'image/jpeg',
            IMAGE_QUALITY
          );
        },
        'image/webp',
        IMAGE_QUALITY
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      resolve({ blob: file, extension: ext, contentType: file.type });
    };

    img.src = objectUrl;
  });
}

/**
 * Uploads an image/video/PDF to Supabase Storage `media` bucket when configured,
 * or converts to a local preview Data/Object URL when running in Local Preview Mode.
 */
export async function uploadMediaFile(
  file: File,
  folder: MediaFolder,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  onProgress?.(18);
  const { blob, extension, contentType } = await optimizeImageFile(file);
  onProgress?.(48);

  const baseName = sanitizeFilename(file.name.replace(/\.[^.]+$/, ''));
  const path = `${folder}/${Date.now()}-${baseName}.${extension}`;

  if (isSupabaseConfigured && supabase) {
    onProgress?.(70);
    const { error } = await supabase.storage.from('media').upload(path, blob, {
      contentType,
      cacheControl: '31536000',
      upsert: false,
    });

    if (error) {
      throw new Error(`Supabase yükleme hatası: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(path);
    onProgress?.(100);
    return {
      url: publicUrlData.publicUrl,
      isLocalPreview: false,
    };
  }

  // Local Preview Mode fallback (no Supabase env configured yet)
  onProgress?.(82);
  if (blob.size <= 3_500_000) {
    const dataUrl = await fileToDataUrl(blob);
    onProgress?.(100);
    return {
      url: dataUrl,
      isLocalPreview: true,
    };
  }

  // Large MP4/PDF in local preview uses session ObjectURL
  const objectUrl = URL.createObjectURL(blob);
  onProgress?.(100);
  return {
    url: objectUrl,
    isLocalPreview: true,
  };
}
