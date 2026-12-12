import type { ProjectRole, Task, TaskPriority, TaskStatus } from "@taskflow/shared";

export const statuses = ["pending", "in_progress", "completed"] as const;
export const priorities = ["low", "medium", "high"] as const;

export const statusLabels: Record<TaskStatus, string> = {
  pending: "Yapılacak",
  in_progress: "Devam ediyor",
  completed: "Tamamlandı",
};

export const priorityLabels: Record<TaskPriority, string> = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
};

export const projectRoleLabels: Record<ProjectRole, string> = {
  owner: "Proje sahibi",
  admin: "Yönetici",
  member: "Üye",
};

const percentFormatter = new Intl.NumberFormat("tr-TR", { style: "percent" });

export function formatPercent(percent: number) {
  return percentFormatter.format(percent / 100);
}

function dateKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}

export function dateFromToday() {
  return dateKey(new Date());
}

export function dueDay(dueDate: string | null | undefined) {
  return dueDate ? dateKey(new Date(dueDate)) : "";
}

export function formatDate(
  value: string | null,
  options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) {
  if (!value) return "Son tarih yok";
  const timestamp = value.length === 10 ? `${value}T00:00:00` : value;
  return new Intl.DateTimeFormat("tr-TR", options).format(new Date(timestamp));
}

export function isOverdue(task: Task) {
  return (
    task.status !== "completed" && Boolean(task.dueDate) && dueDay(task.dueDate) < dateFromToday()
  );
}

export function progress(tasks: Task[]) {
  const done = tasks.filter((task) => task.status === "completed").length;
  return {
    done,
    total: tasks.length,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
}

const colors = ["violet", "green", "amber", "rose"] as const;

export function recordColor(id: string) {
  let hash = 0;
  for (const character of id) hash = (hash + character.charCodeAt(0)) % colors.length;
  return colors[hash];
}

export function isRecordId(value: string | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value));
}
