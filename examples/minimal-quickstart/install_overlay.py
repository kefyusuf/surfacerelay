#!/usr/bin/env python3
"""Install only the quickstart overlay files into a disposable registry app.

Refuse existing target files, non-registry SurfaceRelay versions, and symlinks.
Never remove data or operate within the SurfaceRelay source checkout.
"""
from __future__ import annotations
import json
from pathlib import Path
import shutil
import sys

GUIDE = Path(__file__).resolve().parents[2] / "docs/consumers/getting-started.md"
FILES = frozenset({
    "app/Actions/InspectOrder.php",
    "app/Support/FixedTenantResolver.php",
    "app/Models/QuickstartOrder.php",
    "app/Filament/Resources/QuickstartOrders/QuickstartOrderResource.php",
    "app/Filament/Resources/QuickstartOrders/Pages/ListQuickstartOrders.php",
    "app/Providers/QuickstartProvider.php",
    "database/migrations/2026_10_27_000000_create_quickstart_orders.php",
    "public/js/quickstart-register.mjs",
})
TEAM_FILES = frozenset({
    "app/Support/FilamentTeamTenantResolver.php",
    "app/Providers/QuickstartTeamProvider.php",
})
ALLOWED = FILES | TEAM_FILES | {"provider-entry", "team-provider-entry", "demo-panel-method", "runtime-assets"}
USER_CLASS_MARKER = "class User extends Authenticatable\n{"
ASSETS = "node_modules/@surfacerelay/browser-runtime/dist"
PUBLIC_ASSETS = "public/js/browser-runtime"


def read_blocks(markdown: str) -> dict[str, str]:
    lines = markdown.splitlines()
    blocks: dict[str, str] = {}
    i = 0
    while i < len(lines):
        marker = lines[i]
        i += 1
        if not marker.startswith("<!-- quickstart:"):
            continue
        if not marker.endswith(" -->"):
            raise ValueError(f"Malformed quickstart marker: {marker}")
        name = marker.removeprefix("<!-- quickstart:").removesuffix(" -->")
        if name not in ALLOWED or name in blocks:
            raise ValueError(f"Unexpected or duplicate quickstart block: {name}")
        language = "sh" if name == "runtime-assets" else "js" if name.endswith(".mjs") else "php"
        if i == len(lines) or lines[i] != "```" + language:
            raise ValueError(f"Missing fenced source for {name}")
        i += 1
        rows = []
        while i < len(lines) and lines[i] != "```":
            if lines[i].startswith("<!-- quickstart:"):
                raise ValueError(f"Unclosed quickstart block: {name}")
            rows.append(lines[i])
            i += 1
        if i == len(lines) or not any(row.strip() for row in rows):
            raise ValueError(f"Unclosed or empty quickstart block: {name}")
        blocks[name] = "\n".join(rows) + "\n"
        i += 1
    if ALLOWED - blocks.keys():
        raise ValueError(f"Missing quickstart blocks: {sorted(ALLOWED - blocks.keys())}")
    return blocks


def consumer_path(root: Path, relative: str) -> Path:
    path = root
    for part in Path(relative).parts:
        path = path / part
        if path.is_symlink():
            raise ValueError(f"Symlink in consumer path: {relative}")
    return path


def panel_user_source(original: str, method: str) -> str:
    """Conservatively patch only the standard disposable Laravel User skeleton."""
    if (not original.startswith('<?php\n')
            or 'namespace App\\Models;' not in original
            or 'use Illuminate\\Foundation\\Auth\\User as Authenticatable;' not in original
            or original.count(USER_CLASS_MARKER) != 1
            or 'FilamentUser' in original or 'canAccessPanel' in original
            or not original.endswith('}\n')):
        raise ValueError('Unexpected Laravel User model; refusing panel access patch')
    return original.replace(
        USER_CLASS_MARKER,
        'class User extends Authenticatable implements \\Filament\\Models\\Contracts\\FilamentUser\n{',
        1,
    )[:-2] + '\n' + method + '}\n'


