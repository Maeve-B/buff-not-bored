import { EXERCISES } from "@buff-not-bored/domain";
import { loadActiveProgramme } from "@/lib/actions/strength-programme";
import { ProgrammesScreen } from "@/components/ProgrammesScreen";
import { PageHeader } from "@/components/ui/PageHeader";

export default async function ProgrammesPage() {
  const programme = await loadActiveProgramme();
  const exerciseNames = Object.fromEntries(EXERCISES.map((exercise) => [exercise.id, exercise.name]));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Programmes" subtitle="Your active programme" />
      <ProgrammesScreen programme={programme} exerciseNames={exerciseNames} />
    </div>
  );
}
