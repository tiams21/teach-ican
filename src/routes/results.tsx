import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lightbulb, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Evidence, LoadingDemo, NeedCheck, PageHeading, Steps, TopicList, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { getTopicResults, readiness } from "@/lib/teach/logic";
import { diagnosticQuestions } from "@/lib/teach/questions";

export const Route = createFileRoute("/results")({ component: Results, head: () => pageMeta("Where you stand", "Your sample Taxation readiness status, topic strengths, and honest partial-coverage evidence.") });
function Results() {
  const { state, hydrated } = useDemo();
  if (!hydrated) return <LoadingDemo />;
  if (state.answers.length < diagnosticQuestions.length) return <NeedCheck />;
  const results = getTopicResults(state.answers, state.history);
  const result = readiness(results);
  return <div className="page-container narrow"><Steps current={2} /><PageHeading eyebrow="YOUR STARTING POINT" title="A little clarity goes a long way.">Here's what your answers tell us, and where to go next.</PageHeading>
    <section className="result-summary"><span className="eyebrow"><ShieldCheck size={16} />Taxation sample readiness</span><h2>{result.status}</h2><p className="text-sm leading-7 mb-4">{result.reason}</p><Evidence updated={state.history.length > 0} /></section>
    {state.exam.paper !== "Taxation" && <div className="notice mb-6"><Info /><span>This sample does not assess your selected paper, {state.exam.paper}. Your plan below uses Taxation sample topics only.</span></div>}
    <div className="flex items-center justify-between gap-3 mb-1"><h2 className="text-lg">Your topic picture</h2><span className="text-xs text-muted-foreground">Weakest → strongest</span></div><TopicList results={results} />
    <div className="notice mt-6 mb-6"><Lightbulb /><span>You don't have to tackle everything at once. Your plan will give the topics that need you most a little more time.</span></div>
    <Button asChild variant="hero" size="lg" className="w-full"><Link to="/plan-setup">Build my study plan<ArrowRight /></Link></Button>
  </div>;
}