import type { Task, UpdateTaskInput } from "@taskflow/shared";
import { type FormEvent, useState } from "react";

import { useProjectMembers, useProjects } from "../../features/projects/index.ts";
import { useCreateTask, useDeleteTask, useUpdateTask } from "../../features/tasks/index.ts";
import type { TaskDialogState } from "../../layouts/app-layout/workspace-context.ts";
import { apiErrorMessage } from "../../lib/api-error.ts";
import {
  dueDay,
  priorities,
  priorityLabels,
  statuses,
  statusLabels,
} from "../../lib/workspace-display.ts";
import { Dialog } from "../dialog/dialog.tsx";
import { QueryState } from "../workspace-ui/query-state.tsx";
import ui from "../workspace-ui/workspace-ui.module.scss";

interface DialogActions {
  close: () => void;
  created: (task: Task) => void;
  deleted: (id: string) => void;
}

export function TaskDialog({
  state,
  close,
  created,
  deleted,
}: DialogActions & { state: TaskDialogState }) {
  if (state.kind === "delete") {
    return <DeleteDialog task={state.task} close={close} deleted={deleted} />;
  }
  return (
    <TaskForm
      task={state.kind === "edit" ? state.task : undefined}
      initialProjectId={state.kind === "create" ? state.projectId : state.task.projectId}
      close={close}
      created={created}
    />
  );
}

function DeleteDialog({
  task,
  close,
  deleted,
}: Pick<DialogActions, "close" | "deleted"> & { task: Task }) {
  const removal = useDeleteTask();
  return (
    <Dialog
      title="Görev silinsin mi?"
      onClose={() => {
        if (!removal.isPending) close();
      }}
    >
      <p className={ui.bodyCopy}>
        <strong>{task.title}</strong> başlıklı görev projeden kalıcı olarak silinecek.
      </p>
      {removal.error && (
        <p className={ui.overdue} role="alert">
          {apiErrorMessage(removal.error, "Görev silinemedi. Tekrar deneyin.")}
        </p>
      )}
      <div className={ui.dialogActions}>
        <button
          type="button"
          className={ui.button}
          onClick={close}
          disabled={removal.isPending}
          data-initial-focus
        >
          İptal
        </button>
        <button
          type="button"
          className={ui.dangerButton}
          disabled={removal.isPending}
          onClick={() => removal.mutate(task.id, { onSuccess: () => deleted(task.id) })}
        >
          {removal.isPending ? "Siliniyor…" : "Görevi sil"}
        </button>
      </div>
    </Dialog>
  );
}

