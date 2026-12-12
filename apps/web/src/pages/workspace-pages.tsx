import type { UserProjectRole } from "@taskflow/shared";
import { MapPinOff, Plus, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { ThemeSelector } from "../components/theme-selector/theme-selector.tsx";
import { QueryState } from "../components/workspace-ui/query-state.tsx";
import { CreateUserDialog } from "../components/workspace-ui/workspace-dialogs.tsx";
import ui from "../components/workspace-ui/workspace-ui.module.scss";
import { Avatar, PageHeading, ViewState } from "../components/workspace-ui/workspace-ui.tsx";
import { useWorkspaceTasks } from "../features/tasks/index.ts";
import { useUserProjectRoles, useUsers } from "../features/users/index.ts";
import { projectRoleLabels } from "../lib/workspace-display.ts";

export function TeamPage() {
  const [creating, setCreating] = useState(false);
  const tasksQuery = useWorkspaceTasks();
  const usersQuery = useUsers();
  const rolesQuery = useUserProjectRoles();
  const rolesByMember = new Map<string, UserProjectRole[]>();
  for (const role of rolesQuery.data ?? []) {
    const roles = rolesByMember.get(role.userId);
    if (roles) roles.push(role);
    else rolesByMember.set(role.userId, [role]);
  }

  const openByMember = new Map<string, number>();
  for (const task of tasksQuery.data ?? []) {
    if (task.assigneeId && task.status !== "completed") {
      openByMember.set(task.assigneeId, (openByMember.get(task.assigneeId) ?? 0) + 1);
    }
  }

  return (
    <div className={ui.stack}>
      <PageHeading
        title="Ekip"
        description="Çalışma alanı üyelerini ve açık görevlerini görün."
        actions={
          <button type="button" className={ui.primaryButton} onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden="true" /> Yeni üye
          </button>
        }
      />
      {!usersQuery.data ? (
        <QueryState label="Çalışma alanı üyeleri" queries={[usersQuery]} />
      ) : usersQuery.data.length ? (
        <section className={ui.section} aria-labelledby="members-title">
          <h2 id="members-title">Çalışma alanı üyeleri</h2>
          <ul className={ui.members}>
            {usersQuery.data.map((member) => {
              const open = openByMember.get(member.id) ?? 0;
              const roles = rolesByMember.get(member.id) ?? [];
              return (
                <li key={member.id}>
                  <Avatar member={member} />
                  <div>
                    <strong>{member.name}</strong>
                    {roles.length ? (
                      roles.map(({ projectId, projectName, role }) => (
                        <small key={projectId}>
                          <Link className={ui.taskLink} to={`/projects/${projectId}`}>
                            {projectName}
                          </Link>
                          {` · ${projectRoleLabels[role]}`}
                        </small>
                      ))
                    ) : rolesQuery.data ? (
                      <small>Proje üyeliği yok</small>
                    ) : null}
                  </div>
                  <Link className={ui.button} to={`/tasks?scope=open&assignee=${member.id}`}>
                    {tasksQuery.data ? `${open} açık görev` : "Açık görevleri gör"}
                  </Link>
                </li>
              );
            })}
          </ul>
          {!rolesQuery.data && <QueryState label="Proje rolleri" queries={[rolesQuery]} />}
        </section>
      ) : (
        <ViewState
          icon={<Users />}
          title="Henüz üye yok"
          description="Çalışma alanına eklenen üyeler burada görünür."
        />
      )}
      {creating && <CreateUserDialog close={() => setCreating(false)} />}
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className={ui.stack}>
      <PageHeading title="Ayarlar" description="Görünüm tercihlerinizi yönetin." />
      <section className={ui.section}>
        <h2>Görünüm</h2>
        <p>TaskFlow’un bu cihazda nasıl görüneceğini seçin.</p>
        <ThemeSelector />
      </section>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <ViewState
      icon={<MapPinOff />}
      title="404 · Sayfa bulunamadı"
      description="Bu adreste bir TaskFlow sayfası yok."
      action={
        <Link className={ui.primaryButton} to="/">
          Genel bakışa dön
        </Link>
      }
    />
  );
}
