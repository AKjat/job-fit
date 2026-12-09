export type SkillCategory =
  | 'Languages'
  | 'Frameworks & libraries'
  | 'Styling'
  | 'State & data'
  | 'Testing'
  | 'Tooling & delivery'
  | 'Cloud & backend'
  | 'Practices'
  | 'AI';

export type Skill = {
  name: string;
  aliases: string[];
  category: SkillCategory;
  /** Set when the name is also an everyday word, so only the aliases are matched. */
  ambiguousName?: boolean;
};

/**
 * Hand-curated dictionary. Each alias is matched case-insensitively as a whole word.
 * The canonical name is always matched too, so only list extra spellings in `aliases`.
 * Ambiguous everyday words (e.g. "Go", "Rust", "Swift") are only matched by unambiguous aliases.
 */
export const SKILLS: Skill[] = [
  // Languages
  { name: 'JavaScript', aliases: ['js', 'es6', 'es2015', 'ecmascript'], category: 'Languages' },
  { name: 'TypeScript', aliases: ['ts'], category: 'Languages' },
  { name: 'HTML', aliases: ['html5'], category: 'Languages' },
  { name: 'CSS', aliases: ['css3'], category: 'Styling' },
  { name: 'Python', aliases: [], category: 'Languages' },
  { name: 'Java', aliases: [], category: 'Languages' },
  { name: 'Kotlin', aliases: [], category: 'Languages' },
  { name: 'Swift', aliases: ['swiftui', 'swift ui'], category: 'Languages', ambiguousName: true },
  { name: 'Go', aliases: ['golang'], category: 'Languages', ambiguousName: true },
  { name: 'Rust', aliases: [], category: 'Languages' },
  { name: 'C#', aliases: ['.net', 'dotnet'], category: 'Languages' },
  { name: 'PHP', aliases: [], category: 'Languages' },
  { name: 'Ruby', aliases: ['rails', 'ruby on rails'], category: 'Languages' },
  { name: 'SQL', aliases: [], category: 'State & data' },
  { name: 'Dart', aliases: [], category: 'Languages' },

  // Frameworks & libraries
  {
    name: 'React',
    aliases: ['react.js', 'reactjs', 'react js'],
    category: 'Frameworks & libraries',
  },
  { name: 'React Native', aliases: ['react-native', 'rn'], category: 'Frameworks & libraries' },
  { name: 'Next.js', aliases: ['nextjs', 'next js'], category: 'Frameworks & libraries' },
  { name: 'Remix', aliases: [], category: 'Frameworks & libraries' },
  { name: 'Gatsby', aliases: [], category: 'Frameworks & libraries' },
  { name: 'Vue', aliases: ['vue.js', 'vuejs', 'nuxt'], category: 'Frameworks & libraries' },
  { name: 'Angular', aliases: ['angularjs'], category: 'Frameworks & libraries' },
  { name: 'Svelte', aliases: ['sveltekit'], category: 'Frameworks & libraries' },
  { name: 'Node.js', aliases: ['node', 'nodejs', 'node js'], category: 'Cloud & backend' },
  { name: 'Express', aliases: ['express.js', 'expressjs'], category: 'Cloud & backend' },
  { name: 'NestJS', aliases: ['nest.js'], category: 'Cloud & backend' },
  { name: 'Expo', aliases: [], category: 'Frameworks & libraries' },
  { name: 'Flutter', aliases: [], category: 'Frameworks & libraries' },
  { name: 'Electron', aliases: [], category: 'Frameworks & libraries' },
  { name: 'D3', aliases: ['d3.js', 'd3js'], category: 'Frameworks & libraries' },
  {
    name: 'Data visualisation',
    aliases: ['data visualization', 'charts', 'charting', 'dataviz'],
    category: 'Frameworks & libraries',
  },
  { name: 'Three.js', aliases: ['threejs', 'webgl'], category: 'Frameworks & libraries' },
  { name: 'jQuery', aliases: [], category: 'Frameworks & libraries' },
  { name: 'Storybook', aliases: [], category: 'Tooling & delivery' },
  {
    name: 'Component library',
    aliases: ['design system', 'component libraries', 'ui library', 'shared components'],
    category: 'Practices',
  },

  // Styling
  { name: 'SCSS', aliases: ['sass'], category: 'Styling' },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], category: 'Styling' },
  {
    name: 'CSS-in-JS',
    aliases: ['styled-components', 'styled components', 'emotion'],
    category: 'Styling',
  },
  { name: 'CSS Modules', aliases: [], category: 'Styling' },
  {
    name: 'Responsive design',
    aliases: ['mobile-first', 'mobile first', 'responsive layouts', 'responsive ui'],
    category: 'Styling',
  },
  { name: 'Figma', aliases: [], category: 'Practices' },

  // State & data
  { name: 'Redux', aliases: ['redux toolkit', 'rtk'], category: 'State & data' },
  { name: 'Zustand', aliases: [], category: 'State & data' },
  { name: 'MobX', aliases: [], category: 'State & data' },
  { name: 'React Query', aliases: ['tanstack query', 'react-query'], category: 'State & data' },
  { name: 'GraphQL', aliases: ['apollo', 'relay'], category: 'State & data' },
  { name: 'REST APIs', aliases: ['restful', 'rest api', 'rest apis'], category: 'State & data' },
  { name: 'WebSockets', aliases: ['websocket', 'socket.io'], category: 'State & data' },
  { name: 'PostgreSQL', aliases: ['postgres'], category: 'State & data' },
  { name: 'MySQL', aliases: [], category: 'State & data' },
  { name: 'MongoDB', aliases: ['mongo'], category: 'State & data' },
  { name: 'Redis', aliases: [], category: 'State & data' },
  { name: 'Firebase', aliases: ['firestore'], category: 'Cloud & backend' },

  // Testing
  { name: 'Jest', aliases: [], category: 'Testing' },
  { name: 'React Testing Library', aliases: ['testing library', 'rtl'], category: 'Testing' },
  { name: 'Vitest', aliases: [], category: 'Testing' },
  { name: 'Cypress', aliases: [], category: 'Testing' },
  { name: 'Playwright', aliases: [], category: 'Testing' },
  { name: 'Detox', aliases: [], category: 'Testing' },
  { name: 'Unit testing', aliases: ['unit tests', 'unit test'], category: 'Testing' },
  {
    name: 'Integration testing',
    aliases: ['integration tests', 'integration test'],
    category: 'Testing',
  },
  {
    name: 'End-to-end testing',
    aliases: ['e2e', 'end-to-end tests', 'end to end testing'],
    category: 'Testing',
  },
  {
    name: 'Automated testing',
    aliases: ['test automation', 'automated tests'],
    category: 'Testing',
  },

  // Tooling & delivery
  { name: 'Git', aliases: [], category: 'Tooling & delivery' },
  { name: 'GitHub Actions', aliases: [], category: 'Tooling & delivery' },
  {
    name: 'CI/CD',
    aliases: [
      'ci',
      'ci pipelines',
      'continuous integration',
      'continuous delivery',
      'continuous deployment',
    ],
    category: 'Tooling & delivery',
  },
  { name: 'Webpack', aliases: [], category: 'Tooling & delivery' },
  { name: 'Vite', aliases: [], category: 'Tooling & delivery' },
  { name: 'ESLint', aliases: ['linting'], category: 'Tooling & delivery' },
  { name: 'Monorepo', aliases: ['nx', 'turborepo', 'monorepos'], category: 'Tooling & delivery' },
  { name: 'Docker', aliases: ['containers'], category: 'Tooling & delivery' },
  { name: 'Kubernetes', aliases: ['k8s'], category: 'Tooling & delivery' },

  // Cloud & backend
  { name: 'AWS', aliases: ['amazon web services', 'lambda', 's3'], category: 'Cloud & backend' },
  { name: 'Google Cloud', aliases: ['gcp'], category: 'Cloud & backend' },
  { name: 'Azure', aliases: [], category: 'Cloud & backend' },
  { name: 'Vercel', aliases: [], category: 'Cloud & backend' },
  {
    name: 'Server-side rendering',
    aliases: ['ssr', 'server side rendering', 'server-rendered'],
    category: 'Frameworks & libraries',
  },
  { name: 'Microservices', aliases: [], category: 'Cloud & backend' },

  // Practices
  {
    name: 'Accessibility',
    aliases: ['a11y', 'wcag', 'aria', 'screen reader', 'screen readers'],
    category: 'Practices',
  },
  {
    name: 'Web performance',
    aliases: [
      'performance',
      'core web vitals',
      'lighthouse',
      'bundle size',
      'code-splitting',
      'code splitting',
      'lazy-loading',
      'lazy loading',
    ],
    category: 'Practices',
  },
  { name: 'SEO', aliases: [], category: 'Practices' },
  { name: 'Security', aliases: ['owasp', 'xss', 'csrf'], category: 'Practices' },
  {
    name: 'Internationalisation',
    aliases: ['i18n', 'internationalization', 'localization', 'localisation'],
    category: 'Practices',
  },
  { name: 'Agile', aliases: ['scrum', 'kanban'], category: 'Practices' },
  {
    name: 'Code review',
    aliases: ['code reviews', 'review code', 'reviewed pull requests', 'pull request reviews'],
    category: 'Practices',
  },
  {
    name: 'Mentoring',
    aliases: ['mentor', 'mentored', 'mentorship', 'coaching'],
    category: 'Practices',
  },
  {
    name: 'Technical leadership',
    aliases: ['tech lead', 'lead developer', 'team lead', 'led a team', 'led the team'],
    category: 'Practices',
  },
  {
    name: 'Mobile apps',
    aliases: ['ios', 'android', 'mobile app', 'mobile applications'],
    category: 'Frameworks & libraries',
  },
  {
    name: 'PWA',
    aliases: ['progressive web app', 'service worker', 'service workers'],
    category: 'Frameworks & libraries',
  },

  // AI
  {
    name: 'AI tools',
    aliases: [
      'ai tools',
      'ai-assisted',
      'copilot',
      'github copilot',
      'cursor',
      'claude code',
      'chatgpt',
    ],
    category: 'AI',
  },
  {
    name: 'LLM APIs',
    aliases: [
      'llm',
      'llms',
      'llm apis',
      'openai api',
      'claude api',
      'large language models',
      'genai',
      'generative ai',
    ],
    category: 'AI',
  },
  {
    name: 'Machine learning',
    aliases: ['ml', 'tensorflow', 'pytorch', 'transformers.js'],
    category: 'AI',
  },
];

