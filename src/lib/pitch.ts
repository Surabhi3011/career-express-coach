const ALLOWED = /^[\p{L}\p{N} &'.-]{1,40}$/u;

/** Reads `?for=Their+Practice`. Anything outside the allowed characters or length gives null. */
export function parsePitchName(search: string): string | null {
  const name = (new URLSearchParams(search).get('for') ?? '').replaceAll('\u2019', "'").trim();
  return ALLOWED.test(name) && /[\p{L}\p{N}]/u.test(name) ? name : null;
}

export const pitchQuery = (name: string | null): string =>
  name ? `?for=${encodeURIComponent(name).replaceAll('%20', '+')}` : '';
