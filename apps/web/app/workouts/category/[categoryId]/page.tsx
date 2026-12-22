import Link from "next/link";
import { notFound } from "next/navigation";
import { WORKOUT_CATEGORIES, workoutTilesFor } from "@/lib/workout-categories";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";

function IntensityStars({ intensity }: { intensity: 1 | 2 | 3 }) {
  return (
    <span aria-label={`Intensity ${intensity} of 3`} className="text-amber-500">
      {"★".repeat(intensity)}
      <span className="text-slate-300">{"★".repeat(3 - intensity)}</span>
    </span>
  );
}

export default async function WorkoutCategoryPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  const category = WORKOUT_CATEGORIES.find((candidate) => candidate.id === categoryId);
  if (!category) notFound();

  const tiles = workoutTilesFor(categoryId);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/workouts" className="text-sm font-semibold text-accent-600">
        ‹ Workouts
      </Link>
      <PageHeader title={category.name} />

      {tiles.length === 0 ? (
        <Card className="p-4 text-sm text-slate-500">No workouts in this category yet.</Card>
      ) : (
        <div className="flex flex-col gap-3">
          {tiles.map((tile) => (
            <Link key={tile.key} href={tile.href}>
              <Card className="flex flex-col gap-2 p-4 active:bg-slate-50">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-slate-800">{tile.label}</span>
                  <IntensityStars intensity={tile.intensity} />
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-500">
                  <span>~{tile.approxMinutes} min</span>
                  <span>
                    {tile.exerciseCount} exercise{tile.exerciseCount === 1 ? "" : "s"}
                  </span>
                  <span>{tile.equipment}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
