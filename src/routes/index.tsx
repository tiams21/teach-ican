import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, ClipboardCheck, ChartNoAxesCombined, CalendarCheck2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrivacyNote, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  component: Index,
  head: () => pageMeta("A clearer path to your ICAN exam", "Know if you're ready for your ICAN exam, and exactly what to do today to get there."),
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  const { state, hydrated } = useDemo();
  const returning = hydrated && state.plan.length > 0;
  return <>
    <section className="hero">
      <div className="eyebrow"><Sparkles size={14} />A clearer path to exam day</div>
      <h1>Know if you're ready for your <span>ICAN exam,</span> and exactly what to do today to get there.</h1>
      <p className="hero-subtitle">Less second-guessing. More purposeful studying.<br className="hidden sm:block" /> Start where you are. Take your next step with confidence.</p>
      <Button asChild variant="hero" size="lg" className="min-w-60"><Link to={returning ? "/dashboard" : "/setup"}>{returning ? "Back to my study space" : "Check my readiness"}<ArrowRight size={18} /></Link></Button>
      <PrivacyNote />
    </section>
    <section className="journey" aria-label="Your study journey">
      <div className="journey-title">A small check today. A clearer plan for tomorrow.</div>
      <div className="journey-grid">
        <div className="journey-item"><div className="journey-icon"><ClipboardCheck size={21} /></div><span className="journey-number">01</span><h3>A quick, honest check</h3><p>12 original questions. A little space to see what you know.</p></div>
        <div className="journey-item"><div className="journey-icon"><ChartNoAxesCombined size={21} /></div><span className="journey-number">02</span><h3>Know where you stand</h3><p>See your strengths and the topics that need a little more attention.</p></div>
        <div className="journey-item"><div className="journey-icon"><CalendarCheck2 size={21} /></div><span className="journey-number">03</span><h3>One clear next step</h3><p>A study plan that fits your time. One useful task for today.</p></div>
      </div>
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-8"><Check size={13} />Built around your exam. And your real life.</div>
    </section>
  </>;
}
