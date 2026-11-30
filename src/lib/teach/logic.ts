import { addDays, differenceInCalendarDays, format, parseISO, startOfDay, startOfWeek, endOfWeek } from "date-fns";
import { diagnosticQuestions, type Question } from "./questions";
import { assessedTopics, preferredDays, type Skill, type Strength, type TopicId } from "./taxonomy";

export type Answer = number | null;
export interface TopicResult {
  topic: TopicId; correct: number; total: number; strength: Strength;
  skills: Partial<Record<Skill, { correct: number; total: number }>>;
  lastPractised: string | null;
}
export interface PracticeRecord { topic: TopicId; answers: Answer[]; questions: Question[]; date: string }
export interface Preferences { hours: number; days: string[]; attempts: "0" | "1" | "2+" }
export interface Task {
  id: string; topic: TopicId; date: string; minutes: number;
  kind: "focus" | "review" | "timed"; done: boolean;
}
export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export function daysUntil(exam: string, now = new Date()) { return Math.max(0, differenceInCalendarDays(parseISO(exam), now)); }
export function strengthFor(correct: number, total: number): Strength {
  if (total === 0) return "Weak";
  return correct / total >= 0.8 ? "Strong" : correct / total >= 0.4 ? "Developing" : "Weak";
}
export function assess(questions: Question[], answers: Answer[], topic: TopicId, lastPractised: string | null): TopicResult {
  const matching = questions.map((q, i) => ({ q, answer: answers[i] })).filter(({ q }) => q.topic === topic);
  const skills: TopicResult["skills"] = {};
  let correct = 0;
  for (const { q, answer } of matching) {
    const hit = answer === q.correct ? 1 : 0;
    correct += hit;
    const current = skills[q.skill] ?? { correct: 0, total: 0 };
    skills[q.skill] = { correct: current.correct + hit, total: current.total + 1 };
  }
  return { topic, correct, total: matching.length, strength: strengthFor(correct, matching.length), skills, lastPractised };
}
export function getTopicResults(answers: Answer[], practice: PracticeRecord[]): TopicResult[] {
  return assessedTopics.map(t => {
    const latest = practice.filter(p => p.topic === t.id).at(-1);
    return latest ? assess(latest.questions, latest.answers, t.id, latest.date) : assess(diagnosticQuestions, answers, t.id, null);
  }).sort((a, b) => (a.correct / Math.max(a.total, 1)) - (b.correct / Math.max(b.total, 1)));
}
export function readiness(results: TopicResult[]) {
  const score = results.reduce((sum, t) => sum + t.correct / Math.max(t.total, 1), 0) / Math.max(results.length, 1);
  if (score >= 0.8 && results.every(t => t.strength !== "Weak")) return {
    status: "Ready" as const, reason: "You showed strong understanding of the topics checked. Keep reviewing, and check the topics we haven't covered before exam day.",
  };
  if (score >= 0.5) return {
    status: "Getting close" as const, reason: "You have a useful foundation. A few topics still need focused practice before you feel confident.",
  };
  return { status: "Not ready yet" as const, reason: "There are gaps in the topics checked. Start with your weakest topic and build from there, one session at a time." };
}
function dayLabel(date: Date) { return preferredDays[(date.getDay() + 6) % 7] ?? "Mon"; }
export function generatePlan(results: TopicResult[], preferences: Preferences, examDate: string, now = new Date(), catchUp = false): Task[] {
  const start = startOfDay(now);
  const exam = startOfDay(parseISO(examDate));
  if (exam <= start || preferences.days.length === 0 || preferences.hours <= 0) return [];
  const sorted = [...results].sort((a, b) => a.correct / Math.max(a.total, 1) - b.correct / Math.max(b.total, 1) || (a.lastPractised ?? "").localeCompare(b.lastPractised ?? ""));
  const weighted = sorted.flatMap(t => Array.from({ length: t.strength === "Weak" ? catchUp ? 5 : 3 : t.strength === "Developing" ? 2 : 1 }, () => t));
  if (!weighted.length) return [];
  const tasks: Task[] = [];
  let cursor = 0;
  const days = differenceInCalendarDays(exam, start);
  for (let week = 0; week < Math.ceil(days / 7); week++) {
    const dates = Array.from({ length: Math.min(7, days - week * 7) }, (_, i) => addDays(start, week * 7 + i)).filter(d => preferences.days.includes(dayLabel(d)));
    if (!dates.length) continue;
    const weeklyBudget = Math.round(preferences.hours * 60);
    const dayBudget = Math.floor(weeklyBudget / dates.length);
    for (const date of dates) {
      let remaining = dayBudget;
      while (remaining > 0) {
        const minutes = Math.min(60, remaining);
        const result = weighted[cursor % weighted.length];
        if (!result) break;
        const finalWeek = differenceInCalendarDays(exam, date) <= 7;
        const kind = finalWeek && remaining === dayBudget ? "timed" : result.strength === "Strong" ? "review" : "focus";
        const key = dateKey(date);
        tasks.push({ id: `${key}-${tasks.length}`, topic: result.topic, date: key, minutes, kind, done: false });
        remaining -= minutes;
        cursor++;
      }
    }
  }
  return tasks;
}
export function hoursWarning(results: TopicResult[], preferences: Preferences, tasks: Task[]) {
  const needed = results.reduce((sum, r) => sum + (r.strength === "Weak" ? 6 : r.strength === "Developing" ? 3 : 1), 0) + 5 + (preferences.attempts === "0" ? 0 : 3);
  const available = tasks.reduce((sum, t) => sum + t.minutes, 0) / 60;
  return available < needed ? `Your plan has ${formatHours(available * 60)} hours available. The sample topics may need around ${needed} hours, including practice. Consider adding a study day or more time each week.` : null;
}
export function formatHours(minutes: number) { return Number((minutes / 60).toFixed(1)).toString(); }
export function weeklyPace(tasks: Task[], missedWeek: boolean, now = new Date()) {
  const today = dateKey(now);
  const start = dateKey(startOfWeek(now, { weekStartsOn: 1 }));
  const end = dateKey(endOfWeek(now, { weekStartsOn: 1 }));
  const week = tasks.filter(t => t.date >= start && t.date <= end);
  // Progress never changes readiness directly. Keep earlier completions in this calendar week.
  const planned = week.reduce((sum, t) => sum + t.minutes, 0);
  const completed = week.filter(t => t.done).reduce((sum, t) => sum + t.minutes, 0);
  const overdue = tasks.filter(t => !t.done && t.date < today).reduce((sum, t) => sum + t.minutes, 0);
  return { planned, completed, status: missedWeek || overdue > 120 ? "Behind" as const : overdue > 0 ? "Slightly behind" as const : "On pace" as const };
}
export function recommendation(tasks: Task[], results: TopicResult[], now = new Date()) {
  const today = dateKey(now);
  return tasks.find(t => !t.done && t.date <= today) ?? tasks.find(t => !t.done) ?? null;
}
export function taskTitle(task: Task) {
  return task.kind === "timed" ? "Timed practice & a little breathing room" : task.kind === "review" ? "Review the essentials" : "Build understanding & practise";
}