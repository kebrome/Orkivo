export type TeamMemberRole = "ADMIN" | "CONTRIBUTER" | "VIEWER";

export type TeamPlanStatus = "IN_PROGRESS" | "COMPLETED" | "PLANNED";

export interface TeamWorkspace {
  id: string;
  name: string;
  description: string;
  memberCount: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
}

export type AddUserToTeamActionState =
  | { success: false; message: string }
  | { success: true; message: string; member: TeamMember };

export interface TeamPlan {
  id: string;
  title: string;
  description: string;
  deadline: string;
  updatedAt: string;
  completedTasks: number;
  totalTasks: number;
  status: TeamPlanStatus;
  type: "TEAM";
}

export type CreateTeamPlanActionState =
  | { success: false; message: string }
  | { success: true; message: string; plan: TeamPlan };

export interface TeamStatistics {
  totalTeamPlans: number;
  activePlans: number;
  completedTasks: number;
  teamMembers: number;
}

export interface TeamDashboardData {
  team: TeamWorkspace;
  members: TeamMember[];
  plans: TeamPlan[];
  statistics: TeamStatistics;
  currentUserRole: TeamMemberRole;
}
