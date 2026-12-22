import type { TemplateAsset } from '../types'

const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const MAX_IMAGE_PIXELS = 25_000_000
const ACCEPTED_MIME_TYPES = new Set(['image/png', 'image/jpeg'])

function readImageDimensions(url: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('This image could not be opened. Try exporting the template again.'))
    image.src = url
  })
}

export async function loadTemplate(file: File): Promise<TemplateAsset> {
  if (!ACCEPTED_MIME_TYPES.has(file.type)) {
    throw new Error('Choose a PNG or JPG certificate template.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('The template is larger than 20 MB. Compress it and try again.')
  }

  const url = URL.createObjectURL(file)
  try {
    const { width, height } = await readImageDimensions(url)
    if (!width || !height) {
      throw new Error('The template has no readable image dimensions.')
    }
    if (width * height > MAX_IMAGE_PIXELS) {
      throw new Error('The template exceeds 25 megapixels. Resize it before uploading.')
    }
    if (width < 640 || height < 400) {
      throw new Error('Use a template at least 640 × 400 pixels for a clear certificate.')
    }

    return {
      file,
      url,
      name: file.name,
      mimeType: file.type as TemplateAsset['mimeType'],
      width,
      height,
      size: file.size,
    }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

export function releaseTemplate(template: TemplateAsset | null) {
  if (template) URL.revokeObjectURL(template.url)
}
