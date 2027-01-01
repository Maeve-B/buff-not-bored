import Link from "next/link";
import { LabButton } from "@/components/ui/lab/LabButton";
import { summariseCheckIn, type FakeHomeData } from "./data";

/**
 * Version B — the check-in conversation leads into today's session
 * (prototypes branch, /lab only). Structurally a chat: a run of bubbles
 * (app asks, you answer) that ends with the app's own read of today's
 * session, then the one button to start it. Every situation is framed as
 * a short conversation, not a card of facts — that's what's different
 * from A and C, not just the colours.
 */
type Bubble = { from: "app" | "you"; text: string };

export function VersionB({ data }: { data: FakeHomeData }) {
  const { bubbles, cta } = scriptFor(data);

  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <p className="text-center font-headline text-sm font-bold uppercase tracking-widest text-secondary">Buff, Not Bored</p>
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-y-auto pb-2">
        {bubbles.map((b, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
              b.from === "app" ? "self-start bg-card text-text" : "self-end bg-card-raised text-text"
            }`}
          >
            {b.text}
          </div>
        ))}
      </div>
      {cta.href ? (
        <Link href={cta.href}>
          <LabButton size="lg" className="w-full">
            {cta.label}
          </LabButton>
        </Link>
      ) : (
        <LabButton size="lg" className="w-full">
          {cta.label}
        </LabButton>
      )}
    </div>
  );
}

function scriptFor(data: FakeHomeData): { bubbles: Bubble[]; cta: { label: string; href?: string } } {
  switch (data.situation) {
    case "new":
      return {
        bubbles: [{ from: "app", text: "Hey! Let's get to know your training so I can build you a programme." }],
        cta: { label: "Get started" },
      };
    case "setup_paused":
      return {
        bubbles: [
          { from: "app", text: "Welcome back — you were partway through setting up your training." },
          { from: "app", text: `You stopped at question ${data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.number : 1} of ${data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.of : 1}. Want to pick it back up?` },
        ],
        cta: { label: "Carry on" },
      };
    case "checkin_due":
      return {
        bubbles: [
          { from: "app", text: "How did you sleep?" },
          { from: "you", text: "Okay" },
          { from: "app", text: "How's your energy?" },
          { from: "you", text: "Medium" },
          { from: "app", text: "How sore are you?" },
          { from: "you", text: "A little" },
          { from: "app", text: `Thanks. Today's ${data.session.focus} — ${data.session.exerciseCount} exercises, ${data.session.setCount} sets.` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
    case "workout_ready": {
      const summary = data.checkInAnswers ? summariseCheckIn(data.checkInAnswers) : "";
      return {
        bubbles: [
          { from: "you", text: summary },
          { from: "app", text: `Good to know. Today's ${data.session.focus} — ${data.session.exerciseCount} exercises, ${data.session.setCount} sets.` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
    }
    case "rest_day":
      return {
        bubbles: [
          { from: "app", text: "How are you feeling today?" },
          { from: "you", text: data.checkInAnswers ? summariseCheckIn(data.checkInAnswers) : "Good" },
          { from: "app", text: "Good to hear. Today's a scheduled rest day — nothing to log." },
        ],
        cta: { label: "Light stretch (optional)", href: "/lab/home/workout" },
      };
    case "workout_done":
      return {
        bubbles: [
          { from: "app", text: "Nice, you're done for today." },
          { from: "app", text: "Next up is Friday's session, whenever you're ready for a preview." },
        ],
        cta: { label: "Preview next session", href: "/lab/home/workout" },
      };
    case "returning_after_gap":
      return {
        bubbles: [
          { from: "app", text: "Welcome back! It's been a couple of weeks — no catching up needed." },
          { from: "app", text: "How are you feeling about easing back in?" },
          { from: "you", text: "Ready to go" },
          { from: "app", text: `Let's keep it straightforward: ${data.session.focus}.` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
  }
}
