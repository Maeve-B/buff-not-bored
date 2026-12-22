import Link from "next/link";
import { WORKOUT_CATEGORIES, workoutTilesFor } from "@/lib/workout-categories";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

/**
 * The Workouts tab (Figma: red post-it on node 18:11), as category tiles —
 * proposed, not designed (no mockup yet). Categories are a placeholder
 * grouping of the app's own built-in workouts, not whatever's in your
 * active programme right now: Strength and Home already show that.
 * Tapping a tile opens that category's list; tapping a workout there opens
 * the exact same workout you'd get from Strength or Circuit. Each tile
 * reserves a plain placeholder image area for Maeve's own illustrations.
 */
export default function WorkoutsPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Workouts" subtitle="Pick a category to see its workouts" />

      <div className="grid grid-cols-2 gap-3">
        {WORKOUT_CATEGORIES.map((category) => {
          const count = workoutTilesFor(category.id).length;
          return (
            <Link key={category.id} href={`/workouts/category/${category.id}`}>
              <Card className="flex flex-col gap-2 overflow-hidden p-0 active:bg-slate-50">
                <div aria-hidden className="flex h-20 items-center justify-center bg-slate-100 text-slate-300">
                  <span className="text-3xl">🖼️</span>
                </div>
                <div className="flex flex-col gap-1 p-4 pt-1">
                  <span className="text-lg font-bold text-slate-900">{category.name}</span>
                  <span className="text-sm text-slate-500">
                    {count} workout{count === 1 ? "" : "s"}
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
