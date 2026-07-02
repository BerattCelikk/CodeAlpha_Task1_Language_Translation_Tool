export function validateApiKey(key: string): boolean {
  return key.length >= 20 && /^[A-Za-z0-9_-]+$/.test(key);
}

export function sanitizeText(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim();
}

export function isValidText(text: string): boolean {
  return text.trim().length > 0 && text.length <= 10000;
}

export function detectUrls(text: string): boolean {
  return /https?:\/\/[^\s]+/.test(text);
}
