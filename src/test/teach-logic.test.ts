import { describe, expect, it } from "vitest";
import { addDays } from "date-fns";
import { diagnosticQuestions, getPracticeQuestions } from "@/lib/teach/questions";
import { assessedTopics, papers, topics } from "@/lib/teach/taxonomy";
import { assess, dateKey, generatePlan, getTopicResults, hoursWarning, readiness, weeklyPace, type Preferences, type TopicResult, type Task } from "@/lib/teach/logic";

const now = new Date("2026-11-30T12:00:00");
const preferences: Preferences = { hours: 6, days: ["Mon", "Wed", "Sat"], attempts: "0" };
const examDate = dateKey(addDays(now, 56));
const mixed = getTopicResults(diagnosticQuestions.map((q, i) => i < 2 ? null : q.correct), []);

describe("Teach ICAN content rules", () => {
  it("offers the exact Foundation papers", () => {
    expect(papers.Foundation).toEqual(["Business Environment", "Financial Accounting", "Management Accounting", "Corporate and Business Law"]);
  });
  it("offers the exact Skills papers", () => {
    expect(papers.Skills).toEqual(["Financial Reporting", "Audit, Assurance and Forensics", "Taxation", "Financial Management", "Performance Management", "Public Sector Accounting and Finance"]);
  });
  it("offers the exact Professional papers", () => {
    expect(papers.Professional).toEqual(["Strategic Business Reporting", "Advanced Audit, Assurance and Forensics", "Strategic Financial Management", "Advanced Taxation", "Case Study"]);
  });
  it("has 12 diagnostic items spread across six of fourteen demo topics", () => {
    expect(diagnosticQuestions).toHaveLength(12);
    expect(new Set(diagnosticQuestions.map(q => q.topic)).size).toBe(6);
    expect(topics).toHaveLength(14);
    for (const topic of assessedTopics) expect(diagnosticQuestions.filter(q => q.topic === topic.id)).toHaveLength(2);
  });
  it("has five separate practice questions for each assessed topic", () => {
    for (const topic of assessedTopics) {
      const practice = getPracticeQuestions(topic.id);
      expect(practice).toHaveLength(5);
      expect(practice.every(q => q.topic === topic.id && !diagnosticQuestions.some(d => d.id === q.id))).toBe(true);
    }
  });
});

describe("Readiness evidence", () => {
  it("marks an all-unsure check Not ready yet", () => {
    const results = getTopicResults(Array(12).fill(null), []);
    expect(readiness(results).status).toBe("Not ready yet");
    expect(results.every(t => t.strength === "Weak" && t.correct === 0)).toBe(true);
  });
  it("marks six correct answers Getting close", () => {
    expect(readiness(getTopicResults(diagnosticQuestions.map((q, i) => i < 6 ? q.correct : null), [])).status).toBe("Getting close");
  });
  it("marks a fully correct sample Ready without returning a pass probability", () => {
    const result = readiness(getTopicResults(diagnosticQuestions.map(q => q.correct), []));
    expect(result.status).toBe("Ready");
    expect(Object.keys(result).sort()).toEqual(["reason", "status"]);
  });
  it("sorts topics from weakest to strongest and retains skill evidence", () => {
    expect(mixed[0]?.topic).toBe("vat");
    expect(mixed[0]?.skills).toEqual({ concept: { correct: 0, total: 1 }, calculation: { correct: 0, total: 1 } });
    expect(mixed.at(-1)?.strength).toBe("Strong");
  });
  it("updates a topic from Weak to Strong with four of five practice answers", () => {
    const questions = getPracticeQuestions("vat");
    const answers = questions.map((q, i) => i < 4 ? q.correct : null);
    const result = assess(questions, answers, "vat", "2026-11-30");
    expect(result.strength).toBe("Strong");
    expect(result.correct).toBe(4);
    expect(result.total).toBe(5);
    const updated = getTopicResults(Array(12).fill(null), [{ topic: "vat", answers, questions, date: "2026-11-30" }]);
    expect(updated.find(t => t.topic === "vat")?.lastPractised).toBe("2026-11-30");
  });
});