def main() -> int:
    if len(sys.argv) not in (2, 3) or (len(sys.argv) == 3 and sys.argv[2] != "--teams"):
        print('Usage: python3 install_overlay.py /absolute/fresh/registry/consumer/app [--teams]', file=sys.stderr)
        return 2
    target = Path(sys.argv[1])
    teams = len(sys.argv) == 3
    if not target.is_absolute():
        print('Target path must be absolute', file=sys.stderr)
        return 2
    try:
        if not target.is_dir() or target.is_symlink():
            raise ValueError('Target must be an existing non-symlink Laravel application')
        for parent in (target, *target.parents):
            if parent.is_symlink():
                raise ValueError('Target path traverses a symlink')
        for name in ('composer.json', 'composer.lock', 'package.json', 'package-lock.json', 'bootstrap/providers.php'):
            if not consumer_path(target, name).is_file():
                raise ValueError(f'Missing installed consumer file: {name}')
        cj = json.loads((target / 'composer.json').read_text())
        if cj.get('repositories', []) not in ({}, []):
            raise ValueError('Non-default Composer repository is not allowed')
        if cj.get('require', {}).get('surfacerelay/laravel') != '0.1.0-alpha.3':
            raise ValueError('Composer alpha.3 requirement is not exact')
        pj = json.loads((target / 'package.json').read_text())
        if pj.get('dependencies', {}).get('@surfacerelay/browser-runtime') != '0.1.0-alpha.3':
            raise ValueError('npm alpha.3 requirement is not exact')

        blocks = read_blocks(GUIDE.read_text(encoding="utf-8"))
        if blocks["runtime-assets"].splitlines() != [
            f"mkdir -p {PUBLIC_ASSETS}",
            f"cp {ASSETS}/*.js {PUBLIC_ASSETS}/",
        ]:
            raise ValueError("Unexpected documented runtime asset copy")
        asset_source = consumer_path(target, ASSETS)
        asset_paths = sorted(asset_source.glob("*.js"))
        if not any(path.name == "index.js" for path in asset_paths):
            raise ValueError("Missing published browser runtime entry point")
        copied = []
        for path in asset_paths:
            if path.is_symlink() or not path.is_file():
                raise ValueError(f"Unexpected published runtime asset: {path.name}")
            copied.append((path, consumer_path(target, f"{PUBLIC_ASSETS}/{path.name}")))
        entries = [(consumer_path(target, name), blocks[name]) for name in sorted(FILES | TEAM_FILES if teams else FILES)]
        for path in [*(dest for dest, _ in entries), *(dest for _, dest in copied)]:
            if path.exists():
                raise ValueError(f"Refusing to replace existing consumer file: {path}")
            if any(parent.exists() and not parent.is_dir() for parent in path.parents):
                raise ValueError(f"Destination parent is not a directory: {path}")

        user_path = consumer_path(target, "app/Models/User.php")
        updated_user = panel_user_source(user_path.read_text(encoding="utf-8"), blocks["demo-panel-method"])
        providers_path = consumer_path(target, "bootstrap/providers.php")
        providers = providers_path.read_text(encoding="utf-8")
        if (providers.count("];\n") != 1 or not providers.endswith("];\n")
                or blocks["provider-entry"].strip() in providers):
            raise ValueError("Unexpected provider list or provider already registered")
        extra_provider = blocks["team-provider-entry"] if teams else ""
        updated = providers[:-3] + blocks["provider-entry"] + extra_provider + "];\n"

        for dest, content in entries:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
        for source, dest in copied:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, dest)
        providers_path.write_text(updated, encoding="utf-8")
        user_path.write_text(updated_user, encoding="utf-8")
    except (ValueError, OSError, KeyError) as e:
        print(f'Quickstart overlay BLOCKED: {e}', file=sys.stderr)
        return 2
    print(json.dumps({'status': 'INSTALLED_NOT_TESTED', 'files': [str(d.relative_to(target)) for d, _ in entries]}, indent=2))
    return 0


if __name__ == '__main__':
    sys.exit(main())
