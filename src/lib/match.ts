import { IMPLIES, SKILLS, type Skill, type SkillCategory } from './skills';

const SKILL_BY_NAME = new Map(SKILLS.map((s) => [s.name, s]));

export type Importance = 'required' | 'nice-to-have';
export type FitLevel = 'strong' | 'moderate' | 'weak';

export type MatchedSkill = {
  skill: string;
  category: SkillCategory;
  importance: Importance;
  /** The resume line where the skill was found. */
  evidence: string;
};

export type MissingSkill = {
  skill: string;
  category: SkillCategory;
  importance: Importance;
  /** The job-description line that asks for it. */
  askedFor: string;
};

export type BulletInsight = {
  bullet: string;
  /** Job skills this resume bullet already shows. */
  skills: string[];
};

export type Analysis = {
  score: number;
  fitLevel: FitLevel;
  matched: MatchedSkill[];
  missing: MissingSkill[];
  /** Resume bullets ordered by how many job skills they show (most first). */
  strongestBullets: BulletInsight[];
  /** Resume bullets that show none of the job's skills. */
  unrelatedBullets: string[];
};

type Occurrence = { skill: Skill; line: string; lineIndex: number };

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every alias, longest first, so "React Native" wins over "React" on the same text. */
const MATCHERS = SKILLS.flatMap((skill) => {
  const terms = new Set(skill.aliases.map((a) => a.toLowerCase()));
  if (!skill.ambiguousName) terms.add(skill.name.toLowerCase());
  return [...terms].map((term) => ({
    skill,
    length: term.length,
    // Whole-word match; "+", "#" and "." count as word characters so "C#" or "Node.js" stay intact.
    re: new RegExp(`(?<![a-z0-9+#])${escapeRegExp(term)}(?![a-z0-9+#]|\\.[a-z0-9])`, 'gi'),
  }));
}).sort((a, b) => b.length - a.length);

/** Find skills in one line, ignoring shorter matches that overlap a longer one. */
export function findSkillsInLine(line: string): Skill[] {
  const taken: Array<[number, number]> = [];
  const found = new Map<string, Skill>();
  for (const { skill, re } of MATCHERS) {
    re.lastIndex = 0;
    for (let m = re.exec(line); m; m = re.exec(line)) {
      const start = m.index;
      const end = start + m[0].length;
      if (taken.some(([s, e]) => start < e && end > s)) continue;
      taken.push([start, end]);
      found.set(skill.name, skill);
    }
  }
  return [...found.values()];
}

export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

const BULLET_MARKER = /^[-*•·–]\s*/;

export function cleanLine(line: string): string {
  return line.replace(BULLET_MARKER, '').trim();
}

const OPTIONAL_HEADING =
  /\b(nice[\s-]to[\s-]have|bonus|preferred|good[\s-]to[\s-]have|desirable|a plus|plus points?)\b/i;
const REQUIRED_HEADING =
  /\b(requirements?|required|must[\s-]have|qualifications|what you(?:'ll| will)? (?:need|bring|have)|you have|about you|responsibilit|what you(?:'ll| will) do)\b/i;
const OPTIONAL_INLINE = /\b(nice to have|is a plus|are a plus|a bonus|preferred|optional)\b/i;

function isHeading(line: string): boolean {
  return !BULLET_MARKER.test(line) && line.length < 60 && !/[.!?]$/.test(line);
}

/** Skills a job description asks for, with whether each is required or nice to have. */
export function extractJobSkills(
  jobDescription: string,
): Map<string, Occurrence & { importance: Importance }> {
  const out = new Map<string, Occurrence & { importance: Importance }>();
  let section: Importance = 'required';
  splitLines(jobDescription).forEach((line, lineIndex) => {
    if (isHeading(line)) {
      if (OPTIONAL_HEADING.test(line)) section = 'nice-to-have';
      else if (REQUIRED_HEADING.test(line)) section = 'required';
    }
    const importance: Importance = OPTIONAL_INLINE.test(line) ? 'nice-to-have' : section;
    for (const skill of findSkillsInLine(line)) {
      const prev = out.get(skill.name);
      // A skill counts as required if any mention of it is in a required context.
      if (!prev || (prev.importance === 'nice-to-have' && importance === 'required')) {
        out.set(skill.name, { skill, line: cleanLine(line), lineIndex, importance });
      }
    }
  });
  return out;
}

