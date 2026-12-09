import { cleanLine, splitLines } from './match';

export type Coverage = 'covered' | 'partial' | 'gap';

export type RequirementMatch = {
  requirement: string;
  bestBullet: string | null;
  similarity: number;
  coverage: Coverage;
};

/** Thresholds tuned for all-MiniLM-L6-v2 cosine similarity on short sentences. */
export const THRESHOLDS = { covered: 0.5, partial: 0.35 } as const;

export function coverageFor(similarity: number): Coverage {
  if (similarity >= THRESHOLDS.covered) return 'covered';
  if (similarity >= THRESHOLDS.partial) return 'partial';
  return 'gap';
}

/** Cosine similarity. Vectors from the worker are already normalised, but don't rely on it. */
export function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}

/** Job-description bullet lines worth comparing (skips headings and short fragments). */
export function requirementLines(jobDescription: string): string[] {
  return splitLines(jobDescription)
    .filter((l) => /^[-*•·–]\s*/.test(l))
    .map(cleanLine)
    .filter((l) => l.length >= 15)
    .slice(0, 30);
}

/** For each requirement, the resume bullet that means the most similar thing. */
export function rankCoverage(
  requirements: string[],
  requirementVectors: number[][],
  bullets: string[],
  bulletVectors: number[][],
): RequirementMatch[] {
  return requirements.map((requirement, i) => {
    let best = -1;
    let bestIndex = -1;
    bulletVectors.forEach((v, j) => {
      const s = cosine(requirementVectors[i]!, v);
      if (s > best) {
        best = s;
        bestIndex = j;
      }
    });
    const similarity = bestIndex === -1 ? 0 : Math.max(0, best);
    return {
      requirement,
      bestBullet: bestIndex === -1 ? null : bullets[bestIndex]!,
      similarity,
      coverage: coverageFor(similarity),
    };
  });
}
