from __future__ import annotations

from dataclasses import dataclass


@dataclass
class PlanStep:
    description: str


class TaskPlanner:
    def create_plan(self, goal: str) -> list[PlanStep]:
        return [
            PlanStep("Analyze the goal and scope the work."),
            PlanStep("Design a minimal solution that satisfies the goal."),
            PlanStep("Generate or update the project files."),
            PlanStep("Run automated checks to validate the result."),
            PlanStep("Fix issues and retry until successful or max retries reached."),
        ]
