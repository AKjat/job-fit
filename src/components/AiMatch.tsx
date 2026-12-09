'use client';

import { useEffect, useRef, useState } from 'react';
import { embed, type Progress } from '@/lib/embedder';
import type { AnalyzeInput } from '@/lib/limits';
import { resumeBullets } from '@/lib/match';
import {
  rankCoverage,
  requirementLines,
  type Coverage,
  type RequirementMatch,
} from '@/lib/semantic';
import styles from './AiMatch.module.scss';

type State =
  | { kind: 'idle' }
  | { kind: 'loading'; progress: Progress | null }
  | { kind: 'error'; message: string }
  | { kind: 'done'; matches: RequirementMatch[] };

const coverageLabel: Record<Coverage, string> = {
  covered: 'Covered',
  partial: 'Partly covered',
  gap: 'Not covered',
};

const MB = 1024 * 1024;

export function AiMatch({ input }: { input: AnalyzeInput }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const requirements = requirementLines(input.jobDescription);
  const bullets = resumeBullets(input.resume);
  const canRun = requirements.length > 0 && bullets.length > 0;

  async function run() {
    setState({ kind: 'loading', progress: null });
    try {
      const vectors = await embed([...requirements, ...bullets], (progress) => {
        if (mounted.current) setState({ kind: 'loading', progress });
      });
      const matches = rankCoverage(
        requirements,
        vectors.slice(0, requirements.length),
        bullets,
        vectors.slice(requirements.length),
      );
      if (mounted.current) setState({ kind: 'done', matches });
    } catch (err) {
      if (mounted.current) {
        setState({
          kind: 'error',
          message: err instanceof Error ? err.message : 'The in-browser model failed.',
        });
      }
    }
  }

  return (
    <section
      className={styles.card}
      aria-labelledby="ai-heading"
      aria-busy={state.kind === 'loading'}
    >
      <h2 id="ai-heading">AI meaning match</h2>
      <p className={styles.intro}>
        Keyword matching misses things said in other words. This step runs a small open-source AI
        model (all-MiniLM-L6-v2) <strong>on your device</strong> to find, for each line of the job
        description, the resume bullet that means the closest thing. Nothing is sent to a server.
      </p>

      {!canRun && (
        <p className={styles.muted}>
          Needs bullet lines (starting with “-”) in both the job description and the resume.
        </p>
      )}

      {canRun && (state.kind === 'idle' || state.kind === 'error') && (
        <button type="button" className={styles.button} onClick={run}>
          {state.kind === 'error' ? 'Try again' : 'Run AI match'}
          <span className={styles.buttonNote}>one-time ~23 MB download</span>
        </button>
      )}

      {state.kind === 'loading' && <LoadingStatus progress={state.progress} />}

      {state.kind === 'error' && (
        <p className={styles.error} role="alert">
          {state.message}
        </p>
      )}

      {state.kind === 'done' && (
        <ul className={styles.matches}>
          {state.matches.map((m, i) => (
            <li key={i} className={styles[m.coverage]}>
              <div className={styles.matchHead}>
                <span className={styles.coverage}>{coverageLabel[m.coverage]}</span>
                <span className={styles.similarity}>{Math.round(m.similarity * 100)}% similar</span>
              </div>
              <p className={styles.requirement}>{m.requirement}</p>
              {m.bestBullet && m.coverage !== 'gap' && (
                <p className={styles.bullet}>
                  <span className="visually-hidden">Closest resume bullet: </span>↳ {m.bestBullet}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function LoadingStatus({ progress }: { progress: Progress | null }) {
  const pct =
    progress && progress.total > 0 ? Math.round((progress.loaded / progress.total) * 100) : null;
  return (
    <div className={styles.loading} role="status">
      <span>
        {pct === null || pct >= 100
          ? 'Running the model on your device…'
          : `Downloading model: ${(progress!.loaded / MB).toFixed(1)} of ${(progress!.total / MB).toFixed(1)} MB`}
      </span>
      <progress max={100} value={pct ?? undefined} aria-label="Model progress" />
    </div>
  );
}
