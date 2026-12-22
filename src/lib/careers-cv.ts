export const CV_MAX_BYTES = 5 * 1024 * 1024;

export const CV_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

const CV_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

export function cvFileNameAllowed(name: string): boolean {
  const lower = name.trim().toLowerCase();
  return CV_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/** Client-side check before submit (type and/or filename). */
export function isClientCvFileAcceptable(file: File): boolean {
  if (file.size <= 0 || file.size > CV_MAX_BYTES) return false;
  if (CV_MIME_TYPES.includes(file.type as (typeof CV_MIME_TYPES)[number])) return true;
  return cvFileNameAllowed(file.name);
}

export function detectCvContentType(
  bytes: Uint8Array,
  fileName?: string,
): (typeof CV_MIME_TYPES)[number] | null {
  if (bytes.length >= 4 && String.fromCharCode(...bytes.subarray(0, 4)) === "%PDF") {
    return "application/pdf";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0
  ) {
    return "application/msword";
  }
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    const name = fileName?.trim().toLowerCase() ?? "";
    if (name.endsWith(".docx")) {
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }
    return null;
  }
  return null;
}

export const CV_REQUIRED_MESSAGE =
  "Upload your CV as a PDF, DOC or DOCX file (5 MB or smaller). A CV is required for every role.";