from __future__ import annotations

import base64
import zipfile
from pathlib import Path
from typing import Any

from jinja2 import Environment, FileSystemLoader, select_autoescape
from playwright.async_api import async_playwright

from app.models import BrandConfig, GeneratedText, Platform

_JINJA_DIR = Path(__file__).resolve().parent / "jinja2_templates"
_env = Environment(
    loader=FileSystemLoader(_JINJA_DIR),
    autoescape=select_autoescape(["html", "xml"]),
)

PLATFORM_SIZES: dict[Platform, tuple[int, int]] = {
    "linkedin": (1200, 627),
    "instagram": (1080, 1080),
    "x": (1200, 675),
}


def _logo_data_uri(brand: BrandConfig) -> str | None:
    from app.storage import logo_path

    p = logo_path()
    if not p.is_file():
        return None
    raw = p.read_bytes()
    b64 = base64.standard_b64encode(raw).decode("ascii")
    # assume png
    return f"data:image/png;base64,{b64}"


def _ctx(
    w: int,
    h: int,
    brand: BrandConfig,
    text: dict[str, Any],
) -> dict[str, Any]:
    return {
        "width": w,
        "height": h,
        "brand_name": brand.brand_name or "Your Brand",
        "primary": brand.primary_color,
        "secondary": brand.secondary_color,
        "font": brand.font_family,
        "logo": _logo_data_uri(brand),
        **text,
    }


async def _screenshot_html(html: str, out: Path, w: int, h: int) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": w, "height": h})
        await page.set_content(html, wait_until="networkidle")
        await page.screenshot(
            path=str(out),
            type="png",
            full_page=False,
        )
        await browser.close()


async def render_static_pack(
    brand: BrandConfig,
    platform: Platform,
    g: GeneratedText,
    out_dir: Path,
) -> list[str]:
    w, h = PLATFORM_SIZES[platform]
    base = g.model_dump()
    files: list[str] = []

    # 1) headline + brand footer
    t1 = _ctx(
        w,
        h,
        brand,
        {"headline": g.image_headline, "kicker": "Social"},
    )
    html1 = _env.get_template("static_hero.html").render(**t1)
    f1 = out_dir / "post-hero.png"
    await _screenshot_html(html1, f1, w, h)
    files.append(str(f1.name))

    # 2) infographic
    t2 = _ctx(
        w,
        h,
        brand,
        {
            "title": g.infographic_title,
            "subtitle": g.infographic_subtitle,
            "bullets": g.infographic_bullets
            or [
                g.infographic_subtitle,
            ][:3],
        },
    )
    html2 = _env.get_template("static_infographic.html").render(**t2)
    f2 = out_dir / "post-infographic.png"
    await _screenshot_html(html2, f2, w, h)
    files.append(str(f2.name))

    return files


async def render_carousel(
    brand: BrandConfig, platform: Platform, g: GeneratedText, out_dir: Path
) -> list[str]:
    w, h = PLATFORM_SIZES[platform]
    out_dir.mkdir(parents=True, exist_ok=True)
    names: list[str] = []
    slides = g.slides
    for i, slide in enumerate(slides, start=1):
        t = _ctx(
            w,
            h,
            brand,
            {
                "slide_index": i,
                "total": len(slides),
                "title": slide.title,
                "body": slide.body,
            },
        )
        html = _env.get_template("carousel_slide.html").render(**t)
        fn = f"slide-{i:02d}.png"
        p = out_dir / fn
        await _screenshot_html(html, p, w, h)
        names.append(fn)
    return names


def zip_carousel(out_dir: Path) -> str:
    zpath = out_dir / "carousel.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(out_dir.glob("slide-*.png")):
            zf.write(f, arcname=f.name)
    return str(zpath.name)
