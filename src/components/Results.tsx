import type { Analysis, FitLevel } from '@/lib/match';
import styles from './Results.module.scss';

const fitLabel: Record<FitLevel, string> = {
  strong: 'Strong fit',
  moderate: 'Moderate fit',
  weak: 'Weak fit',
};

export function Results({ analysis }: { analysis: Analysis }) {
  const { score, fitLevel, matched, missing, strongestBullets, unrelatedBullets } = analysis;
  const requiredMissing = missing.filter((m) => m.importance === 'required').length;

  return (
    <div className={styles.results}>
      <section className={styles.card} aria-labelledby="summary-heading">
        <div className={styles.summaryHead}>
          <h2 id="summary-heading">Summary</h2>
          <span className={`${styles.badge} ${styles[fitLevel]}`}>{fitLabel[fitLevel]}</span>
        </div>
        <div className={styles.score}>
          <span className={styles.scoreValue}>{score}%</span>
          <span className={styles.scoreText}>
            of the skills this job asks for appear in your resume (required skills count double).
          </span>
        </div>
        <div
          className={styles.meter}
          role="meter"
          aria-label="Skill match"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={score}
        >
          <span style={{ width: `${score}%` }} />
        </div>
        <p className={styles.muted}>
          {matched.length} matched · {missing.length} missing
          {requiredMissing > 0 && ` (${requiredMissing} required)`}
        </p>
      </section>

      <div className={styles.columns}>
        <section className={styles.card} aria-labelledby="matched-heading">
          <h2 id="matched-heading">Matched skills ({matched.length})</h2>
          {matched.length === 0 ? (
            <p className={styles.empty}>None of the job’s skills were found in your resume.</p>
          ) : (
            <ul className={styles.list}>
              {matched.map((m) => (
                <li key={m.skill}>
                  <span className={`${styles.chip} ${styles.chipMatch}`}>{m.skill}</span>
                  {m.importance === 'nice-to-have' && (
                    <span className={styles.tag}>nice to have</span>
                  )}
                  <span className={styles.note}>“{m.evidence}”</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.card} aria-labelledby="missing-heading">
          <h2 id="missing-heading">Missing skills ({missing.length})</h2>
          {missing.length === 0 ? (
            <p className={styles.empty}>Your resume mentions every skill this job lists.</p>
          ) : (
            <>
              <ul className={styles.list}>
                {missing.map((m) => (
                  <li key={m.skill}>
                    <span className={`${styles.chip} ${styles.chipMissing}`}>{m.skill}</span>
                    <span className={styles.tag}>{m.importance}</span>
                    <span className={styles.note}>Job says: “{m.askedFor}”</span>
                  </li>
                ))}
              </ul>
              <p className={styles.hint}>
                If you really have used one of these, add it to the bullet where you used it. If
                not, leave it out — or learn it.
              </p>
            </>
          )}
        </section>
      </div>

      <section className={styles.card} aria-labelledby="bullets-heading">
        <h2 id="bullets-heading">Your strongest bullets for this job</h2>
        {strongestBullets.length === 0 ? (
          <p className={styles.empty}>
            No resume bullets mention this job’s skills. Start bullets with “-” so they are
            detected.
          </p>
        ) : (
          <ol className={styles.bullets}>
            {strongestBullets.map((b, i) => (
              <li key={i}>
                <p>{b.bullet}</p>
                <p className={styles.bulletSkills}>
                  Shows:{' '}
                  {b.skills.map((s) => (
                    <span key={s} className={styles.mini}>
                      {s}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        )}
        {unrelatedBullets.length > 0 && (
          <details className={styles.details}>
            <summary>
              {unrelatedBullets.length} bullet{unrelatedBullets.length === 1 ? '' : 's'} mention
              none of this job’s skills
            </summary>
            <p className={styles.hint}>
              Consider moving these lower, or naming the tools you used if they match the job.
            </p>
            <ul>
              {unrelatedBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}
