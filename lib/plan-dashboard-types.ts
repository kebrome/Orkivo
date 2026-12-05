export type PlanDashboardType = "PERSONAL" | "TEAM";
export type PlanDashboardStatus = "NOT_STARTED" | "ONGOING" | "DONE";
export type PlanTaskStatus = "NOT_STARTED" | "DONE";

export interface PlanTaskAssignee {
  id: string;
  name: string;
  email: string;
}

export interface PlanTask {
  id: string;
  title: string;
  description: string | null;
  deadline: string | null;
  status: PlanTaskStatus;
  assignee: PlanTaskAssignee | null;
}

export interface PlanDashboardPlan {
  id: string;
  title: string;
  description: string;
  type: PlanDashboardType;
  status: PlanDashboardStatus;
  deadline: string;
  updatedAt: string;
  teamId: string | null;
  ownerName: string | null;
  teamName: string | null;
  tasks: PlanTask[];
}

export interface PlanDashboardData {
  plan: PlanDashboardPlan;
  assignees: PlanTaskAssignee[];
  today: string;
  canEdit: boolean;
}

export type PlanActionState =
  | { success: false; message: string }
  | { success: true; message: string };

export interface PlanTaskInput {
  planId: string;
  title: string;
  description: string;
  deadline: string;
  status: PlanTaskStatus;
  assigneeId: string;
}

export type CreatePlanTaskInput = PlanTaskInput;

export interface UpdatePlanTaskInput extends PlanTaskInput {
  taskId: string;
}

export interface UpdatePlanInput {
  planId: string;
  title: string;
  description: string;
  deadline: string;
  status: PlanDashboardStatus;
}
