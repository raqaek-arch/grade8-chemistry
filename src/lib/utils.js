/* =====================================================================
   Shared helpers — pure functions (no React)
   ===================================================================== */

export const AR_LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

export const shuffle = (a) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const gcdArr = (arr) => arr.reduce((a, b) => gcd(a, b));

/** Deterministic 4-digit hash (same algorithm as the reference file). */
export const hash4 = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return ('0000' + Math.abs(h % 10000)).slice(-4);
};

export const today = () => {
  const d = new Date();
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

/**
 * Verification code: W1-M1-4/4-XXXX
 * @param {string} prefix e.g. "W1-M1"
 */
export const makeCode = (prefix, score, total, name, salt = '') =>
  `${prefix}-${score}/${total}-${hash4(`${name || ''}|${prefix}|${score}/${total}|${salt}`)}`;

/* ---------- Chemistry text helpers ---------- */
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };

/**
 * Converts ASCII chemistry to Unicode.
 *  toChem('Al2(SO4)3') → 'Al₂(SO₄)₃'   (digits after a letter or ')' become subscripts)
 *  toChem('Na^+')      → 'Na⁺'         ('^' starts a superscript charge)
 *  toChem('X^2-')      → 'X²⁻'
 *  toChem('2H2 + O2 -> 2H2O') → '2H₂ + O₂ → 2H₂O'  (leading coefficients stay normal)
 */
export function toChem(s) {
  if (typeof s !== 'string') return s;
  let out = s.replace(/->/g, '→');
  out = out.replace(/\^([0-9]*[+-])/g, (_, g) => g.split('').map((c) => SUP[c] ?? c).join(''));
  out = out.replace(/([A-Za-z)\]])(\d+)/g, (_, a, d) => a + d.split('').map((c) => SUB[c]).join(''));
  return out;
}

/* ---------- Clipboard with fallback ---------- */
export async function copyText(txt) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(txt);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Absolute, shareable link to a hash route (for Google Classroom). */
export function shareUrl(path) {
  const base = `${window.location.origin}${import.meta.env.BASE_URL}`;
  return `${base}#${path.startsWith('/') ? path : '/' + path}`;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const cx = (...c) => c.filter(Boolean).join(' ');

/** Arabic counting grammar for electrons: 1 → إلكتروناً واحداً, 2 → إلكترونين, 3–10 → 3 إلكترونات, 11+ → 11 إلكتروناً */
export function electronsAr(n) {
  if (n === 1) return 'إلكتروناً واحداً';
  if (n === 2) return 'إلكترونين';
  if (n >= 3 && n <= 10) return `${n} إلكترونات`;
  return `${n} إلكتروناً`;
}

/** Arabic counting grammar for shared electron pairs */
export function pairsAr(n) {
  if (n === 1) return 'زوجاً واحداً مشتركاً';
  if (n === 2) return 'زوجين مشتركين';
  return `${n} أزواج مشتركة`;
}
