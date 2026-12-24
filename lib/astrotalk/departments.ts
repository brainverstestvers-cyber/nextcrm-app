// Proposed operating workspaces, not a verified Astrotalk organisation chart.
export const departments = [
  { id: "support", name: "Customer support", purpose: "Own customer issues through resolution.", workflows: ["Consultation complaint", "Wallet or recharge issue", "Refund review"], metric: "Resolution time and reopened cases" },
  { id: "astrologers", name: "Astrologer operations", purpose: "Coordinate partner screening, onboarding and availability.", workflows: ["Partner screening", "Onboarding", "Profile or availability issue"], metric: "Onboarding completion time" },
  { id: "quality", name: "Quality & trust", purpose: "Review complaints, audits and policy violations.", workflows: ["Quality audit", "Policy complaint", "Compliance review"], metric: "Open high-priority reviews" },
  { id: "finance", name: "Finance & payments", purpose: "Investigate reconciliation, payout and refund requests.", workflows: ["Payment reconciliation", "Payout investigation", "Refund approval request"], metric: "Unresolved payment exceptions" },
  { id: "store", name: "Astromall & fulfilment", purpose: "Coordinate order issues, returns and replacements.", workflows: ["Order issue", "Return review", "Replacement request"], metric: "Order exception turnaround" },
  { id: "sales", name: "Sales & conversion", purpose: "Track consent-based remedy enquiries and follow-ups.", workflows: ["Remedy enquiry", "Purchase follow-up", "Sales handoff"], metric: "Follow-ups completed" },
  { id: "marketing", name: "Marketing & growth", purpose: "Coordinate campaign requests and creative delivery.", workflows: ["Campaign request", "Creative brief", "Creator coordination"], metric: "Campaign delivery time" },
  { id: "product", name: "Product & design", purpose: "Turn recurring operational issues into product improvements.", workflows: ["Customer insight", "Feature request", "Experience review"], metric: "Recurring issues addressed" },
  { id: "engineering", name: "Engineering & IT", purpose: "Resolve platform incidents and internal access requests.", workflows: ["Platform incident", "Bug investigation", "Access request"], metric: "Incident resolution time" },
  { id: "data", name: "Data & analytics", purpose: "Support metric definitions, reporting and data-quality checks.", workflows: ["Report request", "Data quality issue", "Metric definition"], metric: "Reporting request turnaround" },
  { id: "people", name: "People & recruitment", purpose: "Coordinate hiring and employee onboarding requests.", workflows: ["Hiring request", "Interview coordination", "Employee onboarding"], metric: "Hiring request turnaround" },
  { id: "leadership", name: "Leadership & business operations", purpose: "Track cross-team blockers and operating reviews.", workflows: ["Cross-team blocker", "Operating review", "Business initiative"], metric: "Overdue cross-team actions" },
] as const;

export const priorities = ["normal", "high", "urgent"] as const;
export const statuses = ["open", "in_progress", "waiting", "resolved"] as const;
export function departmentById(id: string) {
  return departments.find((department) => department.id === id);
}
export function dueDate(priority: string, now = new Date()) {
  // Initial triage targets only; these must be agreed with department owners.
  const hours = priority === "urgent" ? 4 : priority === "high" ? 24 : 72;
  return new Date(now.getTime() + hours * 60 * 60 * 1000);
}
