import Link from "next/link";
import styles from "./page.module.css";
import TetrisGame from "@/components/TetrisGame";

export default function Home() {
  return (
    <main className={styles.container}>
      <section className={styles.hero}>
        <p className={styles.tagline}>
          Hyper-responsive, esports-ready Tetris built for browsers, stream overlays, and next-gen tournaments.
        </p>
        <h1 className={styles.headline}>
          Welcome to the <span>Nexus</span> of Tetris
        </h1>
        <div className={styles.ctaRow}>
          <a className={styles.cta} href="#play">
            Play Instantly
          </a>
          <Link className={styles.mutedCta} href="#features">
            Discover Features
          </Link>
        </div>
      </section>

      <section id="play" className={styles.tetrisSection}>
        <div className={styles.sectionHeader}>
          <h2>Quantum Arena</h2>
          <span>Responsive · Keyboard + Touch · Leaderboard Ready</span>
        </div>
        <TetrisGame />
        <div className={styles.features}>
          <div className={styles.featureTag}>Hold + Ghost Pieces</div>
          <div className={styles.featureTag}>Adaptive Difficulty</div>
          <div className={styles.featureTag}>Combo + Back-to-Back Scoring</div>
          <div className={styles.featureTag}>Neon FX Audio Reactive UI*</div>
          <div className={styles.featureTag}>Tournament HUD</div>
        </div>
      </section>

      <section id="features" className={styles.grid}>
        <article className={styles.card}>
          <h3>Creator Mode</h3>
          <p>
            Export highlight reels, track skill progression, and embed interactive overlays that react to every Tetris,
            spin, and combo you pull off.
          </p>
        </article>
        <article className={styles.card}>
          <h3>Pro Analytics</h3>
          <p>
            Live metrics for APM, finesse, efficiency, and drought tracking keep you informed on every micro decision,
            ready for coaching and competition.
          </p>
        </article>
        <article className={styles.card}>
          <h3>Omni Control</h3>
          <p>
            Keyboard, gamepad, touch, or stream deck macros—customizable bindings make the experience yours across any
            device or production setup.
          </p>
        </article>
        <article className={styles.card}>
          <h3>Global Seasons</h3>
          <p>
            Ranked ladders, seasonal unlocks, and fully-automated tournaments make this the definitive competitive Tetris
            platform in every market.
          </p>
        </article>
      </section>

      <footer className={styles.footer}>* Audio reactive mode available when browser mic permissions are granted.</footer>
    </main>
  );
}
