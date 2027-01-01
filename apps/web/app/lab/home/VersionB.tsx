"use client";

import Link from "next/link";
import { useState } from "react";
import { LabButton } from "@/components/ui/lab/LabButton";
import { summariseCheckIn, type FakeHomeData } from "./data";

/**
 * Version B — the check-in conversation leads into today's session
 * (prototypes branch, /lab only). Structurally a chat: the app asks one
 * question at a time with tappable options, answering reveals the app's
 * next line, and it ends in the app's own read of today's session, then
 * the one button to start it. Where there's nothing to ask (already
 * checked in, or no check-in due yet), it's a plain recap instead of a
 * question — but every "ask" step here is a real tap, not a pre-filled
 * transcript, since that back-and-forth is version B's whole idea.
 */
type Step =
  | { kind: "say"; text: string; from?: "app" | "you" }
  | { kind: "ask"; prompt: string; options: string[] };

export function VersionB({ data }: { data: FakeHomeData }) {
  const { steps, cta } = scriptFor(data);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const visible: { step: Step; index: number; answer?: string }[] = [];
  let allAnswered = true;
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!step) break;
    visible.push({ step, index: i, answer: answers[i] });
    if (step.kind === "ask" && answers[i] === undefined) {
      allAnswered = false;
      break;
    }
  }

  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <p className="text-center font-headline text-sm font-bold uppercase tracking-widest text-secondary">Buff, Not Bored</p>
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-y-auto pb-2">
        {visible.map(({ step, index, answer }) => (
          <div key={index} className="flex flex-col gap-2">
            <Bubble from={step.kind === "say" ? (step.from ?? "app") : "app"}>
              {step.kind === "say" ? step.text : step.prompt}
            </Bubble>
            {step.kind === "ask" &&
              (answer !== undefined ? (
                <Bubble from="you">{answer}</Bubble>
              ) : (
                <div className="flex flex-wrap justify-end gap-2">
                  {step.options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, [index]: option }))}
                      className="rounded-full border border-border bg-page px-3 py-1.5 text-sm font-semibold text-text hover:bg-card"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ))}
          </div>
        ))}
      </div>
      {allAnswered &&
        (cta.href ? (
          <Link href={cta.href}>
            <LabButton size="lg" className="w-full">
              {cta.label}
            </LabButton>
          </Link>
        ) : (
          <LabButton size="lg" className="w-full">
            {cta.label}
          </LabButton>
        ))}
    </div>
  );
}

function Bubble({ from, children }: { from: "app" | "you"; children: string }) {
  return (
    <div
      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
        from === "app" ? "self-start bg-card text-text" : "self-end bg-card-raised text-text"
      }`}
    >
      {children}
    </div>
  );
}

function scriptFor(data: FakeHomeData): { steps: Step[]; cta: { label: string; href?: string } } {
  const sessionLine = `Today's ${data.session.focus} — ${data.session.exerciseCount} exercises, ${data.session.setCount} sets.`;

  switch (data.situation) {
    case "new":
      return {
        steps: [{ kind: "say", text: "Hey! Let's get to know your training so I can build you a programme." }],
        cta: { label: "Get started" },
      };
    case "setup_paused":
      return {
        steps: [
          { kind: "say", text: "Welcome back — you were partway through setting up your training." },
          {
            kind: "say",
            text: `You stopped at question ${data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.number : 1} of ${data.setupProgress && data.setupProgress !== "nearly_done" ? data.setupProgress.of : 1}. Want to pick it back up?`,
          },
        ],
        cta: { label: "Carry on" },
      };
    case "checkin_due":
      return {
        steps: [
          { kind: "ask", prompt: "How did you sleep?", options: ["Slept well", "Slept okay", "Slept poorly"] },
          { kind: "ask", prompt: "How's your energy?", options: ["High energy", "Medium energy", "Low energy"] },
          { kind: "ask", prompt: "How sore are you?", options: ["No soreness", "A little sore", "Pretty sore"] },
          { kind: "say", text: `Thanks. ${sessionLine}` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
    case "workout_ready": {
      const summary = data.checkInAnswers ? summariseCheckIn(data.checkInAnswers) : "";
      return {
        steps: [
          { kind: "say", text: summary, from: "you" },
          { kind: "say", text: `Good to know. ${sessionLine}` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
    }
    case "rest_day":
      return {
        steps: [
          { kind: "ask", prompt: "How are you feeling today?", options: ["Good", "Okay", "Tired"] },
          { kind: "say", text: "Good to hear. Today's a scheduled rest day — nothing to log." },
        ],
        cta: { label: "Light stretch (optional)", href: "/lab/home/workout" },
      };
    case "workout_done":
      return {
        steps: [
          { kind: "say", text: "Nice, you're done for today." },
          { kind: "say", text: "Next up is Friday's session, whenever you're ready for a preview." },
        ],
        cta: { label: "Preview next session", href: "/lab/home/workout" },
      };
    case "returning_after_gap":
      return {
        steps: [
          { kind: "say", text: "Welcome back! It's been a couple of weeks — no catching up needed." },
          { kind: "ask", prompt: "How are you feeling about easing back in?", options: ["Ready to go", "A bit nervous", "Not sure yet"] },
          { kind: "say", text: `Let's keep it straightforward: ${data.session.focus}.` },
        ],
        cta: { label: "Start", href: "/lab/home/workout" },
      };
  }
}
