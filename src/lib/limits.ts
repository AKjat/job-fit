export const LIMITS = {
  jobDescription: { min: 100, max: 12_000 },
  resume: { min: 100, max: 15_000 },
} as const;

export type AnalyzeInput = { jobDescription: string; resume: string };

export type ValidationResult = { ok: true; data: AnalyzeInput } | { ok: false; error: string };

function checkField(
  value: unknown,
  label: string,
  { min, max }: { min: number; max: number },
): string | null {
  if (typeof value !== 'string') return `${label} is required.`;
  const len = value.trim().length;
  if (len < min) return `${label} is too short (minimum ${min} characters).`;
  if (len > max) return `${label} is too long (maximum ${max.toLocaleString('en-US')} characters).`;
  return null;
}

/** Checks both pasted documents before analysis. */
export function validateInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Input must be an object.' };
  }
  const { jobDescription, resume } = body as Record<string, unknown>;
  const error =
    checkField(jobDescription, 'Job description', LIMITS.jobDescription) ??
    checkField(resume, 'Resume', LIMITS.resume);
  if (error) return { ok: false, error };
  return {
    ok: true,
    data: { jobDescription: (jobDescription as string).trim(), resume: (resume as string).trim() },
  };
}
