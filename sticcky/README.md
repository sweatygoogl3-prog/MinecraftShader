# Sticcky

Sticcky is a friendly autonomous coding assistant that accepts one high-level goal and iterates until it completes the task or hits a retry limit. It plans, generates code, runs tests, fixes failures, and reports progress through a sticky-note UI.

## Features
- Background loop with retries and test execution.
- Resource guardrails for RAM and CPU usage.
- Sticky note UI (Tkinter) or console-only mode.
- Workspace isolation for generated code.
- Clear logs for every action.

## Project Structure
```
sticcky/
├─ __init__.py
├─ agent_controller.py
├─ code_generator.py
├─ config.yaml
├─ logger.py
├─ main.py
├─ planner.py
├─ requirements.txt
├─ resource_manager.py
├─ test_runner.py
├─ ui.py
└─ workspace/           # Generated project output
```

## Configuration
Edit `config.yaml` to set RAM/CPU limits and workspace location.

```yaml
max_ram_mb: 512
max_cpu_percent: 50
workspace_dir: "workspace"
max_retries: 3
ui:
  enabled: true
  refresh_ms: 300
```

## Usage
Install Python 3.11+ and run:

```bash
python sticcky/main.py --goal "Create a function that adds two numbers and prove it with a test."
```

To run the demo that shows a failing test followed by an automatic fix:

```bash
python sticcky/main.py --demo --no-ui
```

### Logs
Logs are written to `sticcky/logs/sticcky.log`.

## Safety Notes
- Sticcky only writes to its configured workspace directory.
- Code execution uses local subprocess calls.
- It does not browse the internet or perform destructive operations outside the workspace.

## Example Demo Walkthrough
The demo goal triggers a deliberate test failure on the first attempt and an auto-fix on the next attempt. You should see:
- Planning steps
- Code generation attempt
- Test failure
- Fixing attempt
- Successful test run