describe("Weekly planning", () => {
  const plan = generatePlan(mixed, preferences, examDate, now);
  it("schedules only preferred days from today until before the exam", () => {
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.every(t => t.date >= "2026-11-30" && t.date < examDate)).toBe(true);
    expect(plan.every(t => [1, 3, 6].includes(new Date(`${t.date}T12:00:00`).getDay()))).toBe(true);
  });
  it("gives weak topics more sessions than strong topics", () => {
    expect(plan.filter(t => t.topic === "vat").length).toBeGreaterThan(plan.filter(t => t.topic === "cit").length);
    expect(plan.some(t => t.topic === "cit" && t.kind === "review")).toBe(true);
  });
  it("reserves timed-practice buffer in the final week", () => {
    const timed = plan.filter(t => t.kind === "timed");
    expect(timed.length).toBeGreaterThan(0);
    expect(timed.every(t => t.date >= dateKey(addDays(now, 49)) && t.date < examDate)).toBe(true);
  });
  it("keeps each generated week within six planned hours", () => {
    for (let week = 0; week < 8; week++) {
      const start = dateKey(addDays(now, week * 7));
      const end = dateKey(addDays(now, week * 7 + 7));
      expect(plan.filter(t => t.date >= start && t.date < end).reduce((sum, t) => sum + t.minutes, 0)).toBeLessThanOrEqual(360);
    }
  });
  it("warns when one hour in the remaining week is too little", () => {
    const limited = { ...preferences, hours: 1 };
    expect(hoursWarning(mixed, limited, generatePlan(mixed, limited, dateKey(addDays(now, 7)), now))).not.toBeNull();
  });
  it("returns no tasks when no study days remain before an exam", () => {
    expect(generatePlan(mixed, { ...preferences, days: [] }, examDate, now)).toEqual([]);
    expect(generatePlan(mixed, preferences, "2026-11-30", now)).toEqual([]);
  });
  it("redistributes more sessions to weak topics after a missed week", () => {
    const rebuilt = generatePlan(mixed, preferences, examDate, now, true);
    expect(rebuilt.filter(t => t.topic === "vat").length).toBeGreaterThan(plan.filter(t => t.topic === "vat").length);
    expect(rebuilt.filter(t => t.kind === "review").length).toBeLessThan(plan.filter(t => t.kind === "review").length);
  });
  it("changes the next recommendation away from a newly strong topic", () => {
    const questions = getPracticeQuestions("vat");
    const updated = getTopicResults(diagnosticQuestions.map((q, i) => i < 2 ? null : q.correct), [{ topic: "vat", answers: questions.map(q => q.correct), questions, date: "2026-11-30" }]);
    const newPlan = generatePlan(updated, preferences, examDate, addDays(now, 1));
    expect(plan[0]?.topic).toBe("vat");
    expect(newPlan[0]?.topic).toBe("cit");
    expect(newPlan.find(t => t.topic === "vat")?.kind).toBe("review");
  });
});

describe("Pace is independent of readiness", () => {
  const tasks: Task[] = [{ id: "one", topic: "vat", date: "2026-11-30", minutes: 60, kind: "focus", done: true }, { id: "two", topic: "vat", date: "2026-12-02", minutes: 60, kind: "focus", done: false }];
  it("shows hours completed versus planned without dropping Monday on Wednesday", () => {
    expect(weeklyPace(tasks, false, new Date("2026-12-02T12:00:00"))).toEqual({ planned: 120, completed: 60, status: "On pace" });
  });
  it("flips to Behind for a simulated missed week, without changing readiness", () => {
    const before = readiness(mixed);
    expect(weeklyPace(tasks, true, now).status).toBe("Behind");
    expect(readiness(mixed)).toEqual(before);
  });
  it("shows Slightly behind for one overdue hour and Behind for three", () => {
    const overdue = { ...tasks[0], id: "overdue", topic: "vat", date: "2026-11-29", minutes: 60, kind: "focus", done: false } as Task;
    expect(weeklyPace([overdue], false, now).status).toBe("Slightly behind");
    expect(weeklyPace([{ ...overdue, minutes: 180 }], false, now).status).toBe("Behind");
  });
});