import type { Photo } from '../types'

/** Widest a 3:2 frame may be before the photo inside it would be enlarged. */
export function frameWidth(photo: Photo): number {
  return Math.min(photo.width, Math.floor(photo.height * 1.5))
}
