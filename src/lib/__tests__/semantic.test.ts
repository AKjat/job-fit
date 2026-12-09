import { cosine, coverageFor, rankCoverage, requirementLines, THRESHOLDS } from '../semantic';

describe('cosine', () => {
  it('is 1 for the same direction, 0 for orthogonal, and safe for zero vectors', () => {
    expect(cosine([1, 2], [2, 4])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBe(0);
    expect(cosine([0, 0], [1, 1])).toBe(0);
  });
});

describe('coverageFor', () => {
  it('maps similarity to a label', () => {
    expect(coverageFor(THRESHOLDS.covered)).toBe('covered');
    expect(coverageFor(THRESHOLDS.partial)).toBe('partial');
    expect(coverageFor(0.1)).toBe('gap');
  });
});

describe('requirementLines', () => {
  it('keeps bullet lines of useful length and strips markers', () => {
    expect(
      requirementLines(`About us
- Build features in React and TypeScript.
- Tests
• Mentor other engineers on the team.`),
    ).toEqual(['Build features in React and TypeScript.', 'Mentor other engineers on the team.']);
  });
});

describe('rankCoverage', () => {
  it('picks the closest bullet for each requirement', () => {
    const result = rankCoverage(
      ['needs A', 'needs B'],
      [
        [1, 0, 0],
        [0, 0, 1],
      ],
      ['did A', 'did something else'],
      [
        [0.9, 0.1, 0],
        [0, 1, 0],
      ],
    );
    expect(result[0]).toMatchObject({ bestBullet: 'did A', coverage: 'covered' });
    expect(result[1]).toMatchObject({ similarity: 0, coverage: 'gap' });
  });

  it('handles a resume with no bullets', () => {
    expect(rankCoverage(['needs A'], [[1]], [], [])).toEqual([
      { requirement: 'needs A', bestBullet: null, similarity: 0, coverage: 'gap' },
    ]);
  });
});
