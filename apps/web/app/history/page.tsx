import { HistoryList } from "@/components/HistoryList";
import { loadWorkoutHistory } from "@/lib/actions/history";

// Your history is read from the database on every visit, never baked in at build time.
export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const persisted = await loadWorkoutHistory();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-slate-900">History</h1>
      <HistoryList persisted={persisted} />
    </div>
  );
}
