import { put, del } from '@vercel/blob'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_IMAGE_BYTES = 8 * 1024 * 1024 // 8MB

export function assertValidImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Unsupported file type. Please upload a JPEG, PNG, WEBP, or GIF image.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large. Maximum size is 8MB.')
  }
}

export async function uploadImage(file: File, folder: string) {
  assertValidImage(file)
  const filename = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '-')}`
  const blob = await put(filename, file, {
    access: 'public',
    addRandomSuffix: true,
  })
  return blob.url
}

export async function deleteImage(url: string) {
  try {
    await del(url)
  } catch {
    // best-effort cleanup; ignore failures (e.g. already deleted, or a non-Blob URL)
  }
}
