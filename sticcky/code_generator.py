from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass
class GenerationResult:
    project_dir: Path
    files_written: list[Path]


class CodeGenerator:
    def generate(self, goal: str, attempt: int, workspace_dir: Path) -> GenerationResult:
        project_dir = workspace_dir / "task_project"
        project_dir.mkdir(parents=True, exist_ok=True)
        tests_dir = project_dir / "tests"
        tests_dir.mkdir(parents=True, exist_ok=True)

        files_written: list[Path] = []

        if "add" in goal.lower() and "number" in goal.lower():
            files_written.extend(self._generate_adder(goal, attempt, project_dir, tests_dir))
        else:
            files_written.extend(self._generate_generic(goal, project_dir, tests_dir))

        return GenerationResult(project_dir=project_dir, files_written=files_written)

    def _generate_adder(
        self, goal: str, attempt: int, project_dir: Path, tests_dir: Path
    ) -> list[Path]:
        if attempt == 1:
            operator = "-"
            note = "Intentional bug for first attempt."
        else:
            operator = "+"
            note = "Fixed after failed test."

        app_code = (
            "\n".join(
                [
                    '"""Auto-generated solution for a simple add task."""',
                    "",
                    f"# {note}",
                    "",
                    "def add(a: int, b: int) -> int:",
                    f"    return a {operator} b",
                    "",
                    "def main() -> None:",
                    f"    print(f'Goal: {goal}')",
                    "    print(f'Result: {add(2, 2)}')",
                    "",
                    "if __name__ == '__main__':",
                    "    main()",
                    "",
                ]
            )
            + "\n"
        )

        test_code = (
            "\n".join(
                [
                    "import unittest",
                    "",
                    "from app import add",
                    "",
                    "",
                    "class TestAdd(unittest.TestCase):",
                    "    def test_add(self):",
                    "        self.assertEqual(add(2, 2), 4)",
                    "",
                    "",
                    "if __name__ == '__main__':",
                    "    unittest.main()",
                    "",
                ]
            )
            + "\n"
        )

        app_path = project_dir / "app.py"
        app_path.write_text(app_code, encoding="utf-8")
        test_path = tests_dir / "test_app.py"
        test_path.write_text(test_code, encoding="utf-8")

        return [app_path, test_path]

    def _generate_generic(
        self, goal: str, project_dir: Path, tests_dir: Path
    ) -> list[Path]:
        app_code = (
            "\n".join(
                [
                    '"""Auto-generated project entrypoint."""',
                    "",
                    "def run() -> str:",
                    f"    return 'Completed: {goal}'",
                    "",
                    "def main() -> None:",
                    "    print(run())",
                    "",
                    "if __name__ == '__main__':",
                    "    main()",
                    "",
                ]
            )
            + "\n"
        )

        test_code = (
            "\n".join(
                [
                    "import unittest",
                    "",
                    "from app import run",
                    "",
                    "",
                    "class TestRun(unittest.TestCase):",
                    "    def test_run(self):",
                    "        result = run()",
                    "        self.assertTrue(result.startswith('Completed:'))",
                    "",
                    "",
                    "if __name__ == '__main__':",
                    "    unittest.main()",
                    "",
                ]
            )
            + "\n"
        )

        app_path = project_dir / "app.py"
        app_path.write_text(app_code, encoding="utf-8")
        test_path = tests_dir / "test_app.py"
        test_path.write_text(test_code, encoding="utf-8")

        return [app_path, test_path]
