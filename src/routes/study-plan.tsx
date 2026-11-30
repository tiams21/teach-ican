import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, SlidersHorizontal, Info } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { PlanList } from "@/components/teach/plan-list";
import { BackLink, NeedCheck, LoadingDemo, PageHeading, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { getTopicResults, hoursWarning } from "@/lib/teach/logic";

export const Route = createFileRoute("/study-plan")({ component: StudyPlan, head: () => pageMeta("Your weekly study plan", "An editable weekly Taxation sample plan that prioritises weak topics and protects final-week practice.") });
function StudyPlan() {
  const { state, hydrated } = useDemo();
  if (!hydrated) return <LoadingDemo />;
  if (state.answers.length < 12) return <NeedCheck />;
  const warning = hoursWarning(getTopicResults(state.answers, state.history), state.preferences, state.plan);
  return <div className="page-container narrow"><BackLink to="/dashboard" label="My study space" /><PageHeading eyebrow="YOUR NEXT STEPS, IN ORDER" title="Small sessions. Steady progress.">{state.preferences.hours} hours a week · {state.preferences.days.join(", ")} · Until {format(parseISO(state.exam.date), "d MMM yyyy")}</PageHeading>
    <div className="notice mb-5"><CalendarDays /><span>Your weaker sample topics get more time. Stronger topics stay in review, with room for timed practice in the final week.</span></div>
    {warning && <div className="notice warning mb-5" role="status"><Info /><span>{warning}</span></div>}
    {state.planMessage && <div className="notice success mb-5" role="status"><Info /><span>{state.planMessage}</span></div>}
    <div className="flex items-center justify-between"><h2 className="text-base">Your weekly plan</h2><Button asChild variant="ghost" size="sm" className="text-primary"><Link to="/plan-setup"><SlidersHorizontal />Study preferences</Link></Button></div>
    <PlanList />
    <div className="mt-8"><Button asChild variant="hero" size="lg" className="w-full"><Link to="/dashboard">Go to my study space<ArrowRight /></Link></Button></div>
  </div>;
}