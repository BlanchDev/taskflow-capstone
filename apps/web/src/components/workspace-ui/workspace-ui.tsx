import type { Project, Task, User } from "@taskflow/shared";
import {
  ArrowUpRight,
  Circle,
  CircleCheck,
  CircleDot,
  Folder,
  Signal,
  UserRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  formatDate,
  formatPercent,
  isOverdue,
  priorityLabels,
  progress,
  recordColor,
  statusLabels,
} from "../../lib/workspace-display.ts";
import styles from "./workspace-ui.module.scss";

export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.pageHeading}>
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

export function Avatar({ member }: { member?: User }) {
  const initials = member?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toLocaleUpperCase("tr-TR");
  return (
    <span
      className={styles.avatar}
      data-color={member && recordColor(member.id)}
      aria-hidden="true"
    >
      {initials || <UserRound size={15} />}
    </span>
  );
}

export function Status({ value }: { value: Task["status"] }) {
  const Icon = value === "completed" ? CircleCheck : value === "in_progress" ? CircleDot : Circle;
  return (
    <span className={styles.status} data-status={value}>
      <Icon size={13} aria-hidden="true" />
      {statusLabels[value]}
    </span>
  );
}

export function Priority({ value }: { value: Task["priority"] }) {
  return (
    <span className={styles.priority} data-priority={value}>
      <Signal size={15} aria-hidden="true" />
      {priorityLabels[value]}
    </span>
  );
}

export function ProjectIcon({ color }: { color: string }) {
  return (
    <span className={styles.projectIcon} data-color={color}>
      <Folder size={17} aria-hidden="true" />
    </span>
  );
}

export function Progress({ tasks, label }: { tasks: Task[]; label: string }) {
  const { done, total, percent } = progress(tasks);
  return (
    <div className={styles.progress}>
      <div>
        <span>
          {total} görevin {done} tanesi tamamlandı
        </span>
        <strong>{formatPercent(percent)}</strong>
      </div>
      <progress value={percent} max={100} aria-label={label}>
        {formatPercent(percent)}
      </progress>
    </div>
  );
}

export function ProjectLink({ project, tasks }: { project: Project; tasks: Task[] }) {
  return (
    <Link to={`/projects/${project.id}`} className={styles.projectLink}>
      <div className={styles.projectTitle}>
        <ProjectIcon color={recordColor(project.id)} />
        <strong>{project.name}</strong>
        <ArrowUpRight size={16} aria-hidden="true" />
      </div>
      <Progress tasks={tasks} label={`Proje ilerlemesi: ${project.name}`} />
    </Link>
  );
}

export function TaskTable({
  tasks,
  projects,
  members,
}: {
  tasks: Task[];
  projects: Project[];
  members: User[];
}) {
  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  const membersById = new Map(members.map((member) => [member.id, member]));
  return (
    <div className={styles.tableFrame}>
      {/* biome-ignore lint/a11y/noRedundantRoles: Keep the table role when the mobile layout uses display: block. */}
      <table className={styles.table} role="table" aria-label="Görevler">
        {/* biome-ignore lint/a11y/noRedundantRoles: Keep the row-group role in the mobile layout. */}
        <thead role="rowgroup">
          {/* biome-ignore lint/a11y/noRedundantRoles: Keep the row role consistent across table sections. */}
          <tr role="row">
            <th scope="col">Görev</th>
            <th scope="col">Durum</th>
            <th scope="col">Öncelik</th>
            <th scope="col">Sorumlu</th>
            <th scope="col">Son tarih</th>
          </tr>
        </thead>
        {/* biome-ignore lint/a11y/noRedundantRoles: Keep the row-group role when the mobile layout uses display: block. */}
        <tbody role="rowgroup">
          {tasks.map((task) => {
            const member = task.assigneeId ? membersById.get(task.assigneeId) : undefined;
            return (
              // biome-ignore lint/a11y/noRedundantRoles: Keep the row role when the mobile layout uses display: grid.
              <tr key={task.id} role="row">
                <th scope="row">
                  <Link className={styles.taskLink} to={`/tasks/${task.id}`}>
                    {task.title}
                  </Link>
                  <small>
                    {task.id.slice(0, 8)} ·{" "}
                    {projectNames.get(task.projectId) ?? "Proje bilgisi yok"}
                  </small>
                </th>
                <td>
                  <Status value={task.status} />
                </td>
                <td>
                  <Priority value={task.priority} />
                </td>
                <td>
                  <span className={styles.assignee}>
                    <Avatar member={member} />
                    {member?.name ?? (task.assigneeId ? "Üye bilgisi yok" : "Atanmamış")}
                  </span>
                </td>
                <td>
                  <span className={isOverdue(task) ? styles.overdue : undefined}>
                    {formatDate(task.dueDate)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ViewState({
  icon,
  title,
  description,
  action,
  busy,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  busy?: boolean;
}) {
  return (
    <section
      className={styles.viewState}
      role={busy ? "status" : undefined}
      aria-busy={busy || undefined}
    >
      <span className={styles.stateIcon} aria-hidden="true">
        {icon}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}
