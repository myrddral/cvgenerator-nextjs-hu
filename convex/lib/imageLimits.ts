/** Profile picture limits, shared by the client form validation and `cvs.setPicture`. */
export const MAX_PICTURE_SIZE_MB = 5
export const MAX_PICTURE_BYTES = MAX_PICTURE_SIZE_MB * 1_000_000

/** `@react-pdf/renderer` images support only JPEG and PNG, so nothing else is accepted. */
export const ACCEPTED_PICTURE_TYPES: readonly string[] = ["image/jpeg", "image/png"]

export function isAcceptedPictureType(contentType: string | undefined): boolean {
  return contentType !== undefined && ACCEPTED_PICTURE_TYPES.includes(contentType)
}
