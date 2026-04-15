from __future__ import annotations

import argparse
import importlib.util
import subprocess
import sys
from pathlib import Path


REQUIRED_PACKAGES = ["psutil", "yaml"]


def ensure_dependencies(requirements_path: Path) -> None:
    missing = [name for name in REQUIRED_PACKAGES if importlib.util.find_spec(name) is None]
    if not missing:
        return
    command = [sys.executable, "-m", "pip", "install", "-r", str(requirements_path)]
    subprocess.check_call(command)


def load_config(config_path: Path) -> dict:
    import yaml

    data = yaml.safe_load(config_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("Invalid config format.")
    return data


def build_agent(config_data: dict, base_dir: Path, disable_ui: bool):
    from agent_controller import AgentConfig, SticckyAgent
    from logger import setup_logger

    ui_config = config_data.get("ui", {})
    ui_enabled = ui_config.get("enabled", True)
    if disable_ui:
        ui_enabled = False

    workspace_dir = base_dir / config_data.get("workspace_dir", "workspace")
    workspace_dir.mkdir(parents=True, exist_ok=True)

    agent_config = AgentConfig(
        max_ram_mb=int(config_data.get("max_ram_mb", 512)),
        max_cpu_percent=int(config_data.get("max_cpu_percent", 50)),
        workspace_dir=workspace_dir,
        max_retries=int(config_data.get("max_retries", 3)),
        ui_enabled=ui_enabled,
        ui_refresh_ms=int(ui_config.get("refresh_ms", 300)),
    )

    logger = setup_logger(base_dir / "logs")
    return SticckyAgent(agent_config, logger)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the Sticcky coding agent.")
    parser.add_argument("--goal", type=str, help="High-level goal for Sticcky to complete.")
    parser.add_argument("--demo", action="store_true", help="Run a demo task.")
    parser.add_argument("--no-ui", action="store_true", help="Disable the Tkinter UI.")
    return parser.parse_args()


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    requirements_path = base_dir / "requirements.txt"
    ensure_dependencies(requirements_path)

    args = parse_args()
    config_data = load_config(base_dir / "config.yaml")
    agent = build_agent(config_data, base_dir, args.no_ui)

    if args.demo:
        goal = "Create a function that adds two numbers and prove it with a test."
    elif args.goal:
        goal = args.goal
    else:
        raise ValueError("Provide --goal or use --demo.")

    agent.run(goal)


if __name__ == "__main__":
    main()
