export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function nowStamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function todayYmd() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDaysYmd(n: number, from = todayYmd()) {
  const d = new Date(from.replace(/-/g, "/") + " 00:00");
  d.setDate(d.getDate() + n);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function toRoute(href: string) {
  if (!href) return "/learn";
  if (href.startsWith("#")) return href.slice(1) || "/";
  return href;
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}`;
}

export function uniq<T>(arr: T[]) {
  return arr.filter((v, i) => arr.indexOf(v) === i);
}

export function uniqVals<T>(arr: T[], key: keyof T) {
  return uniq(arr.map((row) => String(row[key] ?? "")).filter(Boolean));
}

export function hitAll(v: string | undefined) {
  return !v || v === "全部";
}

export function hitKw(kw: string | undefined, parts: Array<string | undefined>) {
  const q = (kw || "").trim();
  if (!q) return true;
  return parts.some((p) => String(p || "").indexOf(q) >= 0);
}
