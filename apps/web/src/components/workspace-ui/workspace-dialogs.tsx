import type { User } from "@taskflow/shared";
import type { FormEvent, ReactNode } from "react";

import { useAddProjectMember, useCreateProject } from "../../features/projects/index.ts";
import { useCreateUser } from "../../features/users/index.ts";
import { apiErrorMessage } from "../../lib/api-error.ts";
import { projectRoleLabels } from "../../lib/workspace-display.ts";
import { Dialog } from "../dialog/dialog.tsx";
import ui from "./workspace-ui.module.scss";

type MutationState = { isPending: boolean; error: Error | null };

function WorkspaceForm({
  title,
  submitLabel,
  failure,
  mutation,
  close,
  submit,
  children,
}: {
  title: string;
  submitLabel: string;
  failure: string;
  mutation: MutationState;
  close: () => void;
  submit: (form: FormData) => void;
  children: ReactNode;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mutation.isPending) submit(new FormData(event.currentTarget));
  }

  return (
    <Dialog
      title={title}
      onClose={() => {
        if (!mutation.isPending) close();
      }}
    >
      <form className={ui.form} onSubmit={handleSubmit}>
        {children}
        {mutation.error && (
          <p className={ui.overdue} role="alert">
            {apiErrorMessage(mutation.error, failure)}
          </p>
        )}
        <div className={ui.dialogActions}>
          <button type="button" className={ui.button} onClick={close} disabled={mutation.isPending}>
            İptal
          </button>
          <button type="submit" className={ui.primaryButton} disabled={mutation.isPending}>
            {mutation.isPending ? "Kaydediliyor…" : submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function MemberSelect({
  members,
  name,
  label,
  autofocus = false,
}: {
  members: User[];
  name: string;
  label: string;
  autofocus?: boolean;
}) {
  return (
    <label>
      {label}
      <select name={name} required defaultValue="" data-initial-focus={autofocus || undefined}>
        <option value="">Bir üye seçin</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CreateProjectDialog({
  members,
  close,
  created,
}: {
  members: User[];
  close: () => void;
  created: (projectId: string) => void;
}) {
  const mutation = useCreateProject();
  return (
    <WorkspaceForm
      title="Yeni proje"
      submitLabel="Proje oluştur"
      failure="Proje oluşturulamadı. Tekrar deneyin."
      mutation={mutation}
      close={close}
      submit={(form) =>
        mutation.mutate(
          {
            name: String(form.get("name")).trim(),
            description: String(form.get("description")).trim() || null,
            ownerId: String(form.get("ownerId")),
          },
          { onSuccess: ({ data }) => created(data.id) },
        )
      }
    >
      <label>
        Proje adı
        <input name="name" required maxLength={150} data-initial-focus />
      </label>
      <label>
        Açıklama
        <textarea name="description" rows={3} maxLength={5000} />
      </label>
      <MemberSelect name="ownerId" label="Proje sahibi" members={members} />
    </WorkspaceForm>
  );
}

export function CreateUserDialog({ close }: { close: () => void }) {
  const mutation = useCreateUser();
  return (
    <WorkspaceForm
      title="Çalışma alanına üye ekle"
      submitLabel="Üye ekle"
      failure="Üye eklenemedi. Tekrar deneyin."
      mutation={mutation}
      close={close}
      submit={(form) =>
        mutation.mutate(
          {
            name: String(form.get("name")).trim(),
            email: String(form.get("email")).trim(),
          },
          { onSuccess: close },
        )
      }
    >
      <label>
        Ad soyad
        <input name="name" autoComplete="name" required maxLength={100} data-initial-focus />
      </label>
      <label>
        E-posta adresi
        <input name="email" type="email" autoComplete="email" required maxLength={255} />
      </label>
    </WorkspaceForm>
  );
}

export function AddProjectMemberDialog({
  projectId,
  members,
  close,
}: {
  projectId: string;
  members: User[];
  close: () => void;
}) {
  const mutation = useAddProjectMember(projectId);
  return (
    <WorkspaceForm
      title="Projeye üye ekle"
      submitLabel="Üye ekle"
      failure="Üye projeye eklenemedi. Tekrar deneyin."
      mutation={mutation}
      close={close}
      submit={(form) =>
        mutation.mutate(
          {
            userId: String(form.get("userId")),
            role: form.get("role") === "admin" ? "admin" : "member",
          },
          { onSuccess: close },
        )
      }
    >
      <MemberSelect name="userId" label="Çalışma alanı üyesi" members={members} autofocus />
      <label>
        Proje rolü
        <select name="role" defaultValue="member">
          <option value="member">{projectRoleLabels.member}</option>
          <option value="admin">{projectRoleLabels.admin}</option>
        </select>
      </label>
    </WorkspaceForm>
  );
}
