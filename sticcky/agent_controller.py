from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from code_generator import CodeGenerator
from planner import TaskPlanner
from resource_manager import ResourceLimits, ResourceManager
from test_runner import TestRunner
from ui import ConsoleUI, StickyNoteUI


@dataclass
class AgentConfig:
    max_ram_mb: int
    max_cpu_percent: int
    workspace_dir: Path
    max_retries: int
    ui_enabled: bool
    ui_refresh_ms: int


class SticckyAgent:
    def __init__(self, config: AgentConfig, logger) -> None:
        self.config = config
        self.logger = logger
        self.planner = TaskPlanner()
        self.generator = CodeGenerator()
        self.tester = TestRunner()
        self.resource_manager = ResourceManager(
            ResourceLimits(config.max_ram_mb, config.max_cpu_percent),
            logger,
        )
        if config.ui_enabled:
            self.ui = StickyNoteUI(enabled=True, refresh_ms=config.ui_refresh_ms)
        else:
            self.ui = ConsoleUI()

    def run(self, goal: str) -> None:
        self.logger.info("Starting agent with goal: %s", goal)
        self.ui.start()
        self.resource_manager.start()
        self._post("🟨 Thinking...")

        plan = self.planner.create_plan(goal)
        for step in plan:
            self._post(f"• {step.description}")

        attempts = 0
        success = False
        last_result = None
        while attempts < self.config.max_retries and not success:
            attempts += 1
            self._post(f"✏️ Writing code... (attempt {attempts})")
            generation = self.generator.generate(goal, attempts, self.config.workspace_dir)
            for path in generation.files_written:
                self.logger.info("Wrote file: %s", path)

            self._post("🧪 Running tests...")
            last_result = self.tester.run(generation.project_dir)
            self.logger.info("Test stdout: %s", last_result.stdout)
            self.logger.info("Test stderr: %s", last_result.stderr)

            if last_result.success:
                success = True
                break

            self._post("❌ Bug found. Fixing...")

        if success:
            self._post("✅ Done!")
            self.logger.info("Goal completed successfully.")
        else:
            self._post("❌ Retry limit reached. Please refine the goal.")
            if last_result:
                self.logger.error("Final test failure: %s", last_result.stderr)

        self.resource_manager.stop()
        self.ui.stop()

    def _post(self, message: str) -> None:
        self.logger.info(message)
        self.ui.post(message)
