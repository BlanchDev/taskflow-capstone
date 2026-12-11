import { CircleCheck, Layers3, Moon, Sun } from "lucide-react";
import { useState } from "react";

import styles from "./App.module.scss";

type Theme = "dark" | "light";

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark");

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
  }

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <div className={styles.logo}>
          <Layers3 size={32} aria-hidden="true" />
        </div>

        <h1 className={styles.title}>TaskFlow</h1>

        <p className={styles.description}>
          Organize your work, manage your projects and build something great together.
        </p>

        <span className={styles.status}>
          <CircleCheck size={14} aria-hidden="true" />
          Frontend initialized
        </span>

        <button type="button" className={styles.themeButton} onClick={toggleTheme}>
          {theme === "dark" ? (
            <Sun size={16} aria-hidden="true" />
          ) : (
            <Moon size={16} aria-hidden="true" />
          )}
          Switch to {theme === "dark" ? "light" : "dark"} mode
        </button>
      </section>
    </main>
  );
}
