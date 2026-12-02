import { supabase } from '@/lib/supabase';

const PART_IMAGES_BUCKET = 'part-images';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export type PartImageError = 'invalidType' | 'tooLarge' | 'uploadFailed';

export class PartImageUploadError extends Error {
  readonly reason: PartImageError;
  constructor(reason: PartImageError) {
    super(`Part image upload failed: ${reason}`);
    this.reason = reason;
  }
}

function extensionFor(type: string): string {
  if (type === 'image/png') return 'png';
  if (type === 'image/webp') return 'webp';
  return 'jpg';
}

export async function uploadPartImage(file: File): Promise<string> {
  const session = await supabase.auth.getSession();
  if (!session.data.session) throw new PartImageUploadError('uploadFailed');

  const type = file.type.toLowerCase();
  if (!ALLOWED_IMAGE_TYPES.includes(type)) throw new PartImageUploadError('invalidType');
  if (file.size > MAX_IMAGE_BYTES) throw new PartImageUploadError('tooLarge');

  const userId = session.data.session.user.id;
  const path = `${userId}/part-${crypto.randomUUID()}.${extensionFor(type)}`;
  const { error } = await supabase.storage.from(PART_IMAGES_BUCKET).upload(path, file, {
    contentType: type,
    upsert: false,
  });
  if (error) throw new PartImageUploadError('uploadFailed');
  return path;
}

export async function getPartImageUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(PART_IMAGES_BUCKET).createSignedUrl(path, 3600);
  if (error || !data) return null;
  return data.signedUrl;
}
