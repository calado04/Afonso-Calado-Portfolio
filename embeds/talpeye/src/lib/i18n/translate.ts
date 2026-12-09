// English only. Same noWidow rule as the site: in running text (60+ characters) the last
// two words are joined by a non-breaking space; "|" strings are hand-broken headlines.
const noWidow = (s: string) => (s.length < 60 || s.includes("|") ? s : s.replace(/ (\S{1,16})$/, " $1"));
const PROTOTYPE = "https://talpeye-prototype.vercel.app";
export type T = ((en: string) => string) & { locale: "en"; href: (p: string) => string };
export function makeT(): T {
  const t = ((en: string) => noWidow(en)) as T;
  t.locale = "en";
  t.href = (p: string) => PROTOTYPE + p;
  return t;
}
