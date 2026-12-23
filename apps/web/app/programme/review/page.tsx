import Link from "next/link";
import { generateProgrammeForReview } from "@/lib/actions/programme-review";
import { ReviewProgrammeScreen } from "@/components/programme/ReviewProgrammeScreen";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { EXERCISES } from "@buff-not-bored/domain";

export default async function ReviewProgrammePage() {
  const result = await generateProgrammeForReview();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Your programme" subtitle={result.ok ? "Generated from your fitness profile" : undefined} />
      {result.ok ? (
        <ReviewProgrammeScreen programme={result.programme} exerciseNames={Object.fromEntries(EXERCISES.map((exercise) => [exercise.id, exercise.name]))} />
      ) : (
        <Card className="p-6">
          <p className="text-sm text-slate-600">{result.error}</p>
          {result.pregnancyBlocked && (
            <Link href="/settings/needs" className="mt-2 inline-block text-sm font-semibold text-accent-600">
              Change your answer
            </Link>
          )}
        </Card>
      )}
    </div>
  );
}
