import { LIMITS, validateInput } from '../limits';

const ok = 'x'.repeat(200);

describe('validateInput', () => {
  it('accepts valid input and trims it', () => {
    expect(validateInput({ jobDescription: `  ${ok}  `, resume: ok })).toEqual({
      ok: true,
      data: { jobDescription: ok, resume: ok },
    });
  });

  it.each([
    [null, 'Input must be an object.'],
    [{ resume: ok }, 'Job description is required.'],
    [{ jobDescription: ok, resume: 42 }, 'Resume is required.'],
    [{ jobDescription: 'short', resume: ok }, /Job description is too short/],
    [{ jobDescription: ok, resume: 'x'.repeat(LIMITS.resume.max + 1) }, /Resume is too long/],
  ])('rejects %p', (body, message) => {
    const result = validateInput(body);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(message);
  });
});
