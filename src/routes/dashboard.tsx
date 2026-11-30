import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, Clock3, CalendarDays, Info, ShieldCheck, TrendingUp, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Evidence, TopicList, NeedCheck, LoadingDemo, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { topics, topicName } from "@/lib/teach/taxonomy";
import { daysUntil, getTopicResults, readiness, weeklyPace, formatHours, recommendation } from "@/lib/teach/logic";

export const Route = createFileRoute("/dashboard")({ component: Dashboard, head: () => pageMeta("Your study space", "Your ICAN countdown, readiness evidence, study pace, and one recommended task for today.") });
function Dashboard() {
  const { state, hydrated, startPractice, simulateMissedWeek, update } = useDemo();
  const navigate = useNavigate();
  const [tab, setTab] = useState("Where I stand");
  if (!hydrated) return <LoadingDemo />;
  if (state.answers.length < 12) return <NeedCheck />;
  const results = getTopicResults(state.answers, state.history);
  const status = readiness(results);
  const pace = weeklyPace(state.plan, state.missedWeek);
  const task = recommendation(state.plan, results);
  const taskResult = results.find(t => t.topic === task?.topic);
  const weak = results.filter(t => t.strength === "Weak");
  const strong = results.filter(t => t.strength === "Strong");
  let reason = taskResult?.strength === "Weak" ? "One of your weakest topics. A focused session here will help close the gap." : taskResult?.strength === "Developing" ? "You're building confidence here. A little more practice will help it stick." : "A topic you know well. A short review will keep it fresh.";
  if (taskResult?.lastPractised) reason += ` Last practised ${format(new Date(`${taskResult.lastPractised}T12:00:00`), "d MMM")}.`;
  else reason += " You haven't practised it in this demo yet.";
  return <div className="page-container">
    <div className="dashboard-heading"><div><span className="eyebrow">YOUR STUDY SPACE</span><h1><span>{daysUntil(state.exam.date)} days</span> to {state.exam.paper}</h1><p>{format(new Date(), "EEEE, d MMMM")} · A little progress is still progress.</p></div><Button asChild variant="outline"><Link to="/study-plan"><CalendarDays />My study plan<ArrowUpRight /></Link></Button></div>
    {state.planMessage && <div className="notice success mb-5" role="status"><Info /><span className="flex-1">{state.planMessage}</span><Button variant="ghost" size="icon" aria-label="Dismiss plan update" onClick={() => update({ planMessage: "" })}><Check /></Button></div>}
    {state.exam.paper !== "Taxation" && <div className="notice mb-5"><Info /><span>Readiness and practice below are for the Taxation sample, not your selected {state.exam.paper} paper.</span></div>}
    <div className="dashboard-grid"><section className="panel readiness-card"><h2 className="panel-title"><ShieldCheck size={17} />Taxation sample readiness</h2><h2>{status.status}</h2><Evidence updated={state.history.length > 0} /></section><section className="panel"><h2 className="panel-title"><TrendingUp size={17} />On track?</h2><div className={`pace-title ${pace.status === "Behind" ? "text-destructive" : pace.status === "Slightly behind" ? "text-warning" : "text-success"}`}>{pace.status}</div><p className="text-sm text-muted-foreground mb-4"><strong className="text-foreground">{formatHours(pace.completed)}</strong> of {formatHours(pace.planned)} hours done this week</p><div className="progress-track"><progress aria-label="This week's study time" value={pace.completed} max={Math.max(pace.planned, 1)} /></div></section></div>
    <section className="panel today-panel"><div className="today-top"><h2 className="panel-title mb-0"><span className="size-2 rounded-full bg-primary" />Today</h2>{task && <span className="tag neutral inline-flex items-center gap-1.5"><Clock3 size={12} />{task.minutes} min</span>}</div><div className="today-body"><div><h2>{task ? `${topicName(task.topic)}: ${task.kind === "review" ? "keep it fresh" : task.kind === "timed" ? "put it into practice" : "close the gaps"}` : "You've cleared your planned tasks."}</h2><p className="today-reason">{task ? reason : "Take a breath, or update your study days to make a fresh plan."}</p></div>{task ? <Button variant="hero" size="lg" className="min-w-32" onClick={() => { startPractice(task); navigate({ to: "/practice" }); }}>Start<ArrowRight /></Button> : <Button asChild variant="outline"><Link to="/plan-setup">Update my plan<ArrowRight /></Link></Button>}</div></section>
    <div className="tabs-row" role="tablist" aria-label="Study insights">{["Where I stand", "What I know", "Weak spots"].map(name => <Button key={name} role="tab" id={`tab-${name.replaceAll(" ", "-")}`} aria-selected={tab === name} aria-controls="study-insights" variant="ghost" onClick={() => setTab(name)}>{name}</Button>)}</div>
    <section id="study-insights" role="tabpanel" aria-labelledby={`tab-${tab.replaceAll(" ", "-")}`} className="tab-body">
      {tab === "Where I stand" && <><h3>Your topic picture</h3><p className="text-sm text-muted-foreground leading-7">{status.reason}</p><TopicList results={results} /></>}
      {tab === "What I know" && <><h3>{strong.length ? "Your strong foundations" : "Your foundations are still growing"}</h3>{strong.length ? <TopicList results={strong} /> : <p className="text-sm text-muted-foreground leading-7">No topic is marked Strong yet. That is a starting point, not a verdict. Practice gives you another chance to show what you know.</p>}<div className="notice mt-6"><BookOpen /><span>Not checked yet: {topics.slice(6).map(t => t.name).join(", ")}. These eight demo topics are not included in your readiness signal or plan.</span></div></>}
      {tab === "Weak spots" && <><h3>{weak.length ? "A little extra attention here" : "No weak topics in this sample"}</h3>{weak.length ? <TopicList results={weak} /> : <p className="text-sm text-muted-foreground leading-7">Keep reviewing Developing topics and check the uncovered syllabus before exam day.</p>}<Button asChild variant="link" className="px-0 mt-3"><Link to="/study-plan">See where these fit in your plan<ChevronRight /></Link></Button></>}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"><p className="text-xs text-muted-foreground">Your pace and your readiness are two different things.</p><Button variant="ghost" size="sm" className="text-muted-foreground" disabled={state.missedWeek} onClick={simulateMissedWeek}><RotateCcw size={13} />{state.missedWeek ? "Missed week simulated" : "Simulate a missed week"}</Button></div>
  </div>;
}