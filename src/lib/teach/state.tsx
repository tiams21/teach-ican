import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { addDays } from "date-fns";
import { dateKey, generatePlan, getTopicResults, recommendation, type Answer, type PracticeRecord, type Preferences, type Task } from "./logic";
import { getPracticeQuestions } from "./questions";
import { topicName, type Level, type TopicId } from "./taxonomy";

export interface DemoState {
  version: 1;
  exam: { level: Level; paper: string; date: string };
  answers: Answer[];
  preferences: Preferences;
  plan: Task[];
  planStarted: string;
  history: PracticeRecord[];
  practice: { topic: TopicId; answers: Answer[]; taskId: string | null; finished: boolean } | null;
  missedWeek: boolean;
  planMessage: string;
}
export function initialState(): DemoState {
  return { version: 1, exam: { level: "Skills", paper: "Taxation", date: dateKey(addDays(new Date(), 56)) }, answers: [], preferences: { hours: 6, days: ["Mon", "Wed", "Sat"], attempts: "0" }, plan: [], planStarted: dateKey(new Date()), history: [], practice: null, missedWeek: false, planMessage: "" };
}
const STORAGE_KEY = "teach-ican-demo-v1";
interface DemoContextValue {
  state: DemoState; hydrated: boolean;
  update: (change: Partial<DemoState> | ((current: DemoState) => DemoState)) => void;
  reset: () => void;
  startPractice: (task: Task) => void;
  finishPractice: (answers: Answer[]) => void;
  simulateMissedWeek: () => void;
}
const DemoContext = createContext<DemoContextValue | null>(null);

// A small storage boundary keeps the prototype local and replaceable by a future account store.
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved && typeof saved === "object" && "version" in saved && saved.version === 1 && "exam" in saved && "answers" in saved && "plan" in saved && "history" in saved) {
        setState({ ...initialState(), ...saved } as DemoState);
      }
    } catch { /* Unavailable or old storage starts a fresh, usable demo. */ }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Demo still works if browser storage is blocked. */ }
  }, [state, hydrated]);
  function update(change: Partial<DemoState> | ((current: DemoState) => DemoState)) {
    setState(current => typeof change === "function" ? change(current) : { ...current, ...change });
  }
  function reset() { setState(initialState()); }
  function startPractice(task: Task) { update({ practice: { topic: task.topic, taskId: task.id, answers: [], finished: false } }); }
  function finishPractice(answers: Answer[]) {
    setState(current => {
      if (!current.practice || current.practice.finished) return current;
      const questions = getPracticeQuestions(current.practice.topic);
      if (answers.length !== questions.length) return current;
      const before = getTopicResults(current.answers, current.history);
      const record: PracticeRecord = { topic: current.practice.topic, answers, questions, date: dateKey(new Date()) };
      const history = [...current.history, record];
      const after = getTopicResults(current.answers, history);
      const oldStrength = before.find(t => t.topic === record.topic)?.strength;
      const newStrength = after.find(t => t.topic === record.topic)?.strength;
      let plan = current.plan.map(t => t.id === current.practice?.taskId ? { ...t, date: dateKey(new Date()), done: true } : t);
      let planMessage = "";
      if (oldStrength !== newStrength) {
        const tomorrow = addDays(new Date(), 1);
        const tomorrowKey = dateKey(tomorrow);
        const preserved = plan.filter(t => t.done || t.date < tomorrowKey);
        const regenerated = generatePlan(after, current.preferences, current.exam.date, tomorrow).filter(t => !preserved.some(p => p.date === t.date && p.topic === t.topic && p.done));
        plan = [...preserved, ...regenerated].sort((a, b) => a.date.localeCompare(b.date));
        const next = recommendation(regenerated, after, tomorrow);
        planMessage = `We changed your plan because: ${topicName(record.topic)} moved from ${oldStrength} to ${newStrength}. ${next ? `Your next study day now focuses on ${topicName(next.topic)}.` : "You've reached the end of your scheduled study days."}`;
      }
      return { ...current, history, plan, planMessage, practice: { ...current.practice, answers, finished: true } };
    });
  }
  function simulateMissedWeek() {
    setState(current => {
      const results = getTopicResults(current.answers, current.history);
      const rebuilt = generatePlan(results, current.preferences, current.exam.date, new Date(), true);
      const done = current.plan.filter(t => t.done);
      const plan = [...done, ...rebuilt.filter(t => !done.some(d => d.id === t.id))].sort((a, b) => a.date.localeCompare(b.date));
      return { ...current, plan, missedWeek: true, planMessage: "We changed your plan because: you missed a week. Your remaining study days now prioritise your weakest topics, with review time reduced and final-week practice protected." };
    });
  }
  return <DemoContext.Provider value={{ state, hydrated, update, reset, startPractice, finishPractice, simulateMissedWeek }}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("Teach ICAN pages require DemoProvider");
  return context;
}