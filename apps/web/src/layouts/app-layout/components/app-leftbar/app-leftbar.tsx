import {
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Settings,
  SquareCheck,
  Users,
} from "lucide-react";
import { Link, NavLink, useMatch } from "react-router-dom";

import { useProjects } from "../../../../features/projects/index.ts";
import { recordColor } from "../../../../lib/workspace-display.ts";
import styles from "./app-leftbar.module.scss";

const navigation = [
  { to: "/", label: "Genel bakış", icon: LayoutDashboard },
  { to: "/tasks", label: "Görevler", icon: ListTodo },
  { to: "/projects", label: "Projeler", icon: FolderKanban },
  { to: "/team", label: "Ekip", icon: Users },
  { to: "/settings", label: "Ayarlar", icon: Settings },
];

function AppLeftBar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: projects = [] } = useProjects();
  const inProject = Boolean(useMatch("/projects/:projectId"));
  return (
    <div className={styles.sidebar} data-drawer={Boolean(onNavigate)}>
      <Link className={styles.brand} to="/" onClick={onNavigate}>
        <span className={styles.brandIcon}>
          <SquareCheck size={20} aria-hidden="true" />
        </span>
        <span>
          TaskFlow<small>Çalışma alanı</small>
        </span>
      </Link>
      <nav aria-label="Çalışma alanı menüsü" className={styles.nav}>
        <div className={styles.group}>
          <p>Çalışma alanı</p>
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/" || to === "/projects"}
              data-section-current={to === "/projects" && inProject ? true : undefined}
              onClick={onNavigate}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
        <div className={styles.group}>
          <p>Projeler</p>
          {projects.map((project) => (
            <NavLink to={`/projects/${project.id}`} key={project.id} onClick={onNavigate}>
              <span className={styles.projectDot} data-color={recordColor(project.id)} />
              {project.name}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className={styles.footer}>
        <Link to="/team" className={styles.profile} onClick={onNavigate}>
          <Users size={16} aria-hidden="true" />
          <span>Çalışma alanı üyeleri</span>
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default AppLeftBar;
