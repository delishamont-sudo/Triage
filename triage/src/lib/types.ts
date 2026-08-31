export type IssueCategory =
  | "Hardware"
  | "Software"
  | "Account"
  | "Network"
  | "Other";

export type Priority = "Low" | "Medium" | "High";

export interface TriageAnalysis {
  category: IssueCategory;
  priority: Priority;
  summary: string;
  suggestedActions: string[];
  followUpQuestions: string[];
}

export const ISSUE_CATEGORIES: IssueCategory[] = [
  "Hardware",
  "Software",
  "Account",
  "Network",
  "Other",
];
