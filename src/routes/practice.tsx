import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, CircleHelp, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Quiz } from "@/components/teach/quiz";
import { BackLink, PageHeading, LoadingDemo, StrengthBadge, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { getPracticeQuestions } from "@/lib/teach/questions";
import { strengthFor } from "@/lib/teach/logic";
import { topicName } from "@/lib/teach/taxonomy";

export const Route = createFileRoute("/practice")({ component: Practice, head: () => pageMeta("A focused practice session", "Practise five original Taxation sample questions, then review answers and short explanations.") });
function Practice() {
  const { state, update, finishPractice, hydrated } = useDemo();
  const navigate = useNavigate();
  if (!hydrated) return <LoadingDemo />;
  const practice = state.practice;
  if (!practice) return <div className="page-container narrow empty-state"><CircleHelp className="mx-auto text-primary" size={32} /><h1>Pick up your next task.</h1><p>Your study space has one focused session ready for you.</p><Button asChild><Link to="/dashboard">My study space<ArrowRight /></Link></Button></div>;
  const questions = getPracticeQuestions(practice.topic);
  if (practice.finished) {
    const correct = questions.filter((q, i) => q.correct === practice.answers[i]).length;
    return <div className="page-container narrow"><PageHeading eyebrow="ONE SESSION, ONE STEP FORWARD" title="That's a useful bit of progress.">Let's make the learning stick.</PageHeading><div className="result-summary"><div className="flex justify-between items-center"><span className="eyebrow"><CheckCircle2 size={16} />{topicName(practice.topic)}</span><StrengthBadge strength={strengthFor(correct, questions.length)} /></div><h2>{correct} of {questions.length} correct</h2><p className="text-sm leading-7 mb-0">Your topic picture now reflects this practice session. This is still sample content, not a full exam assessment.</p></div>{state.planMessage && <div className="notice success mb-5" role="status"><Info /><span>{state.planMessage}</span></div>}<h2 className="text-lg">A quick look back</h2>{questions.map((q, i) => { const selected = practice.answers[i]; const hit = selected === q.correct; return <section key={q.id} className="review-item"><span className={`status-badge ${hit ? "strong" : "weak"}`}>{hit ? "Correct" : selected === null ? "Not sure yet" : "Keep practising"} · Question {i + 1}</span><h3>{q.prompt}</h3><div className="review-answer">{!hit && <p className="mb-2">Your answer: {selected === null || selected === undefined ? "I don't know" : q.options[selected]}</p>}<p className="font-semibold text-foreground mb-2">Correct answer: {q.options[q.correct]}</p><p>{q.explanation}</p></div></section>; })}<Button variant="hero" size="lg" className="w-full mt-7" onClick={() => { update({ practice: null }); navigate({ to: "/dashboard" }); }}>Back to my study space<ArrowRight /></Button></div>;
  }
  return <div className="page-container narrow"><BackLink to="/dashboard" label="Back to my study space" /><Quiz questions={questions} answers={practice.answers} practice onAnswer={answer => { const answers = [...practice.answers, answer]; if (answers.length === questions.length) finishPractice(answers); else update({ practice: { ...practice, answers } }); }} /></div>;
}