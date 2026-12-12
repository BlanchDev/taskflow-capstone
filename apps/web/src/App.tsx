import { Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import AppLayout from "./layouts/app-layout/app-layout.tsx";
import {
  DashboardPage,
  NotFoundPage,
  ProjectDetailsPage,
  ProjectsPage,
  SettingsPage,
  TaskDetailsPage,
  TasksPage,
  TeamPage,
} from "./pages/route-pages.tsx";

function App() {
  return (
    <>
      <Toaster position="bottom-right" theme="system" richColors closeButton duration={5000} />

      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route path="tasks" element={<TasksPage />} />

          <Route path="tasks/:taskId" element={<TaskDetailsPage />} />

          <Route path="projects" element={<ProjectsPage />} />

          <Route path="projects/:projectId" element={<ProjectDetailsPage />} />

          <Route path="team" element={<TeamPage />} />

          <Route path="settings" element={<SettingsPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
