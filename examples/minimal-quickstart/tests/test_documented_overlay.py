"""The overlay only accepts complete, allowlisted Markdown inputs."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

EXAMPLE = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("overlay", EXAMPLE / "install_overlay.py")
overlay = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(overlay)


class DocumentedOverlayTest(unittest.TestCase):
    def test_guide_supplies_every_required_input(self):
        source = (EXAMPLE.parents[1] / "docs/consumers/getting-started.md").read_text()
        blocks = overlay.read_blocks(source)
        self.assertEqual(set(blocks), overlay.ALLOWED)
        self.assertIn("<?php", blocks["app/Actions/InspectOrder.php"])
        self.assertIn("canAccessPanel", blocks["demo-panel-method"])

    def test_missing_duplicate_and_unrecognized_markers_are_rejected(self):
        source = (EXAMPLE.parents[1] / "docs/consumers/getting-started.md").read_text()
        for invalid in (
            source.replace("quickstart:demo-panel-method", "demo-panel-method"),
            source + "\n<!-- quickstart:demo-panel-method -->\n",
            source + "\n<!-- quickstart:../../config.php -->\n",
        ):
            with self.assertRaises(ValueError):
                overlay.read_blocks(invalid)

    def test_bootstrap_argv_comes_from_exact_documented_allowlist(self):
        blocks = overlay.read_blocks(overlay.GUIDE.read_text(encoding="utf-8"))
        commands = overlay.bootstrap_commands(blocks["bootstrap-commands"])
        self.assertIn(["npm", "run", "build"], commands)
        for suffix in ("\nunknown-command\n", " && unknown-command"):
            with self.assertRaises(ValueError):
                overlay.bootstrap_commands(blocks["bootstrap-commands"].strip() + suffix)

    def test_bootstrap_uses_verified_argv_and_never_invokes_a_shell(self):
        blocks = overlay.read_blocks(overlay.GUIDE.read_text(encoding="utf-8"))
        with tempfile.TemporaryDirectory() as directory, patch.object(overlay.subprocess, "run") as run:
            target = Path(directory) / "consumer"
            overlay.bootstrap(target, overlay.bootstrap_commands(blocks["bootstrap-commands"]))
            self.assertEqual(run.call_args_list[0].args[0][3], "consumer")
            self.assertEqual(run.call_args_list[0].kwargs, {"cwd": target.parent, "check": True})
            self.assertEqual(run.call_args_list[-1].args[0], ["npm", "run", "build"])
            for call in run.call_args_list[1:]:
                self.assertEqual(call.kwargs, {"cwd": target, "check": True})

    def test_unexpected_provider_and_demo_user_blocks_are_rejected(self):
        blocks = overlay.read_blocks(overlay.GUIDE.read_text(encoding="utf-8"))
        for name in ("provider-entry", "demo-panel-interface", "demo-panel-method"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                overlay.validate_demo_blocks(blocks | {name: "unexpected source\n"})

    def test_destination_symlink_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "public").symlink_to(root, target_is_directory=True)
            with self.assertRaises(ValueError):
                overlay.consumer_path(root, "public/js/quickstart-register.mjs")

    def test_cli_installs_documented_files_and_assets(self):
        self.assert_installed_documentation(teams=False)

    def test_cli_installs_only_documented_team_variant_additions(self):
        self.assert_installed_documentation(teams=True)

    def assert_installed_documentation(self, *, teams):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            files = {
                "composer.json": json.dumps({"require": {"surfacerelay/laravel": "0.1.0-alpha.3"}}),
                "package.json": json.dumps({"dependencies": {"@surfacerelay/browser-runtime": "0.1.0-alpha.3"}}),
                "composer.lock": "{}",
                "package-lock.json": "{}",
                "bootstrap/providers.php": "<?php\nreturn [\n    AppProvider::class,\n];\n",
                "app/Models/User.php": r"""<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
class User extends Authenticatable
{
}
""",
                f"{overlay.ASSETS}/index.js": "export {};\n",
                f"{overlay.ASSETS}/chunk.js": "export const chunk = true;\n",
            }
            for name, source in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(source, encoding="utf-8")
            invocation = [sys.executable, str(EXAMPLE / "install_overlay.py"), str(root)]
            if teams:
                invocation.append("--teams")
            result = subprocess.run(invocation, capture_output=True, text=True, timeout=10, check=False)
            self.assertEqual(result.returncode, 0, result.stderr)
            blocks = overlay.read_blocks(overlay.GUIDE.read_text(encoding="utf-8"))
            for name in overlay.FILES:
                self.assertEqual((root / name).read_text(encoding="utf-8"), blocks[name])
            providers = (root / "bootstrap/providers.php").read_text()
            self.assertIn(blocks["provider-entry"], providers)
            self.assertEqual(blocks["team-provider-entry"] in providers, teams)
            for name in overlay.TEAM_FILES:
                self.assertEqual((root / name).is_file(), teams)
                if teams:
                    self.assertEqual((root / name).read_text(encoding="utf-8"), blocks[name])
            self.assertIn(blocks["demo-panel-method"], (root / "app/Models/User.php").read_text())
            self.assertEqual((root / overlay.PUBLIC_ASSETS / "chunk.js").read_text(), "export const chunk = true;\n")
            second = subprocess.run(invocation, capture_output=True, text=True, timeout=10, check=False)
            self.assertEqual(second.returncode, 2)
