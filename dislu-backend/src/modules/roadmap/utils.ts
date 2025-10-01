/**
 * Converts bytes to megabytes.
 * @param bytes Number of bytes.
 * @returns Number of megabytes.
 */
export function bytesToMb(bytes: number): number {
  return bytes / (1024 * 1024);
}
