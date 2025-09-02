import Link from 'next/link';
import styles from '../styles/schools.module.css';

export default function Home() {
  return (
    <>
      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>School Manager</h1>
          <p className={styles.heroSubtitle}>Add new schools and explore the catalog with a clean, responsive interface.</p>
          <div className={styles.actionRow}>
            <Link href="/addSchool" className={styles.primaryButton}>Add School</Link>
            <Link href="/showSchools" className={styles.linkButton}>View Schools</Link>
          </div>
        </div>
      </section>

      <div className={styles.pageWrapper}>
        <div className={styles.homeSection}>
          <div className={styles.formCard}>
            <p className={styles.introText}>Manage schools: add new entries or browse the catalog.</p>
            <div className={styles.actionRow}>
              <Link href="/addSchool" className={styles.primaryButton}>Add School</Link>
              <Link href="/showSchools" className={styles.linkButton}>View Schools</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
