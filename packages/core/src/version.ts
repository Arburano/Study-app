/**
 * Порівняння версій `MAJOR.MINOR.PATCH` (префікс `v` і суфікси на кшталт `-beta` ігноруються).
 * Від'ємне — `a` старіша за `b`, 0 — однакові, додатне — `a` новіша.
 */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string): number[] => {
    const core = v.trim().replace(/^v/i, "").split(/[-+]/, 1)[0] ?? "";
    return core.split(".").map((n) => Number.parseInt(n, 10) || 0);
  };
  const pa = parts(a);
  const pb = parts(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}
