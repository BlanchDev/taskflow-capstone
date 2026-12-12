import { ArrowLeft, ListTodo, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";

import { QueryState } from "../components/workspace-ui/query-state.tsx";
import ui from "../components/workspace-ui/workspace-ui.module.scss";
import {
  Avatar,
  PageHeading,
  Priority,
  Status,
  TaskTable,
  ViewState,
} from "../components/workspace-ui/workspace-ui.tsx";
import { useProjects } from "../features/projects/index.ts";
import { useTask, useWorkspaceTasks } from "../features/tasks/index.ts";
import { useUsers } from "../features/users/index.ts";
import { useWorkspace } from "../layouts/app-layout/workspace-context.ts";
import { ApiError } from "../lib/api-error.ts";
import {
  dateFromToday,
  dueDay,
  formatDate,
  isOverdue,
  isRecordId,
  priorities,
  priorityLabels,
  statuses,
  statusLabels,
} from "../lib/workspace-display.ts";

export function TasksPage() {
  const { openCreate } = useWorkspace();
  const tasksQuery = useWorkspaceTasks();
  const projectsQuery = useProjects();
  const usersQuery = useUsers();
  const projects = projectsQuery.data ?? [];
  const members = usersQuery.data ?? [];
  const isReady = tasksQuery.data && projectsQuery.data && usersQuery.data;
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const query = params.get("q") ?? "";
  const status = params.get("status") ?? "";
  const project = params.get("project") ?? "";
  const assignee = params.get("assignee") ?? "";
  const priority = params.get("priority") ?? "";
  const scope = params.get("scope");
  const scopeLabel =
    scope === "today"
      ? "Son tarihi bugün olan görevler"
      : scope === "overdue"
        ? "Geciken görevler"
        : scope === "open"
          ? "Açık görevler"
          : null;

  useEffect(() => {
    if (state?.focusSearch) document.getElementById("task-search")?.focus();
  }, [state]);

  function update(field: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(field, value);
    else next.delete(field);
    setParams(next, { replace: true });
  }

  const needle = query.trim().toLocaleLowerCase("tr-TR");
  const today = dateFromToday();
  const filtered = (tasksQuery.data ?? []).filter(
    (task) =>
      (!needle ||
        task.title.toLocaleLowerCase("tr-TR").includes(needle) ||
        task.description?.toLocaleLowerCase("tr-TR").includes(needle) ||
        task.id.toLowerCase().includes(needle)) &&
      (!status || task.status === status) &&
      (!project || task.projectId === project) &&
      (!assignee || task.assigneeId === (assignee === "none" ? null : assignee)) &&
      (!priority || task.priority === priority) &&
      (scope !== "open" || task.status !== "completed") &&
      (scope !== "today" || (task.status !== "completed" && dueDay(task.dueDate) === today)) &&
      (scope !== "overdue" || isOverdue(task)),
  );
  const isFiltered = Boolean(needle || status || project || assignee || priority || scopeLabel);

  return (
    <div className={ui.stack}>
      <PageHeading
        title="Görevler"
        description="Çalışma alanındaki görevleri arayın, düzenleyin ve takip edin."
        actions={
          <button type="button" className={ui.primaryButton} onClick={() => openCreate()}>
            <Plus size={18} aria-hidden="true" /> Yeni görev
          </button>
        }
      />
      <section className={ui.panel} aria-label="Görev listesi">
        <div className={ui.filters}>
          <label className={ui.searchField}>
            <Search size={17} aria-hidden="true" />
            <span className={ui.srOnly}>Görev başlığı, açıklaması veya kimliğiyle ara</span>
            <input
              type="search"
              id="task-search"
              placeholder="Görevlerde ara"
              value={query}
              onChange={(event) => update("q", event.target.value)}
            />
          </label>
          <div className={ui.filterOptions}>
            <select
              aria-label="Durum"
              value={status}
              onChange={(event) => update("status", event.target.value)}
            >
              <option value="">Tüm durumlar</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabels[value]}
                </option>
              ))}
            </select>
            <select
              aria-label="Proje"
              value={project}
              onChange={(event) => update("project", event.target.value)}
            >
              <option value="">Tüm projeler</option>
              {projects.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Sorumlu"
              value={assignee}
              onChange={(event) => update("assignee", event.target.value)}
            >
              <option value="">Tüm sorumlular</option>
              <option value="none">Atanmamış</option>
              {members.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Öncelik"
              value={priority}
              onChange={(event) => update("priority", event.target.value)}
            >
              <option value="">Tüm öncelikler</option>
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {priorityLabels[value]}
                </option>
              ))}
            </select>
          </div>
          {scopeLabel && (
            <div className={ui.scope}>
              {scopeLabel} gösteriliyor
              <button type="button" className={ui.button} onClick={() => update("scope", "")}>
                Görünüm filtresini kaldır
              </button>
            </div>
          )}
        </div>
        {!isReady ? (
          <QueryState label="Görev listesi" queries={[tasksQuery, projectsQuery, usersQuery]} />
        ) : (
          <>
            <p className={ui.results} role="status">
              {filtered.length} görev
            </p>
            {filtered.length ? (
              <TaskTable tasks={filtered} projects={projects} members={members} />
            ) : (
              <ViewState
                icon={isFiltered ? <Search /> : <ListTodo />}
                title={isFiltered ? "Eşleşen görev yok" : "Henüz görev yok"}
                description={
                  isFiltered
                    ? "Başka bir arama yapın veya filtreleri temizleyin."
                    : "İşlerinizi düzenlemeye başlamak için bir görev oluşturun."
                }
                action={
                  isFiltered ? (
                    <button
                      type="button"
                      className={ui.button}
                      onClick={() => setParams({}, { replace: true })}
                    >
                      Filtreleri temizle
                    </button>
                  ) : (
                    <button type="button" className={ui.primaryButton} onClick={() => openCreate()}>
                      Yeni görev
                    </button>
                  )
                }
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}

export function TaskDetailsPage() {
  const { taskId } = useParams();
  const { openEdit, openDelete } = useWorkspace();
  const id = isRecordId(taskId) ? taskId.toLowerCase() : "";
  const taskQuery = useTask(id);
  const projectsQuery = useProjects();
  const usersQuery = useUsers();

  if (!id || (taskQuery.error instanceof ApiError && taskQuery.error.status === 404)) {
    return (
      <ViewState
        icon={<ListTodo />}
        title="Görev bulunamadı"
        description="Bu görev çalışma alanında bulunamadı."
        action={
          <Link className={ui.button} to="/tasks">
            Görevlere dön
          </Link>
        }
      />
    );
  }

  if (!taskQuery.data || !projectsQuery.data || !usersQuery.data) {
    return <QueryState label="Görev" queries={[taskQuery, projectsQuery, usersQuery]} />;
  }

  const task = taskQuery.data;
  const project = projectsQuery.data.find((entry) => entry.id === task.projectId);
  const member = usersQuery.data.find((entry) => entry.id === task.assigneeId);

  return (
    <div className={ui.stack}>
      <Link className={ui.back} to="/tasks">
        <ArrowLeft size={16} aria-hidden="true" /> Görevlere dön
      </Link>
      <PageHeading
        title={task.title}
        description={task.id}
        actions={
          <>
            <button type="button" className={ui.button} onClick={() => openEdit(task)}>
              <Pencil size={16} aria-hidden="true" /> Görevi düzenle
            </button>
            <button type="button" className={ui.button} onClick={() => openDelete(task)}>
              <Trash2 size={16} aria-hidden="true" /> Görevi sil
            </button>
          </>
        }
      />
      <div className={ui.detailsGrid}>
        <section className={ui.section}>
          <h2>Açıklama</h2>
          <p className={ui.description}>{task.description || "Açıklama eklenmemiş."}</p>
        </section>
        <section className={ui.section}>
          <h2>Görev ayrıntıları</h2>
          <dl className={ui.properties}>
            <div>
              <dt>Durum</dt>
              <dd>
                <Status value={task.status} />
              </dd>
            </div>
            <div>
              <dt>Öncelik</dt>
              <dd>
                <Priority value={task.priority} />
              </dd>
            </div>
            <div>
              <dt>Proje</dt>
              <dd>
                {project ? (
                  <Link className={ui.taskLink} to={`/projects/${project.id}`}>
                    {project.name}
                  </Link>
                ) : (
                  "Proje bilgisi yok"
                )}
              </dd>
            </div>
            <div>
              <dt>Sorumlu</dt>
              <dd className={ui.assignee}>
                <Avatar member={member} />
                {member?.name ?? (task.assigneeId ? "Üye bilgisi yok" : "Atanmamış")}
              </dd>
            </div>
            <div>
              <dt>Son tarih</dt>
              <dd className={isOverdue(task) ? ui.overdue : undefined}>
                {formatDate(task.dueDate)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
