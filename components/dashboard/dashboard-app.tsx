"use client";

import { useState } from "react";
import CreatePlanModal from "@/components/dashboard/create-plan-modal";
import CreateTeamModal from "@/components/dashboard/create-team-modal";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import DashboardOverview from "@/components/dashboard/dashboard-overview";
import type {
  DashboardData,
  DashboardPlan,
  DashboardTeam,
} from "@/lib/dashboard-types";

export default function DashboardApp({ data }: { data: DashboardData }) {
  const [activeItem, setActiveItem] = useState("Overview");
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [plans, setPlans] = useState(data.plans);
  const [teams, setTeams] = useState(data.teams);
  const [statistics, setStatistics] = useState(data.statistics);

  function addCreatedPlan(plan: DashboardPlan) {
    setPlans((current) => [plan, ...current]);
    setStatistics((current) => ({
      ...current,
      totalPlans: current.totalPlans + 1,
      personalPlans: current.personalPlans + 1,
    }));
  }

  function addCreatedTeam(team: Omit<DashboardTeam, "accent">) {
    const accents: DashboardTeam["accent"][] = ["blue", "sand", "sage"];
    setTeams((current) => [
      ...current,
      {
        ...team,
        accent: accents[current.length % accents.length],
      },
    ]);
    setStatistics((current) => ({
      ...current,
      activeTeams: current.activeTeams + 1,
    }));
    setShowTeamModal(false);
  }

  return (
    <>
      <DashboardShell
        user={data.user}
        plans={plans}
        teams={teams}
        activeItem={activeItem}
        onNavigate={setActiveItem}
        onCreatePlan={() => setShowPlanModal(true)}
        onCreateTeam={() => setShowTeamModal(true)}
        createPlanLabel="Create personal plan"
      >
        <DashboardOverview
          user={data.user}
          statistics={statistics}
          plans={plans}
        />
      </DashboardShell>
      {showPlanModal && (
        <CreatePlanModal
          onClose={() => setShowPlanModal(false)}
          onCreated={addCreatedPlan}
        />
      )}
      {showTeamModal && (
        <CreateTeamModal
          onClose={() => setShowTeamModal(false)}
          onCreated={addCreatedTeam}
        />
      )}
    </>
  );
}
