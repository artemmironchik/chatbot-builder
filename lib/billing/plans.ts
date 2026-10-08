export const PLANS = {
  free: { name: "Free", price: 0, bots: 1, files: 3, questions: 100 },
  starter: { name: "Starter", price: 9, bots: 1, files: 10, questions: 500 },
  pro: { name: "Pro", price: 19, bots: 3, files: 30, questions: 2000 },
} as const;

export type PlanId = keyof typeof PLANS;

export type PaidPlanId = Exclude<PlanId, "free">;
