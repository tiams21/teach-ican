import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { dateKey } from "@/lib/teach/logic";

export function DatePicker({ value, onChange, label = "Exam date", minDate = new Date(), maxDate }: { value: string; onChange: (date: string) => void; label?: string; minDate?: Date; maxDate?: Date }) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button variant="outline" className="field-control w-full justify-start font-normal" aria-label={label}><CalendarDays className="text-primary" />{selected ? format(selected, "EEEE, d MMMM yyyy") : "Pick a date"}</Button></PopoverTrigger><PopoverContent className="w-auto p-0 pointer-events-auto" align="start"><Calendar mode="single" {...(selected ? { selected, defaultMonth: selected } : {})} onSelect={date => { if (date) { onChange(dateKey(date)); setOpen(false); } }} disabled={date => dateKey(date) < dateKey(minDate) || Boolean(maxDate && dateKey(date) > dateKey(maxDate))} className="p-3 pointer-events-auto" captionLayout="label" /></PopoverContent></Popover>;
}