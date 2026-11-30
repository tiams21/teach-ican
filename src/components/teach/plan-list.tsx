import { useState } from "react";
import { CalendarClock, Trash2, Check, Clock3 } from "lucide-react";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DatePicker } from "./date-picker";
import { dateKey, formatHours, taskTitle, type Task } from "@/lib/teach/logic";
import { topicName } from "@/lib/teach/taxonomy";
import { useDemo } from "@/lib/teach/state";

export function PlanList() {
  const { state, update } = useDemo();
  const [editing, setEditing] = useState<Task | null>(null);
  const [newDate, setNewDate] = useState("");
  const start = parseISO(state.planStarted);
  const weeks = new Map<number, Task[]>();
  for (const task of [...state.plan].sort((a, b) => a.date.localeCompare(b.date))) {
    const week = Math.max(0, Math.floor(differenceInCalendarDays(parseISO(task.date), start) / 7));
    weeks.set(week, [...(weeks.get(week) ?? []), task]);
  }
  return <div>{Array.from(weeks.entries()).sort(([a], [b]) => a - b).map(([week, tasks]) => <section key={week} aria-label={`Week ${week + 1}`}>
    <div className="week-header"><div><h2>Week {week + 1}{tasks.some(t => t.kind === "timed") && <span className="tag ml-2">Exam week</span>}</h2><span className="text-xs text-muted-foreground">{format(addDays(start, week * 7), "d MMM")} – {format(addDays(start, week * 7 + 6), "d MMM")}</span></div><span className="text-xs text-muted-foreground">{formatHours(tasks.reduce((sum, t) => sum + t.minutes, 0))} hours planned</span></div>
    {tasks.map(task => <div key={task.id} className={`task-row ${task.done ? "done" : ""}`}><div className="task-date">{format(parseISO(task.date), "EEE")}<strong>{format(parseISO(task.date), "d")}</strong></div><div className="task-content"><h3>{topicName(task.topic)}: {taskTitle(task)}</h3><div className="task-meta"><Clock3 className="inline mr-1" size={12} />{task.minutes} min · {task.done ? "Completed" : task.kind === "timed" ? "Timed practice buffer" : task.kind === "review" ? "Keep it fresh" : "Focus session"}</div></div>{task.done ? <Check size={18} className="text-success" /> : <div className="task-actions"><Button variant="ghost" size="icon" aria-label={`Reschedule ${topicName(task.topic)} on ${task.date}`} title="Reschedule task" onClick={() => { setEditing(task); setNewDate(task.date < dateKey(new Date()) ? dateKey(new Date()) : task.date); }}><CalendarClock className="text-muted-foreground" /></Button><Button variant="ghost" size="icon" aria-label={`Remove ${topicName(task.topic)} on ${task.date}`} title="Remove task" onClick={() => update(current => ({ ...current, plan: current.plan.filter(t => t.id !== task.id) }))}><Trash2 className="text-muted-foreground" /></Button></div>}</div>)}
  </section>)}
  {state.plan.length === 0 && <p className="text-muted-foreground text-sm py-8">No tasks left in this plan. You can build a new one with different study days.</p>}
  <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open) setEditing(null); }}><DialogContent className="max-w-[calc(100%-32px)] sm:max-w-md rounded-lg"><DialogHeader><DialogTitle>A better day for this task</DialogTitle><DialogDescription>{editing ? `${topicName(editing.topic)} · ${editing.minutes} minutes. Pick any day before your exam.` : "Choose a new study day."}</DialogDescription></DialogHeader><DatePicker value={newDate} onChange={setNewDate} label="New task date" maxDate={addDays(parseISO(state.exam.date), -1)} /><Button disabled={!newDate} onClick={() => { update(current => ({ ...current, plan: current.plan.map(t => t.id === editing?.id ? { ...t, date: newDate } : t).sort((a, b) => a.date.localeCompare(b.date)) })); setEditing(null); }}>Save new day<Check /></Button></DialogContent></Dialog>
  </div>;
}