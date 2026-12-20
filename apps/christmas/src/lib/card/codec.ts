import { parseCard } from './schema';
import type { Card } from './schema';

// Format v1 (part of every shared link, so never change it, add a v2):
//   {"v":1,"t":to,"m":msg,"h":hat} as UTF-8 JSON, base64url without padding.
const VERSION = 1;
// 40 + 120 characters of 4-byte UTF-8 plus the JSON stays under ~900.
export const MAX_CODE_LENGTH = 1024;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

interface WireCard {
  v: number;
  t: unknown;
  m: unknown;
  h: unknown;
}

const toBase64Url = (bytes: Uint8Array): string =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const fromBase64Url = (code: string): Uint8Array => {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

export const encodeCard = ({ to, msg, hat }: Card): string => {
  const wire: WireCard = { v: VERSION, t: to, m: msg, h: hat };
  return toBase64Url(new TextEncoder().encode(JSON.stringify(wire)));
};

const isWireCard = (value: unknown): value is WireCard =>
  typeof value === 'object' &&
  value !== null &&
  'v' in value &&
  value.v === VERSION;

// Throws on bad base64, bad UTF-8 or bad JSON; decodeCard turns that into null.
const readWire = (code: string): unknown => {
  const bytes = fromBase64Url(code);
  const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return JSON.parse(json);
};

// Anything that is not a well-formed v1 code gives null; a link must never crash the page.
export const decodeCard = (code: string): Card | null => {
  if (code.length === 0 || code.length > MAX_CODE_LENGTH) return null;
  if (!BASE64URL.test(code)) return null;

  try {
    const wire = readWire(code);
    if (!isWireCard(wire)) return null;
    return parseCard({ to: wire.t, msg: wire.m, hat: wire.h });
  } catch (error) {
    if (error instanceof Error) return null;
    throw error;
  }
};
