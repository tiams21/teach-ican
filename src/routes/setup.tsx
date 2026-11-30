import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { addDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/teach/date-picker";
import { BackLink, PageHeading, Steps, SampleNotice, LoadingDemo, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { papers, type Level } from "@/lib/teach/taxonomy";
import { daysUntil } from "@/lib/teach/logic";

export const Route = createFileRoute("/setup")({ component: ExamSetup, head: () => pageMeta("Your exam", "Choose your ICAN level, paper, and exam date to begin your sample readiness check.") });
function ExamSetup() {
  const { state, update, hydrated } = useDemo();
  const navigate = useNavigate();
  if (!hydrated) return <LoadingDemo />;
  const { exam } = state;
  return <div className="page-container narrow"><Steps current={1} /><BackLink to="/" label="Back to the start" /><PageHeading eyebrow="LET'S START WITH YOU" title="Which exam are you preparing for?">Just three details. Then we'll find your starting point.</PageHeading>
    <form className="form-stack" onSubmit={event => { event.preventDefault(); update({ answers: [], history: [], practice: null, plan: [], missedWeek: false, planMessage: "" }); navigate({ to: "/check" }); }}>
      <div><label className="field-label" htmlFor="level">Your level</label><Select value={exam.level} onValueChange={value => { const level = value as Level; const firstPaper = papers[level][0]; update({ exam: { ...exam, level, paper: firstPaper } }); }}><SelectTrigger id="level" className="field-control"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(papers).map(level => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent></Select></div>
      <div><label className="field-label" htmlFor="paper">Your paper</label><Select value={exam.paper} onValueChange={paper => update({ exam: { ...exam, paper } })}><SelectTrigger id="paper" className="field-control"><SelectValue /></SelectTrigger><SelectContent>{papers[exam.level].map(paper => <SelectItem key={paper} value={paper}>{paper}</SelectItem>)}</SelectContent></Select></div>
      <div><label className="field-label">Your exam date</label><DatePicker value={exam.date} minDate={addDays(new Date(), 1)} onChange={date => update({ exam: { ...exam, date } })} /><p className="field-hint">{daysUntil(exam.date)} days to make steady progress.</p></div>
      <SampleNotice paper={exam.paper} />
      <Button variant="hero" size="lg" type="submit" disabled={daysUntil(exam.date) < 1}>Take my 20-minute check<ArrowRight /></Button>
      <p className="hero-note mt-0"><LockKeyhole size={13} />Your progress stays on this device.</p>
    </form>
  </div>;
}