/** Skills a resume shows, keyed by canonical name, with the first line that shows each. */
export function extractResumeSkills(resume: string): Map<string, Occurrence> {
  const out = new Map<string, Occurrence>();
  splitLines(resume).forEach((line, lineIndex) => {
    for (const skill of findSkillsInLine(line)) {
      // Using a tool also shows the broader skill (e.g. GitHub Actions → CI/CD).
      for (const s of [skill, ...(IMPLIES[skill.name] ?? []).map((n) => SKILL_BY_NAME.get(n)!)]) {
        if (!out.has(s.name)) out.set(s.name, { skill: s, line: cleanLine(line), lineIndex });
      }
    }
  });
  return out;
}

/** Resume lines that read like achievement bullets (not headings or skill lists). */
export function resumeBullets(resume: string): string[] {
  return splitLines(resume)
    .filter((l) => BULLET_MARKER.test(l) || (l.length > 60 && /\s/.test(l)))
    .map(cleanLine)
    .filter((l) => l.length >= 20 && !/^skills\b/i.test(l) && !isList(l));
}

/** "React, TypeScript, Jest, Git" is a skills list, not an achievement. */
function isList(line: string): boolean {
  const parts = line.split(/[,|;]/);
  return parts.length >= 4 && parts.every((p) => p.trim().split(/\s+/).length <= 3);
}

const WEIGHT: Record<Importance, number> = { required: 1, 'nice-to-have': 0.5 };

export function fitLevelFor(score: number): FitLevel {
  if (score >= 70) return 'strong';
  if (score >= 40) return 'moderate';
  return 'weak';
}

const byImportanceThenName = (a: { importance: Importance; skill: string }, b: typeof a) =>
  a.importance === b.importance
    ? a.skill.localeCompare(b.skill)
    : a.importance === 'required'
      ? -1
      : 1;

/** Deterministic, offline comparison of a job description and a resume. */
export function analyze(jobDescription: string, resume: string): Analysis {
  const job = extractJobSkills(jobDescription);
  const have = extractResumeSkills(resume);

  const matched: MatchedSkill[] = [];
  const missing: MissingSkill[] = [];
  let total = 0;
  let earned = 0;

  for (const [name, j] of job) {
    const w = WEIGHT[j.importance];
    total += w;
    const r = have.get(name);
    if (r) {
      earned += w;
      matched.push({
        skill: name,
        category: j.skill.category,
        importance: j.importance,
        evidence: r.line,
      });
    } else {
      missing.push({
        skill: name,
        category: j.skill.category,
        importance: j.importance,
        askedFor: j.line,
      });
    }
  }

  const jobSkillNames = new Set(job.keys());
  const insights = resumeBullets(resume).map((bullet) => ({
    bullet,
    skills: findSkillsInLine(bullet)
      .map((s) => s.name)
      .filter((n) => jobSkillNames.has(n)),
  }));

  const score = total === 0 ? 0 : Math.round((earned / total) * 100);

  return {
    score,
    fitLevel: fitLevelFor(score),
    matched: matched.sort(byImportanceThenName),
    missing: missing.sort(byImportanceThenName),
    strongestBullets: insights
      .filter((i) => i.skills.length > 0)
      .sort((a, b) => b.skills.length - a.skills.length)
      .slice(0, 5),
    unrelatedBullets: insights.filter((i) => i.skills.length === 0).map((i) => i.bullet),
  };
}
