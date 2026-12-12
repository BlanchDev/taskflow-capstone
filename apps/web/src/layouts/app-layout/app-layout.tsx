import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { Dialog } from "../../components/dialog/dialog.tsx";
import { TaskDialog } from "../../components/task-dialog/task-dialog.tsx";
import styles from "./app-layout.module.scss";
import AppHeader from "./components/app-header/app-header.tsx";
import AppLeftBar from "./components/app-leftbar/app-leftbar.tsx";
import { type TaskDialogState, WorkspaceContext } from "./workspace-context.ts";

function AppLayout() {
  const [taskDialog, setTaskDialog] = useState<TaskDialogState>();
  const [navigationKey, setNavigationKey] = useState<string>();
  const location = useLocation();
  const navigate = useNavigate();
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    if (location.hash || location.state?.focusSearch) return;
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location.hash, location.pathname, location.state]);

  return (
    <WorkspaceContext.Provider
      value={{
        openCreate: (projectId) => setTaskDialog({ kind: "create", projectId }),
        openEdit: (task) => setTaskDialog({ kind: "edit", task }),
        openDelete: (task) => setTaskDialog({ kind: "delete", task }),
      }}
    >
      <a className={styles.skip} href="#main-content">
        İçeriğe geç
      </a>
      <div className={styles.layout}>
        <aside className={styles.desktopSidebar}>
          <AppLeftBar />
        </aside>
        <div className={styles.body}>
          <AppHeader openNavigation={() => setNavigationKey(location.key)} />
          <main id="main-content" className={styles.main} tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
      {navigationKey === location.key && (
        <Dialog drawer title="Gezinme menüsü" onClose={() => setNavigationKey(undefined)}>
          <AppLeftBar onNavigate={() => setNavigationKey(undefined)} />
        </Dialog>
      )}
      {taskDialog && (
        <TaskDialog
          state={taskDialog}
          close={() => setTaskDialog(undefined)}
          created={(task) => {
            setTaskDialog(undefined);
            navigate(`/tasks/${task.id}`);
          }}
          deleted={() => {
            setTaskDialog(undefined);
            navigate("/tasks", { replace: true });
          }}
        />
      )}
    </WorkspaceContext.Provider>
  );
}

export default AppLayout;
