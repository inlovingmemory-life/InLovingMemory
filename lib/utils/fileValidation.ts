const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
]

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/mov",
  "video/quicktime",
  "video/webm",
  "video/mpeg",
]

export const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES]

export const MAX_FILE_SIZE_MB = 25
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: "Only images and short videos are allowed." }
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: `File must be under ${MAX_FILE_SIZE_MB} MB.` }
  }
  return { valid: true }
}

export function validateFiles(
  files: File[],
  maxCount = 3
): { valid: boolean; error?: string } {
  if (files.length > maxCount) {
    return { valid: false, error: `Maximum ${maxCount} files allowed.` }
  }
  for (const file of files) {
    const result = validateFile(file)
    if (!result.valid) return result
  }
  return { valid: true }
}

export function isImage(fileType: string): boolean {
  return ALLOWED_IMAGE_TYPES.includes(fileType)
}

export function isVideo(fileType: string): boolean {
  return ALLOWED_VIDEO_TYPES.includes(fileType)
}
