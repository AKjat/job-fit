import { analyze, extractJobSkills, findSkillsInLine, fitLevelFor, resumeBullets } from '../match';
import { SAMPLE_JOB, SAMPLE_RESUME } from '../sample';
import { IMPLIES, SKILLS } from '../skills';

const names = (line: string) =>
  findSkillsInLine(line)
    .map((s) => s.name)
    .sort();

describe('findSkillsInLine', () => {
  it('maps aliases to one canonical skill', () => {
    expect(names('Built apps with ReactJS and react.js')).toEqual(['React']);
    expect(names('Wrote nodejs services')).toEqual(['Node.js']);
  });

  it('prefers the longest match, so React Native does not also count as React', () => {
    expect(names('Shipped React Native apps')).toEqual(['React Native']);
    expect(names('React and React Native')).toEqual(['React', 'React Native']);
  });

  it('matches whole words only', () => {
    expect(names('JavaScript developer')).toEqual(['JavaScript']); // not "Java"
    expect(names('Restaurant ordering system')).toEqual([]); // not "REST"
    expect(names('We go fast and ship next week')).toEqual([]); // "go" / "next" are words
  });

  it('keeps symbols that belong to the name', () => {
    expect(names('C# and .NET backend')).toEqual(['C#']);
    expect(names('Next.js App Router')).toEqual(['Next.js']);
    expect(names('CI/CD with GitHub Actions')).toEqual(['CI/CD', 'GitHub Actions']);
  });
});

describe('extractJobSkills', () => {
  it('marks skills under a "Nice to have" heading as nice-to-have', () => {
    const job = extractJobSkills(`Requirements
- Strong TypeScript
Nice to have
- GraphQL
- TypeScript generics`);
    expect(job.get('TypeScript')?.importance).toBe('required');
    expect(job.get('GraphQL')?.importance).toBe('nice-to-have');
  });

  it('treats inline "is a plus" as nice-to-have', () => {
    expect(extractJobSkills('- Docker is a plus').get('Docker')?.importance).toBe('nice-to-have');
  });
});

describe('resumeBullets', () => {
  it('keeps achievement bullets and drops headings and skill lists', () => {
    const bullets = resumeBullets(`Experience
- Built a checkout flow with React and TypeScript.
Skills
React, TypeScript, Jest`);
    expect(bullets).toEqual(['Built a checkout flow with React and TypeScript.']);
  });
});

describe('fitLevelFor', () => {
  it.each([
    [85, 'strong'],
    [70, 'strong'],
    [55, 'moderate'],
    [10, 'weak'],
  ])('%i%% is %s', (score, level) => {
    expect(fitLevelFor(score)).toBe(level);
  });
});

describe('analyze (sample data)', () => {
  const result = analyze(SAMPLE_JOB, SAMPLE_RESUME);
  const matched = result.matched.map((m) => m.skill);
  const missing = result.missing.map((m) => m.skill);

  it('finds the skills both documents share, with evidence from the resume', () => {
    expect(matched).toEqual(
      expect.arrayContaining([
        'React',
        'TypeScript',
        'Jest',
        'React Testing Library',
        'Accessibility',
      ]),
    );
    const react = result.matched.find((m) => m.skill === 'React');
    expect(SAMPLE_RESUME).toContain(react!.evidence);
  });

  it('lists what the resume lacks, with importance from the job description', () => {
    expect(result.missing.find((m) => m.skill === 'Next.js')?.importance).toBe('required');
    expect(result.missing.find((m) => m.skill === 'GraphQL')?.importance).toBe('nice-to-have');
    expect(missing).not.toContain('React');
  });

  it('puts required skills before nice-to-have ones', () => {
    const order = result.missing.map((m) => m.importance);
    expect(order.indexOf('nice-to-have')).toBeGreaterThan(order.lastIndexOf('required'));
  });

  it('scores between 0 and 100 and ranks the most relevant bullets first', () => {
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
    const counts = result.strongestBullets.map((b) => b.skills.length);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('returns a zero score when the job lists no known skills', () => {
    expect(analyze('Friendly team, great snacks.', SAMPLE_RESUME).score).toBe(0);
  });
});

describe('skill implications', () => {
  it('only refers to skills that exist in the dictionary', () => {
    const known = new Set(SKILLS.map((s) => s.name));
    for (const [from, to] of Object.entries(IMPLIES)) {
      expect(known).toContain(from);
      to.forEach((t) => expect(known).toContain(t));
    }
  });

  it('counts a tool as evidence for the broader skill', () => {
    const r = analyze(
      '- Experience with CI pipelines and automated testing is required for this role.',
      '- Set up GitHub Actions to run Jest tests on every pull request in the main repo.',
    );
    expect(r.matched.map((m) => m.skill).sort()).toEqual(['Automated testing', 'CI/CD']);
    expect(r.score).toBe(100);
  });
});

describe('resumeBullets skills lists', () => {
  it('ignores comma-separated skills lines even when long', () => {
    expect(
      resumeBullets('React, TypeScript, JavaScript, Redux, Jest, React Testing Library, Storybook'),
    ).toEqual([]);
  });
});
