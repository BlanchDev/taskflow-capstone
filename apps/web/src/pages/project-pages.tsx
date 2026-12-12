import { ArrowLeft, FolderKanban, ListTodo, Plus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { QueryState } from "../components/workspace-ui/query-state.tsx";
import {
  AddProjectMemberDialog,
  CreateProjectDialog,
} from "../components/workspace-ui/workspace-dialogs.tsx";
import ui from "../components/workspace-ui/workspace-ui.module.scss";
import {
  Avatar,
  PageHeading,
  Progress,
  ProjectIcon,
  ProjectLink,
  TaskTable,
  ViewState,
} from "../components/workspace-ui/workspace-ui.tsx";
import { useProject, useProjectMembers, useProjects } from "../features/projects/index.ts";
import { useWorkspaceTasks } from "../features/tasks/index.ts";
import { useUsers } from "../features/users/index.ts";
import { useWorkspace } from "../layouts/app-layout/workspace-context.ts";
import { ApiError } from "../lib/api-error.ts";
import { isRecordId, projectRoleLabels, recordColor } from "../lib/workspace-display.ts";

export function ProjectsPage() {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const tasksQuery = useWorkspaceTasks();
  const projectsQuery = useProjects();
  const usersQuery = useUsers();
  if (!tasksQuery.data || !projectsQuery.data || !usersQuery.data) {
    return <QueryState label="Projeler" queries={[tasksQuery, projectsQuery, usersQuery]} />;
  }

  const tasks = tasksQuery.data;
  const projects = projectsQuery.data;
  const owners = new Map(usersQuery.data.map((user) => [user.id, user]));

  return (
    <div className={ui.stack}>
      <PageHeading
        title="Projeler"
        description="Projelerin hedeflerini ve ilerleme durumunu görün."
        actions={
          usersQuery.data.length ? (
            <button type="button" className={ui.primaryButton} onClick={() => setCreating(true)}>
              <Plus size={18} aria-hidden="true" /> Yeni proje
            </button>
          ) : (
            <Link className={ui.button} to="/team">
              Proje sahibi olacak bir üye ekle
            </Link>
          )
        }
      />
      {projects.length ? (
        <div className={ui.cardGrid}>
          {projects.map((project) => {
            const owner = owners.get(project.ownerId);
            return (
              <article key={project.id} className={ui.projectCard}>
                <ProjectLink
                  project={project}
                  tasks={tasks.filter((task) => task.projectId === project.id)}
                />
                {project.description && <p>{project.description}</p>}
                <div className={ui.avatarGroup}>
                  <Avatar member={owner} />
                  <span>{owner ? `${owner.name} · Proje sahibi` : "Proje sahibi bilgisi yok"}</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <ViewState
          icon={<FolderKanban />}
          title="Henüz proje yok"
          description="Çalışma alanına eklenen projeler burada görünür."
        />
      )}
      {creating && (
        <CreateProjectDialog
          members={usersQuery.data}
          close={() => setCreating(false)}
          created={(id) => {
            setCreating(false);
            navigate(`/projects/${id}`);
          }}
        />
      )}
    </div>
  );
}

export function ProjectDetailsPage() {
  const [addingToProject, setAddingToProject] = useState<string>();
  const { projectId } = useParams();
  const { openCreate } = useWorkspace();
  const id = isRecordId(projectId) ? projectId.toLowerCase() : "";
  const projectQuery = useProject(id);
  const membersQuery = useProjectMembers(projectQuery.data?.id ?? "");
  const tasksQuery = useWorkspaceTasks();
  const usersQuery = useUsers();

  if (!id || (projectQuery.error instanceof ApiError && projectQuery.error.status === 404)) {
    return (
      <ViewState
        icon={<FolderKanban />}
        title="Proje bulunamadı"
        description="Bu proje çalışma alanında bulunamadı."
        action={
          <Link className={ui.button} to="/projects">
            Projelere dön
          </Link>
        }
      />
    );
  }
  if (!projectQuery.data) return <QueryState label="Proje" queries={[projectQuery]} />;

  const project = projectQuery.data;
  const projectTasks = tasksQuery.data?.filter((task) => task.projectId === project.id);
  const currentMemberIds = new Set(membersQuery.data?.map(({ user }) => user.id));
  const availableMembers = usersQuery.data?.filter((user) => !currentMemberIds.has(user.id)) ?? [];

  return (
    <div className={ui.stack}>
      <Link className={ui.back} to="/projects">
        <ArrowLeft size={16} aria-hidden="true" /> Projelere dön
      </Link>
      <PageHeading
        title={project.name}
        description={project.description ?? "Açıklama eklenmemiş."}
        actions={
          <>
            {membersQuery.data &&
              usersQuery.data &&
              (availableMembers.length ? (
                <button
                  type="button"
                  className={ui.button}
                  onClick={() => setAddingToProject(project.id)}
                >
                  <Plus size={18} aria-hidden="true" /> Projeye üye ekle
                </button>
              ) : (
                <Link className={ui.button} to="/team">
                  Çalışma alanına üye ekle
                </Link>
              ))}
            <button
              type="button"
              className={ui.primaryButton}
              onClick={() => openCreate(project.id)}
            >
              <Plus size={18} aria-hidden="true" /> Yeni görev
            </button>
          </>
        }
      />
      <div className={ui.detailsGrid}>
        <section className={ui.section}>
          <div className={ui.projectTitle}>
            <ProjectIcon color={recordColor(project.id)} />
            <h2>Proje ilerlemesi</h2>
          </div>
          {projectTasks ? (
            <Progress tasks={projectTasks} label={`Proje ilerlemesi: ${project.name}`} />
          ) : (
            <QueryState label="Proje ilerlemesi" queries={[tasksQuery]} />
          )}
        </section>
        <section className={ui.section}>
          <h2>Proje ekibi</h2>
          {!membersQuery.data ? (
            <QueryState label="Proje üyeleri" queries={[membersQuery]} />
          ) : membersQuery.data.length ? (
            <ul className={ui.projectMembers}>
              {membersQuery.data.map(({ user, role }) => (
                <li className={ui.assignee} key={user.id}>
                  <Avatar member={user} />
                  {user.name} · {projectRoleLabels[role]}
                </li>
              ))}
            </ul>
          ) : (
            <p>Bu projenin henüz üyesi yok.</p>
          )}
        </section>
      </div>
      <section className={ui.panel}>
        <div className={ui.panelHeading}>
          <h2>Proje görevleri</h2>
        </div>
        {!projectTasks || !usersQuery.data ? (
          <QueryState label="Proje görevleri" queries={[tasksQuery, usersQuery]} />
        ) : projectTasks.length ? (
          <TaskTable tasks={projectTasks} projects={[project]} members={usersQuery.data} />
        ) : (
          <ViewState
            icon={<ListTodo />}
            title="Henüz proje görevi yok"
            description="Bu projeye ilk görevi ekleyin."
          />
        )}
      </section>
      {addingToProject === project.id && (
        <AddProjectMemberDialog
          projectId={project.id}
          members={availableMembers}
          close={() => setAddingToProject(undefined)}
        />
      )}
    </div>
  );
}
