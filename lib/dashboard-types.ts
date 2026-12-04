export type PlanType = "personal" | "team";

export interface DashboardUser {
  name: string;
  email: string;
}

export interface DashboardStatistics {
  totalPlans: number;
  personalPlans: number;
  teamPlans: number;
  activeTeams: number;
}

export interface DashboardTeam {
  id: string;
  name: string;
  accent: "blue" | "sand" | "sage";
  description: string;
}

export interface DashboardPlan {
  id: string;
  name: string;
  type: PlanType;
  description: string;
  deadline: string;
  teamName?: string;
  completedTasks: number;
  totalTasks: number;
  updatedAt: string;
}

export interface DashboardData {
  user: DashboardUser;
  statistics: DashboardStatistics;
  teams: DashboardTeam[];
  plans: DashboardPlan[];
}

export type CreatePlanActionState =
  | { success: false; message: string }
  | { success: true; message: string; plan: DashboardPlan };

export type CreateTeamActionState =
  | { success: false; message: string }
  | {
      success: true;
      message: string;
      team: Omit<DashboardTeam, "accent">;
    };
