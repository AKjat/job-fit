import { JobFitApp } from '@/components/JobFitApp';
import styles from './page.module.scss';

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1>Job-fit helper</h1>
        <p>
          Paste a job description and your resume to see which skills you already show, which are
          missing, and which of your bullets fit the role best. Optionally, an AI model running in
          your browser finds matches that are said in different words.
        </p>
      </header>
      <JobFitApp />
      <footer className={styles.footer}>
        <p>
          Everything runs in your browser. Your text is never uploaded or stored; only the AI model
          file is downloaded, once.
        </p>
      </footer>
    </main>
  );
}
