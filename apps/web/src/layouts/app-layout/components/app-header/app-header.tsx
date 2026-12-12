import { ChevronRight, Menu, Moon, Search, Sun } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useTheme } from "../../../../hooks/use-theme.ts";
import styles from "./app-header.module.scss";

const sectionNames: Record<string, string> = {
  tasks: "Görevler",
  projects: "Projeler",
  team: "Ekip",
  settings: "Ayarlar",
};

function AppHeader({ openNavigation }: { openNavigation: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [, section, detail] = pathname.split("/");
  const title = section ? (sectionNames[section] ?? "Sayfa bulunamadı") : "Genel bakış";

  function openSearch() {
    if (pathname === "/tasks" && document.getElementById("task-search")) {
      document.getElementById("task-search")?.focus();
      return;
    }
    navigate("/tasks", { state: { focusSearch: true } });
  }

  return (
    <header className={styles.header}>
      <div className={styles.location}>
        <button
          type="button"
          className={styles.menu}
          onClick={openNavigation}
          aria-label="Gezinme menüsünü aç"
        >
          <Menu size={21} />
        </button>
        <span className={styles.workspace}>Çalışma alanı</span>
        <ChevronRight className={styles.separator} size={14} aria-hidden="true" />
        {detail && sectionNames[section] ? (
          <Link to={`/${section}`}>{title}</Link>
        ) : (
          <span>{title}</span>
        )}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.search}
          aria-label="Görevlerde ara"
          onClick={openSearch}
        >
          <Search size={17} aria-hidden="true" />
          <span>Görevlerde ara</span>
        </button>
        <button
          type="button"
          className={styles.icon}
          onClick={toggleTheme}
          aria-label={resolvedTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
        >
          {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