function TaskForm({
  task,
  initialProjectId,
  close,
  created,
}: Pick<DialogActions, "close" | "created"> & {
  task?: Task;
  initialProjectId?: string;
}) {
  const [projectId, setProjectId] = useState(initialProjectId ?? "");
  const projectsQuery = useProjects();
  const membersQuery = useProjectMembers(projectId);
  const create = useCreateTask();
  const update = useUpdateTask();
  const mutation = task ? update : create;
  const label = task ? "Görevi düzenle" : "Görev oluştur";
  const projects = projectsQuery.data ?? [];
  const members = membersQuery.data ?? [];
  const assigneeIsMember = members.some(({ user }) => user.id === task?.assigneeId);
  const selectedDueDay = dueDay(task?.dueDate);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || !membersQuery.data) return;
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title")).trim();
    const titleInput = event.currentTarget.elements.namedItem("title");
    if (!title && titleInput instanceof HTMLInputElement) {
      titleInput.setCustomValidity("Görev başlığını girin.");
      titleInput.reportValidity();
      return;
    }

    const day = String(form.get("dueDate"));
    const assigneeId = String(form.get("assigneeId") ?? "") || null;
    const input: UpdateTaskInput & { title: string } = {
      title,
      description: String(form.get("description")).trim() || null,
      status: statuses.find((value) => value === form.get("status")) ?? "pending",
      priority: priorities.find((value) => value === form.get("priority")) ?? "medium",
      dueDate: day
        ? day === selectedDueDay
          ? task?.dueDate
          : new Date(`${day}T00:00:00`).toISOString()
        : null,
    };

    if (task) {
      if (assigneeId !== task.assigneeId) input.assigneeId = assigneeId;
      update.mutate({ id: task.id, input }, { onSuccess: close });
      return;
    }

    const createdById = String(form.get("createdById") ?? "");
    if (projectId && members.some(({ user }) => user.id === createdById)) {
      create.mutate(
        { ...input, projectId, createdById, assigneeId },
        { onSuccess: ({ data }) => created(data) },
      );
    }
  }

  return (
    <Dialog
      title={label}
      onClose={() => {
        if (!mutation.isPending) close();
      }}
    >
      <form onSubmit={handleSubmit} className={ui.form}>
        <label>
          Görev başlığı
          <input
            data-initial-focus
            required
            maxLength={200}
            name="title"
            defaultValue={task?.title}
            onInput={(event) => event.currentTarget.setCustomValidity("")}
          />
        </label>
        <label>
          Açıklama
          <textarea name="description" rows={3} defaultValue={task?.description ?? ""} />
        </label>
        <div className={ui.formGrid}>
          {task ? (
            <label>
              Proje
              <input
                readOnly
                value={projects.find((project) => project.id === projectId)?.name ?? projectId}
              />
            </label>
          ) : (
            <label>
              Proje
              <select
                required
                name="projectId"
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
              >
                <option value="">Bir proje seçin</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!task && (
            <label>
              Oluşturan
              <select
                key={projectId}
                required
                name="createdById"
                disabled={!members.length}
                defaultValue=""
              >
                <option value="">Bir proje üyesi seçin</option>
                {members.map(({ user }) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Sorumlu
            <select
              key={projectId}
              name="assigneeId"
              disabled={!membersQuery.data}
              defaultValue={task?.assigneeId ?? ""}
            >
              <option value="">Atanmamış</option>
              {task?.assigneeId && !assigneeIsMember && (
                <option value={task.assigneeId}>Mevcut sorumlu</option>
              )}
              {members.map(({ user }) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Durum
            <select name="status" defaultValue={task?.status ?? "pending"}>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Öncelik
            <select name="priority" defaultValue={task?.priority ?? "medium"}>
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priorityLabels[priority]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Son tarih
            <input
              name="dueDate"
              type="date"
              max="9999-12-31"
              min="0001-01-01"
              defaultValue={selectedDueDay}
            />
          </label>
        </div>
        {!task && !projectsQuery.data && <QueryState label="Projeler" queries={[projectsQuery]} />}
        {projectId && !membersQuery.data && (
          <QueryState label="Proje üyeleri" queries={[membersQuery]} />
        )}
        {!task && projectsQuery.data && projects.length === 0 && (
          <p className={ui.bodyCopy}>
            Görev oluşturmak için bir proje gerekir. Bu çalışma alanında henüz proje yok.
          </p>
        )}
        {!task && projectId && membersQuery.data && members.length === 0 && (
          <p className={ui.bodyCopy}>Görev oluşturabilmek için bu projeye bir üye eklenmeli.</p>
        )}
        {mutation.error && (
          <p className={ui.overdue} role="alert">
            {apiErrorMessage(mutation.error, "Görev kaydedilemedi. Tekrar deneyin.")}
          </p>
        )}
        <div className={ui.dialogActions}>
          <button type="button" className={ui.button} onClick={close} disabled={mutation.isPending}>
            İptal
          </button>
          <button
            type="submit"
            className={ui.primaryButton}
            disabled={mutation.isPending || !membersQuery.data || (!task && !members.length)}
          >
            {mutation.isPending ? "Kaydediliyor…" : task ? "Değişiklikleri kaydet" : label}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
