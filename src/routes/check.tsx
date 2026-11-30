import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { Quiz } from "@/components/teach/quiz";
import { BackLink, Steps, LoadingDemo, pageMeta } from "@/components/teach/shared";
import { useDemo } from "@/lib/teach/state";
import { diagnosticQuestions } from "@/lib/teach/questions";

export const Route = createFileRoute("/check")({ component: Diagnostic, head: () => pageMeta("Your readiness check", "Take an original 12-question Taxation sample to find your study starting point.") });
function Diagnostic() {
  const { state, update, hydrated } = useDemo();
  const navigate = useNavigate();
  if (!hydrated) return <LoadingDemo />;
  if (state.answers.length >= diagnosticQuestions.length) return <Navigate to="/results" />;
  return <div className="page-container narrow"><Steps current={2} /><BackLink to="/setup" label="Your exam details" /><Quiz questions={diagnosticQuestions} answers={state.answers} onAnswer={answer => { const answers = [...state.answers, answer]; update({ answers }); if (answers.length === diagnosticQuestions.length) navigate({ to: "/results" }); }} /></div>;
}