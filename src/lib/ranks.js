/* Ranks (from the reference file, extended for 3 worlds) */
export const RANKS = [
  [0, 'متدرب'],
  [200, 'مساعد مختبر'],
  [450, 'كيميائي مبتدئ'],
  [750, 'كيميائي ماهر'],
  [1050, 'كيميائي معتمد'],
  [1450, 'مهندس تفاعلات'],
  [1900, 'خبير الكيمياء'],
  [2500, 'عالم المختبر'],
];

export function rankOf(xp) {
  let idx = 0;
  RANKS.forEach((r, i) => {
    if (xp >= r[0]) idx = i;
  });
  const [from, name] = RANKS[idx];
  const next = RANKS[idx + 1] || null;
  const pct = next ? Math.round(((xp - from) / (next[0] - from)) * 100) : 100;
  return { name, from, next, pct, toNext: next ? next[0] - xp : 0 };
}
