import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackLink, Steps, PageHeading, NeedCheck, LoadingDemo, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { dateKey, generatePlan, getTopicResults } from "@/lib/teach/logic";
import { preferredDays } from "@/lib/teach/taxonomy";

export const Route = createFileRoute("/plan-setup")({ component: PlanSetup, head: () => pageMeta("A plan that fits you", "Choose your weekly study time and preferred days for a personalised sample study plan.") });
function PlanSetup() {
  const { state, update, hydrated } = useDemo();
  const navigate = useNavigate();
  if (!hydrated) return <LoadingDemo />;
  if (state.answers.length < 12) return <NeedCheck />;
  const { preferences } = state;
  function changeHours(hours: number) { update({ preferences: { ...preferences, hours: Math.min(40, Math.max(1, hours)) } }); }
  return <div className="page-container narrow"><Steps current={3} /><BackLink to="/results" label="Back to your results" /><PageHeading eyebrow="MAKE ROOM FOR PROGRESS" title="A plan that fits your real life.">Steady beats perfect. Let's work with the time you actually have.</PageHeading>
    <form className="form-stack" onSubmit={event => { event.preventDefault(); const plan = generatePlan(getTopicResults(state.answers, state.history), preferences, state.exam.date); update({ plan, planStarted: dateKey(new Date()), missedWeek: false, planMessage: "" }); navigate({ to: "/study-plan" }); }}>
      <div><label className="field-label" htmlFor="hours">How many hours can you study each week?</label><div className="flex items-center gap-4"><Button variant="outline" size="icon" aria-label="Fewer study hours" disabled={preferences.hours <= 1} onClick={() => changeHours(preferences.hours - 1)} type="button"><Minus /></Button><input id="hours" aria-label="Study hours per week" type="number" min={1} max={40} value={preferences.hours} onChange={event => changeHours(Number(event.target.value))} className="h-12 w-20 rounded-md border border-border bg-card text-center text-lg font-semibold focus:outline-primary" /><Button variant="outline" size="icon" aria-label="More study hours" disabled={preferences.hours >= 40} onClick={() => changeHours(preferences.hours + 1)} type="button"><Plus /></Button><span className="text-sm text-muted-foreground">hours / week</span></div><p className="field-hint">A realistic starting point. You can change this later.</p></div>
      <fieldset><legend className="field-label">Which days work best for you?</legend><div className="day-chips">{preferredDays.map(day => { const selected = preferences.days.includes(day); return <Button key={day} type="button" variant={selected ? "activeChip" : "chip"} aria-pressed={selected} onClick={() => update({ preferences: { ...preferences, days: selected ? preferences.days.filter(d => d !== day) : [...preferences.days, day] } })}>{selected && <Check size={13} />}{day}</Button>; })}</div>{preferences.days.length === 0 && <p className="field-hint text-destructive">Choose at least one study day.</p>}</fieldset>
      <fieldset><legend className="field-label">How many times have you sat this paper?</legend><div className="day-chips">{(["0", "1", "2+"] as const).map(attempts => <Button key={attempts} type="button" variant={preferences.attempts === attempts ? "activeChip" : "chip"} aria-pressed={preferences.attempts === attempts} onClick={() => update({ preferences: { ...preferences, attempts } })}>{attempts === "0" ? "First attempt" : attempts === "1" ? "Once before" : "2+ times"}</Button>)}</div><p className="field-hint">No judgement. A little context helps us leave room for practice.</p></fieldset>
      <Button variant="hero" size="lg" type="submit" disabled={preferences.days.length === 0}>Create my plan<ArrowRight /></Button>
    </form>
  </div>;
}