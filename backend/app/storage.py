from __future__ import annotations

import json
import uuid
from pathlib import Path
from typing import Any

import aiofiles

from app.config import settings
from app.models import BrandConfig


def ensure_layout() -> None:
    base = settings.project_data_dir
    for sub in (
        "brand-config",
        "briefs",
        "generated",
        "templates",
    ):
        (base / sub).mkdir(parents=True, exist_ok=True)
    _write_sample_placeholder(base)


def _write_sample_placeholder(base: Path) -> None:
    p = base / "brand-config" / "README.txt"
    if not p.exists():
        p.write_text(
            "Place logo.png here and edit brand.json from the app UI.\n", encoding="utf-8"
        )


def brand_json_path() -> Path:
    return settings.project_data_dir / "brand-config" / "brand.json"


def logo_path() -> Path:
    return settings.project_data_dir / "brand-config" / "logo.png"


def colors_json_path() -> Path:
    return settings.project_data_dir / "brand-config" / "colors.json"


async def read_brand() -> tuple[BrandConfig, dict[str, Any]]:
    ensure_layout()
    path = brand_json_path()
    raw: dict[str, Any] = {}
    if path.exists():
        async with aiofiles.open(path, encoding="utf-8") as f:
            data = await f.read()
        raw = json.loads(data) if data.strip() else {}
    cfg = BrandConfig.model_validate({**BrandConfig().model_dump(), **raw})
    cfg.has_logo = logo_path().exists()
    if not path.exists() and not raw:
        await write_brand(cfg)
    return cfg, raw


async def write_brand(cfg: BrandConfig) -> None:
    ensure_layout()
    path = brand_json_path()
    out = cfg.model_dump()
    out.pop("has_logo", None)
    async with aiofiles.open(path, "w", encoding="utf-8") as f:
        await f.write(json.dumps(out, indent=2, ensure_ascii=False))
    # mirror colors for PRD example layout
    async with aiofiles.open(colors_json_path(), "w", encoding="utf-8") as f:
        await f.write(
            json.dumps(
                {"primary": cfg.primary_color, "secondary": cfg.secondary_color},
                indent=2,
            )
        )


def new_brief_id() -> str:
    return str(uuid.uuid4())


def brief_path(bid: str) -> Path:
    return settings.project_data_dir / "briefs" / f"{bid}.json"


def generated_dir(bid: str) -> Path:
    return settings.project_data_dir / "generated" / bid


def safe_brief_id(bid: str) -> bool:
    try:
        uuid.UUID(bid)
    except ValueError:
        return False
    return all(c not in bid for c in ("/", "\\", ".."))


async def write_brief(bid: str, payload: dict[str, Any]) -> None:
    ensure_layout()
    p = brief_path(bid)
    p.parent.mkdir(parents=True, exist_ok=True)
    async with aiofiles.open(p, "w", encoding="utf-8") as f:
        await f.write(json.dumps(payload, indent=2, ensure_ascii=False))


def copy_logo_to_temp_for_render() -> str | None:
    lp = logo_path()
    if not lp.is_file():
        return None
    return str(lp.resolve())


def list_briefs_latest(limit: int = 20) -> list[dict[str, Any]]:
    ensure_layout()
    d = settings.project_data_dir / "briefs"
    files = sorted(d.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True)[:limit]
    out: list[dict[str, Any]] = []
    for f in files:
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
            data["_id"] = f.stem
            out.append(data)
        except (json.JSONDecodeError, OSError):
            continue
    return out
