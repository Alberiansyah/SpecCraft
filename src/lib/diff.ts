/** Diff level baris sederhana via LCS dengan trim prefix/suffix agar hemat memori. Output: [{ line, type: add|del|same }] (perspektif b vs a). */
export function diffLines(a: string, b: string): { line: string; type: "add" | "del" | "same" }[] {
  const A = a.split("\n");
  const B = b.split("\n");
  let prefix = 0;
  const minLen = Math.min(A.length, B.length);
  while (prefix < minLen && A[prefix] === B[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < A.length - prefix &&
    suffix < B.length - prefix &&
    A[A.length - 1 - suffix] === B[B.length - 1 - suffix]
  ) {
    suffix++;
  }

  const midA = A.slice(prefix, A.length - suffix);
  const midB = B.slice(prefix, B.length - suffix);
  const n = midA.length;
  const m = midB.length;
  const out: { line: string; type: "add" | "del" | "same" }[] = [];
  for (let p = 0; p < prefix; p++) out.push({ line: A[p], type: "same" });

  // LCS table (batasi ukuran diff ekstrem agar memori aman)
  if (n * m > 25_000_000) {
    for (const line of midA) out.push({ line, type: "del" });
    for (const line of midB) out.push({ line, type: "add" });
  } else if (n > 0 || m > 0) {
    const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (midA[i] === midB[j]) {
        out.push({ line: midB[j], type: "same" });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        out.push({ line: midA[i], type: "del" });
        i++;
      } else {
        out.push({ line: midB[j], type: "add" });
        j++;
      }
    }
    while (i < n) out.push({ line: midA[i++], type: "del" });
    while (j < m) out.push({ line: midB[j++], type: "add" });
  }

  for (let s = A.length - suffix; s < A.length; s++) out.push({ line: A[s], type: "same" });
  return out;
}
