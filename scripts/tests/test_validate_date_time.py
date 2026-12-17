"""Exercise the validator CLI with and without its date-time checker."""
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
VALIDATE = ROOT / "scripts" / "validate.py"

# Isolate the missing-extra case without uninstalling shared CI dependencies.
WITHOUT_DATE_TIME = """
import importlib.abc
import runpy
import sys

class BlockDateTimeValidator(importlib.abc.MetaPathFinder):
    def find_spec(self, fullname, path=None, target=None):
        if fullname == "rfc3339_validator":
            raise ModuleNotFoundError("optional date-time validator disabled", name=fullname)

sys.meta_path.insert(0, BlockDateTimeValidator())
sys.path.insert(0, sys.argv[2])
runpy.run_path(sys.argv[1], run_name="__main__")
"""


class ValidateDateTimeTest(unittest.TestCase):
    def test_rejects_invalid_date_time_fixtures(self):
        result = subprocess.run(
            [sys.executable, str(VALIDATE)], cwd=ROOT, capture_output=True, text=True, timeout=30
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for fixture in ("invalid-confirmation-expires-at.json", "invalid-expires-at.json"):
            with self.subTest(fixture=fixture):
                self.assertRegex(result.stdout, rf"(?m)^OK fixture \(invalid as intended, format at .+\): .*{fixture}$")

    def test_missing_date_time_checker_fails_before_fixture_validation(self):
        result = subprocess.run(
            [sys.executable, "-c", WITHOUT_DATE_TIME, str(VALIDATE), str(VALIDATE.parent)],
            cwd=ROOT, capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("date-time format validation is unavailable", result.stderr)
        self.assertIn("requirements-dev.txt", result.stderr)
        self.assertEqual(result.stdout, "")
