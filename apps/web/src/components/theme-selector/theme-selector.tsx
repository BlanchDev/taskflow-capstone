import { Monitor, Moon, Sun } from "lucide-react";

import { useTheme } from "../../hooks/use-theme.ts";

import type { ThemePreference } from "../../types/theme.ts";

import styles from "./theme-selector.module.scss";

const themeOptions = [
  {
    value: "light",
    label: "Açık",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Koyu",
    icon: Moon,
  },
  {
    value: "system",
    label: "Sistem",
    icon: Monitor,
  },
] satisfies {
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}[];

export function ThemeSelector() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className={styles.container}>
      <fieldset className={styles.options}>
        <legend className={styles.legend}>Tema tercihi</legend>
        {themeOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = theme === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              className={isSelected ? `${styles.option} ${styles.active}` : styles.option}
              onClick={() => setTheme(option.value)}
            >
              <Icon size={20} aria-hidden="true" />

              <span>{option.label}</span>
            </button>
          );
        })}
      </fieldset>

      <p className={styles.description}>Etkin tema: {resolvedTheme === "dark" ? "Koyu" : "Açık"}</p>
    </div>
  );
}