/**
 * A resume that shows the key skill also shows the listed broader skills.
 * Keeps the matcher fair: "Set up GitHub Actions" is CI/CD experience.
 */
export const IMPLIES: Record<string, string[]> = {
  'GitHub Actions': ['CI/CD'],
  'Next.js': ['React', 'Server-side rendering'],
  Gatsby: ['React'],
  Remix: ['React', 'Server-side rendering'],
  'React Native': ['Mobile apps'],
  Expo: ['React Native', 'Mobile apps'],
  Flutter: ['Mobile apps'],
  Jest: ['Automated testing'],
  'React Testing Library': ['Automated testing'],
  Vitest: ['Automated testing'],
  Cypress: ['Automated testing', 'End-to-end testing'],
  Playwright: ['Automated testing', 'End-to-end testing'],
  Detox: ['Automated testing', 'End-to-end testing'],
  'Unit testing': ['Automated testing'],
  'Integration testing': ['Automated testing'],
  'End-to-end testing': ['Automated testing'],
  D3: ['Data visualisation'],
  'Tailwind CSS': ['CSS'],
  SCSS: ['CSS'],
  'CSS Modules': ['CSS'],
  'CSS-in-JS': ['CSS'],
  TypeScript: ['JavaScript'],
  Storybook: ['Component library'],
  'React Query': ['REST APIs'],
};
