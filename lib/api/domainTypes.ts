// String-literal unions mirroring the backend's Domain enums (HasConversion<string>() means
// they serialize as these exact strings over JSON). Kept separate from the generated schema so
// application code can import a clean type name instead of reaching into a generated response
// shape's inline literal every time.

export type AccountStatus = "PendingKyc" | "KycApproved" | "Provisioned" | "Active" | "Exited";

export type StageLevel = "Revival" | "Rebuild" | "Stage1" | "Stage2" | "Stage3" | "Vip";

export type CompensationRequestStatus =
  | "Submitted"
  | "UnderReview"
  | "Approved"
  | "Rejected"
  | "Paid"
  // Claimed by the payout job and committed before the irreversible MT5 credit. A request stuck
  // here means the job died mid-flight; it needs manual reconciliation (confirm-paid / reset-approved).
  | "Paying";

export type ProfitWithdrawalStatus = "Requested" | "Completed";

export type UserRole = "User" | "Admin";

/** The `type` discriminator on a unified activity-feed entry (GET /accounts/me/activity). */
export type ActivityType =
  | "Deposit"
  | "Compensation"
  | "Profit"
  | "Commission"
  | "Withdrawal"
  | "StageUp"
  | "StageDown"
  | "Exit";
