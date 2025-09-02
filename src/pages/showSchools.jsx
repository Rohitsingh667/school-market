import Link from 'next/link';
import styles from '../styles/schools.module.css';
import { getPool, ensureSchema } from '../lib/db';

export async function getServerSideProps({ query }) {
  try {
    const pool = getPool();
    await ensureSchema();

    const selectedCity = typeof query.city === 'string' ? query.city : '';
    let initialSchools = [];
    if (selectedCity) {
      const [rows] = await pool.query(
        'SELECT id, name, address, city, image FROM schools WHERE city = ? ORDER BY id DESC',
        [selectedCity]
      );
      initialSchools = rows;
    } else {
      const [rows] = await pool.query('SELECT id, name, address, city, image FROM schools ORDER BY id DESC');
      initialSchools = rows;
    }

    const [cities] = await pool.query('SELECT city, COUNT(*) as count FROM schools WHERE city IS NOT NULL AND city <> "" GROUP BY city ORDER BY city ASC');

    return { props: { initialSchools, cities, selectedCity } };
  } catch (e) {
    return { props: { initialSchools: [], cities: [], selectedCity: '' } };
  }
}

export default function ShowSchools({ initialSchools, cities = [], selectedCity = '' }) {
  return (
    <>
      <header className={styles.appHeader}>
        <nav className={styles.navBar}>
          <Link href="/" className={styles.brand}>School Manager</Link>
          <div className={styles.navLinks}>
            <Link href="/addSchool" className={styles.linkButton}>Add School</Link>
            <Link href="/showSchools" className={styles.linkButton}>View Schools</Link>
          </div>
        </nav>
      </header>

      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Find the best school for your child</h1>
          <p className={styles.heroSubtitle}>{selectedCity ? `Showing results in ${selectedCity}` : 'Browse the latest schools added to the directory.'}</p>
        </div>
      </section>

      <div className={styles.locationSection}>
        <h3 className={styles.locationHeading}>Browse by location</h3>
        <div className={styles.chipList}>
          <Link href="/showSchools" className={`${styles.chip} ${!selectedCity ? styles.chipActive : ''}`}>All</Link>
          {cities.map((c) => (
            <Link key={c.city} href={`/showSchools?city=${encodeURIComponent(c.city)}`} className={`${styles.chip} ${selectedCity === c.city ? styles.chipActive : ''}`}>
              {c.city} ({c.count})
            </Link>
          ))}
        </div>
      </div>

      <div className={styles.pageWrapper}>
        <div className={styles.listSection}>
          <h2 className={styles.pageTitle}>Schools</h2>
          {initialSchools.length === 0 ? (
            <div className={styles.emptyWrap}>
              <p>No schools yet. Add your first record.</p>
              <div className={styles.emptyActions}>
                <Link href="/addSchool" className={styles.primaryButton}>Add School</Link>
              </div>
            </div>
          ) : (
            <div className={styles.catalogGrid}>
              {initialSchools.map((s) => (
                <article className={`${styles.schoolCard} ${styles.cardElevated}`} key={s.id}>
                  <div className={styles.imageWrapper}>
                    <span className={styles.cityBadge}>{s.city}</span>
                    <img loading="lazy" className={styles.schoolImage} src={s.image || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'600\' height=\'400\'><rect width=\'100%\' height=\'100%\' fill=\'%23f1f5f9\'/><text x=\'50%\' y=\'50%\' dominant-baseline=\'middle\' text-anchor=\'middle\' font-size=\'20\' fill=\'%2394a3b8\'>No Image</text></svg>'} alt={s.name} />
                  </div>
                  <div className={styles.cardBody}>
                    <h3 className={styles.schoolName}>{s.name}</h3>
                    <p className={`${styles.schoolAddress} ${styles.clampTwo}`}>{s.address}</p>
                    <p className={styles.schoolCity}>{s.city}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
