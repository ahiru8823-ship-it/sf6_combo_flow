import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";

export function encodeState(obj: unknown): string {
  const json = JSON.stringify(obj);
  return compressToEncodedURIComponent(json);
}

export function decodeState<T>(encoded: string): T | null {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
