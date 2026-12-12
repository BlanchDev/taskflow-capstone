import { CircleAlert, LoaderCircle } from "lucide-react";
import styles from "./workspace-ui.module.scss";
import { ViewState } from "./workspace-ui.tsx";

type Resource = {
  isPending: boolean;
  isError: boolean;
  data: unknown;
  refetch: () => Promise<unknown>;
};

export function QueryState({ label, queries }: { label: string; queries: Resource[] }) {
  const failed = queries.filter((query) => query.isError && query.data === undefined);
  if (failed.length) {
    return (
      <ViewState
        icon={<CircleAlert />}
        title={`${label} yüklenemedi`}
        description="Bağlantınızı kontrol edip tekrar deneyin."
        action={
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              for (const query of failed) void query.refetch();
            }}
          >
            Tekrar dene
          </button>
        }
      />
    );
  }

  return (
    <ViewState
      busy
      icon={<LoaderCircle className={styles.spinner} />}
      title={`${label} yükleniyor…`}
      description="Çalışma alanındaki güncel veriler alınıyor."
    />
  );
}
