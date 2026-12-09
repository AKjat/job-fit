'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LIMITS, validateInput, type AnalyzeInput } from '@/lib/limits';
import { analyze, type Analysis } from '@/lib/match';
import { SAMPLE_JOB, SAMPLE_RESUME } from '@/lib/sample';
import { AiMatch } from './AiMatch';
import { Results } from './Results';
import styles from './JobFitApp.module.scss';

type Status =
  | { kind: 'idle' }
  | { kind: 'error'; message: string }
  | { kind: 'success'; analysis: Analysis; input: AnalyzeInput };

export function JobFitApp() {
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [runId, setRunId] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status.kind !== 'idle') resultRef.current?.focus();
  }, [status, runId]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = validateInput({ jobDescription, resume });
    if (!input.ok) {
      setStatus({ kind: 'error', message: input.error });
      return;
    }
    setStatus({
      kind: 'success',
      analysis: analyze(input.data.jobDescription, input.data.resume),
      input: input.data,
    });
    setRunId((n) => n + 1);
  }

  function loadSample() {
    setJobDescription(SAMPLE_JOB);
    setResume(SAMPLE_RESUME);
    setStatus({ kind: 'idle' });
  }

  return (
    <>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <div className={styles.fields}>
          <Field
            id="job"
            label="Job description"
            value={jobDescription}
            onChange={setJobDescription}
            max={LIMITS.jobDescription.max}
            placeholder="Paste the full job posting…"
          />
          <Field
            id="resume"
            label="Your resume (plain text)"
            value={resume}
            onChange={setResume}
            max={LIMITS.resume.max}
            placeholder="Paste your resume text…"
          />
        </div>
        <div className={styles.actions}>
          <button type="submit" className={styles.primary}>
            Analyse fit
          </button>
          <button type="button" className={styles.secondary} onClick={loadSample}>
            Try sample data
          </button>
        </div>
      </form>

      <div
        ref={resultRef}
        tabIndex={-1}
        className={styles.output}
        aria-live="polite"
        aria-label="Analysis result"
      >
        {status.kind === 'error' && (
          <div className={styles.error} role="alert">
            <strong>Couldn’t analyse.</strong> {status.message}
          </div>
        )}
        {status.kind === 'success' && (
          <>
            <Results analysis={status.analysis} />
            {/* key resets the AI section whenever a new analysis runs */}
            <AiMatch key={runId} input={status.input} />
          </>
        )}
      </div>
    </>
  );
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  placeholder: string;
};

function Field({ id, label, value, onChange, max, placeholder }: FieldProps) {
  const over = value.length > max;
  const countId = `${id}-count`;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={14}
        aria-describedby={countId}
        aria-invalid={over || undefined}
      />
      <span id={countId} className={over ? styles.countOver : styles.count}>
        {value.length.toLocaleString('en-US')} / {max.toLocaleString('en-US')} characters
      </span>
    </div>
  );
}
