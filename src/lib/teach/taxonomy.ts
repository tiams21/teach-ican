export const papers = {
  Foundation: ["Business Environment", "Financial Accounting", "Management Accounting", "Corporate and Business Law"],
  Skills: ["Financial Reporting", "Audit, Assurance and Forensics", "Taxation", "Financial Management", "Performance Management", "Public Sector Accounting and Finance"],
  Professional: ["Strategic Business Reporting", "Advanced Audit, Assurance and Forensics", "Strategic Financial Management", "Advanced Taxation", "Case Study"],
} as const;
export type Level = keyof typeof papers;
export type Skill = "concept" | "calculation" | "application" | "exam technique";
export type Strength = "Weak" | "Developing" | "Strong";
// Prototype taxonomy, not an official or complete ICAN syllabus. Six topics are assessed.
export const topics = [
  { id: "vat", name: "Value Added Tax", short: "VAT" },
  { id: "cit", name: "Company Income Tax", short: "Company Income Tax" },
  { id: "pit", name: "Personal Income Tax", short: "Personal Income Tax" },
  { id: "cgt", name: "Capital Gains Tax", short: "Capital Gains Tax" },
  { id: "wht", name: "Withholding Tax", short: "Withholding Tax" },
  { id: "admin", name: "Tax Administration", short: "Tax Administration" },
  { id: "residence", name: "Tax Residence", short: "Tax Residence" },
  { id: "allowances", name: "Capital Allowances", short: "Capital Allowances" },
  { id: "losses", name: "Loss Relief", short: "Loss Relief" },
  { id: "petroleum", name: "Petroleum Taxation", short: "Petroleum Taxation" },
  { id: "stamp", name: "Stamp Duties", short: "Stamp Duties" },
  { id: "international", name: "International Tax", short: "International Tax" },
  { id: "ethics", name: "Tax Ethics", short: "Tax Ethics" },
  { id: "planning", name: "Tax Planning", short: "Tax Planning" },
] as const;
export type TopicId = (typeof topics)[number]["id"];
export const assessedTopics = topics.slice(0, 6);
export const preferredDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const evidence = "Based on 12 questions across 6 of 14 topics";
export function topicName(id: string) { return topics.find(t => t.id === id)?.short ?? "Taxation"; }