import { useState } from "react";
import { ArrowRight, Check, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { topicName } from "@/lib/teach/taxonomy";
import type { Answer } from "@/lib/teach/logic";
import type { Question } from "@/lib/teach/questions";

export function Quiz({ questions, answers, onAnswer, practice = false }: { questions: Question[]; answers: Answer[]; onAnswer: (answer: Answer) => void; practice?: boolean }) {
  const [selected, setSelected] = useState<Answer | undefined>(undefined);
  const index = answers.length;
  const question = questions[index];
  if (!question) return null;
  return <>
    <div className="question-progress"><span>Question <strong className="text-foreground">{index + 1}</strong> of {questions.length}</span><span>{practice ? "Topic practice" : "Your readiness check"}</span></div>
    <div className="progress-track"><progress aria-label="Questions answered" value={index} max={questions.length} /></div>
    <div className="question-tags"><span className="tag">{topicName(question.topic)}</span><span className="tag neutral capitalize">{question.skill}</span><span className="tag neutral">Sample question</span></div>
    <h1 className="question-title">{question.prompt}</h1>
    <div className="answer-list" aria-label="Answer options">{question.options.map((option, i) => <Button key={i} variant={selected === i ? "selected" : "answer"} size="answer" aria-pressed={selected === i} onClick={() => setSelected(i)}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span className="flex-1">{option}</span>{selected === i && <Check />}</Button>)}<Button variant={selected === null ? "selected" : "ghost"} className="justify-start gap-3 text-muted-foreground min-h-12" aria-pressed={selected === null} onClick={() => setSelected(null)}><CircleHelp />I don't know{selected === null && <Check className="ml-auto" />}</Button></div>
    <div className="question-actions"><span className="text-xs text-muted-foreground self-center">{practice ? "Answers explained at the end." : "No pressure. An honest answer helps."}</span><Button size="lg" disabled={selected === undefined} onClick={() => { if (selected !== undefined) { onAnswer(selected); setSelected(undefined); } }}>{index === questions.length - 1 ? practice ? "Finish practice" : "See my results" : "Continue"}<ArrowRight /></Button></div>
  </>;
}