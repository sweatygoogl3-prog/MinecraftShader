from __future__ import annotations

import subprocess
from dataclasses import dataclass
from pathlib import Path


@dataclass
class TestResult:
    success: bool
    stdout: str
    stderr: str
    return_code: int


class TestRunner:
    def run(self, project_dir: Path) -> TestResult:
        command = [
            "python",
            "-m",
            "unittest",
            "discover",
            "-s",
            str(project_dir / "tests"),
        ]
        process = subprocess.run(
            command,
            cwd=project_dir,
            capture_output=True,
            text=True,
        )
        return TestResult(
            success=process.returncode == 0,
            stdout=process.stdout,
            stderr=process.stderr,
            return_code=process.returncode,
        )
