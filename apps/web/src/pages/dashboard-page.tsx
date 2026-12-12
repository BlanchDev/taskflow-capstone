import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleAlert,
  CircleCheck,
  Clock3,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { QueryState } from "../components/workspace-ui/query-state.tsx";
import ui from "../components/workspace-ui/workspace-ui.module.scss";
import { ProjectLink, Status } from "../components/workspace-ui/workspace-ui.tsx";
import { useProjects } from "../features/projects/index.ts";
import { useWorkspaceTasks } from "../features/tasks/index.ts";
import { useWorkspace } from "../layouts/app-layout/workspace-context.ts";
import {
  dateFromToday,
  dueDay,
  formatDate,
  formatPercent,
  isOverdue,
  progress,
} from "../lib/workspace-display.ts";
import styles from "./dashboard-page.module.scss";

export function DashboardPage() {
  const { openCreate } = useWorkspace();
  const tasksQuery = useWorkspaceTasks();
  const projectsQuery = useProjects();
  if (!tasksQuery.data || !projectsQuery.data) {
    return <QueryState label="Genel bakış" queries={[tasksQuery, projectsQuery]} />;
  }
  const tasks = tasksQuery.data;
  const projects = projectsQuery.data;
  const today = dateFromToday();
  const open = tasks.filter((task) => task.status !== "completed");
  const overdue = open.filter(isOverdue);
  const dueToday = open.filter((task) => dueDay(task.dueDate) === today);
  const queue = open
    .filter((task) => task.dueDate)
    .sort((first, second) => (first.dueDate ?? "").localeCompare(second.dueDate ?? ""))
    .slice(0, 5);
  const completion = progress(tasks);

  const metrics = [
    {
      label: "Açık görevler",
      value: open.length,
      icon: Clock3,
      color: "violet",
      to: "/tasks?scope=open",
    },
    {
      label: "Son tarihi bugün",
      value: dueToday.length,
      icon: CalendarDays,
      color: "amber",
      to: "/tasks?scope=today",
    },
    {
      label: "Geciken",
      value: overdue.length,
      icon: CircleAlert,
      color: "rose",
      to: "/tasks?scope=overdue",
    },
    {
      label: "Tamamlanan",
      value: completion.done,
      icon: CircleCheck,
      color: "green",
      to: "/tasks?status=completed",
    },
  ];

  return (
    <div className={styles.dashboard}>
      <section className={styles.overview} aria-labelledby="dashboard-title">
        <div className={styles.heroContent}>
          <p className={styles.date}>
            <CalendarDays size={15} aria-hidden="true" />
            {formatDate(today, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 id="dashboard-title">Çalışma alanına genel bakış</h1>
          <p className={styles.heroText}>
            Yaklaşan teslim tarihlerini, görevlerin durumunu ve ekibin iş yükünü takip edin.
          </p>
          <button type="button" className={ui.primaryButton} onClick={() => openCreate()}>
            <Plus size={18} aria-hidden="true" /> Yeni görev
          </button>
        </div>
        <div className={styles.heroProgress}>
          <div className={styles.orbit} aria-hidden="true">
            <Check size={24} />
            <i />
            <i />
          </div>
          <div className={styles.heroProgressInfo}>
            <span>Çalışma alanı ilerlemesi</span>
            <strong>{formatPercent(completion.percent)}</strong>
            <progress value={completion.percent} max={100} aria-label="Çalışma alanı ilerlemesi">
              {formatPercent(completion.percent)}
            </progress>
            <span>
              {completion.total} görevin {completion.done} tanesi tamamlandı
            </span>
          </div>
        </div>
      </section>

      <section className={styles.metrics} aria-label="Görev sayıları">
        {metrics.map(({ label, value, icon: Icon, color, to }) => (
          <Link className={styles.metric} to={to} key={label}>
            <div>
              <span className={styles.metricIcon} data-color={color}>
                <Icon size={17} aria-hidden="true" />
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
            <strong>{value}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </section>

      <div className={styles.columns}>
        <section className={ui.panel} aria-labelledby="attention-title">
          <div className={styles.panelHeader}>
            <div>
              <h2 id="attention-title">Öncelikle bakılacak görevler</h2>
              <p>Son tarihi en yakın açık görevler</p>
            </div>
            <Link className={styles.textLink} to="/tasks">
              Tüm görevler <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {queue.length ? (
            <ul className={styles.queue}>
              {queue.map((task) => (
                <li key={task.id}>
                  <Link to={`/tasks/${task.id}`}>
                    <span className={styles.queueIcon}>
                      <ArrowDownRight size={15} aria-hidden="true" />
                    </span>
                    <span className={styles.queueTask}>
                      <strong>{task.title}</strong>
                      <small>
                        {projects.find((project) => project.id === task.projectId)?.name ??
                          "Proje bilgisi yok"}
                      </small>
                    </span>
                    <Status value={task.status} />
                    <span className={isOverdue(task) ? ui.overdue : styles.queueDate}>
                      {dueDay(task.dueDate) === today ? "Bugün" : formatDate(task.dueDate)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyQueue}>Son tarihi belirlenmiş açık görev yok.</p>
          )}
        </section>

        <section className={ui.panel} aria-labelledby="project-progress-title">
          <div className={styles.panelHeader}>
            <div>
              <h2 id="project-progress-title">Proje ilerlemesi</h2>
              <p>Projelere göre görevlerin tamamlanma durumu</p>
            </div>
            <Link className={styles.textLink} to="/projects" aria-label="Tüm projeler">
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.projects}>
            {projects.length === 0 && <p className={styles.emptyQueue}>Henüz proje yok.</p>}
            {projects.map((project) => (
              <ProjectLink
                key={project.id}
                project={project}
                tasks={tasks.filter((task) => task.projectId === project.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
