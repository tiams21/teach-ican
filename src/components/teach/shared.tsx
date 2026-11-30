import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { BookOpen, RotateCcw, Check, ArrowLeft, ShieldCheck, ArrowRight, Info } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from "@/components/ui/dialog";
import { useDemo } from "@/lib/teach/state";
import { evidence, topics, type Strength } from "@/lib/teach/taxonomy";
import type { TopicResult } from "@/lib/teach/logic";

export function AppShell({ children }: { children: ReactNode }) {
  const { state, reset } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const hasPlan = state.plan.length > 0;
  return <div className="app-shell">
    <header className="site-header">
      <Link to={hasPlan ? "/dashboard" : "/"} className="brand" aria-label="Teach ICAN home">
        <span className="brand-mark"><BookOpen size={22} strokeWidth={1.8} /></span>
        <span>Teach <span className="text-primary">ICAN</span><span className="text-brand-soft">.</span></span>
      </Link>
      <div className="header-meta">
        {hasPlan && <nav className="dashboard-nav" aria-label="Main navigation"><Link to="/dashboard" className={location.pathname === "/dashboard" ? "active" : ""}>My home</Link><Link to="/study-plan" className={location.pathname === "/study-plan" ? "active" : ""}>Study plan</Link></nav>}
        {!hasPlan && <span className="prototype-label">CANDIDATE DEMO</span>}
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setConfirmReset(true)}><RotateCcw size={13} /><span>Reset demo</span></Button>
      </div>
    </header>
    <main className="flex-1">{children}</main>
    <footer className="site-footer"><div className="footer-inner"><span className="footer-brand">A little clarity. A better study day.</span><span>Teach ICAN is an independent study tool and is not affiliated with or endorsed by ICAN.</span></div></footer>
    <Dialog open={confirmReset} onOpenChange={setConfirmReset}><DialogContent className="max-w-[calc(100%-32px)] sm:max-w-md rounded-lg"><DialogHeader><DialogTitle>Start a fresh demo?</DialogTitle><DialogDescription>This clears your answers, practice progress, and study plan on this device.</DialogDescription></DialogHeader><div className="flex justify-end gap-2 mt-3"><Button variant="outline" onClick={() => setConfirmReset(false)}>Keep my progress</Button><Button onClick={() => { reset(); setConfirmReset(false); navigate({ to: "/" }); }}>Reset demo</Button></div></DialogContent></Dialog>
  </div>;
}
export function PageHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children && <p>{children}</p>}</div>;
}
export function Steps({ current }: { current: number }) {
  return <div className="stepper" aria-label={`Step ${current} of 3`}>{["Your exam", "Your check", "Your plan"].map((name, i) => <div key={name} className="contents">{i > 0 && <div className="step-line" />}<div className={`step ${i + 1 === current ? "active" : i + 1 < current ? "complete" : ""}`}><span className="step-circle">{i + 1 < current ? <Check size={13} /> : i + 1}</span>{name}</div></div>)}</div>;
}
export function BackLink({ to, label = "Back" }: { to: "/" | "/setup" | "/results" | "/dashboard" | "/plan-setup"; label?: string }) {
  return <Link to={to} className="back-link"><ArrowLeft size={14} />{label}</Link>;
}
export function StrengthBadge({ strength }: { strength: Strength }) { return <span className={`status-badge ${strength.toLowerCase()}`}><span className="size-1.5 rounded-full bg-current" />{strength}</span>; }
export function Evidence({ updated = false }: { updated?: boolean }) {
  return <div className="evidence"><span>{evidence}</span>{updated && <span> · Updated with your latest practice</span>}<p className="mt-1 mb-0">A partial Taxation sample, not a full syllabus assessment.</p></div>;
}
export function TopicList({ results }: { results: TopicResult[] }) {
  return <div>{results.map(result => <div key={result.topic} className="topic-row"><div className="min-w-0"><div className="topic-name">{topics.find(t => t.id === result.topic)?.name}</div><div className="skill-breakdown">{Object.entries(result.skills).map(([skill, score]) => <span key={skill}>{skill.charAt(0).toUpperCase() + skill.slice(1)}: {score.correct}/{score.total}</span>)}</div></div><StrengthBadge strength={result.strength} /></div>)}</div>;
}
export function NeedCheck() {
  return <div className="page-container narrow empty-state"><BookOpen className="mx-auto text-primary" size={36} /><h1>Let's start with a quick check.</h1><p>Your results and plan will appear here once you've answered the sample questions.</p><Button asChild size="lg"><Link to="/setup">Check my readiness<ArrowRight /></Link></Button></div>;
}
export function LoadingDemo() { return <div className="page-container narrow"><p className="text-muted-foreground text-sm">Opening your study space…</p></div>; }
export function SampleNotice({ paper }: { paper: string }) { return <div className="notice"><Info /> <div><strong>Original sample questions.</strong> {paper !== "Taxation" ? `You've selected ${paper}. This demo only checks Taxation, so the results aren't a readiness assessment for your selected paper.` : "This demo checks six Taxation topics. It does not cover the full syllabus or use real ICAN past questions."}</div></div>; }
export function PrivacyNote() { return <p className="hero-note"><ShieldCheck size={14} />No sign-up. Just an honest starting point.</p>; }
export function pageMeta(title: string, description: string) {
  return { meta: [{ title: `${title} | Teach ICAN` }, { name: "description", content: description }, { property: "og:title", content: `${title} | Teach ICAN` }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
}