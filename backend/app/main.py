from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import aiofiles
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from app.config import settings
from app.llm_service import generate_structured_text
from app.models import BrandConfig, BriefIn
from app.render_service import (
    render_carousel,
    render_static_pack,
    zip_carousel,
)
from app.storage import (
    brief_path,
    ensure_layout,
    generated_dir,
    list_briefs_latest,
    logo_path,
    new_brief_id,
    read_brand,
    safe_brief_id,
    write_brief,
    write_brand,
)

app = FastAPI(title="Brand Content Studio Lite", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ensure_layout()


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/brand", response_model=BrandConfig)
async def get_brand() -> BrandConfig:
    cfg, _ = await read_brand()
    return cfg


@app.post("/api/brand", response_model=BrandConfig)
async def post_brand(body: BrandConfig) -> BrandConfig:
    await write_brand(body)
    cfg, _ = await read_brand()
    return cfg


@app.get("/api/brand/logo")
async def get_brand_logo() -> FileResponse:
    p = logo_path()
    if not p.is_file():
        raise HTTPException(404, "No logo")
    suf = p.suffix.lower()
    media = "image/png" if suf == ".png" else "image/jpeg" if suf in (".jpg", ".jpeg") else "application/octet-stream"
    return FileResponse(p, media_type=media, filename="logo" + p.suffix)


@app.post("/api/brand/logo")
async def upload_logo(file: UploadFile = File(...)) -> JSONResponse:
    if not file.filename:
        raise HTTPException(400, "No filename")
    ensure_layout()
    data = await file.read()
    if len(data) > 8_000_000:
        raise HTTPException(400, "File too large")
    p = logo_path()
    p.write_bytes(data)
    return JSONResponse({"ok": True, "path": "brand-config/logo.png"})


@app.post("/api/generate")
async def generate(brief: BriefIn) -> JSONResponse:
    ensure_layout()
    brand, _ = await read_brand()
    text = await generate_structured_text(brief, brand)
    bid = new_brief_id()
    gdir = generated_dir(bid)
    gdir.mkdir(parents=True, exist_ok=True)

    caption = text.body_copy
    cap_path = gdir / "caption.txt"
    async with aiofiles.open(cap_path, "w", encoding="utf-8") as f:
        await f.write(caption)

    created: list[str] = [cap_path.name]
    if brief.output_format == "static":
        imgs = await render_static_pack(brand, brief.platform, text, gdir)
        created.extend(imgs)
    else:
        slides = await render_carousel(brand, brief.platform, text, gdir)
        created.extend(slides)
        zname = zip_carousel(gdir)
        created.append(zname)

    meta: dict[str, Any] = {
        "id": bid,
        "brief": brief.model_dump(),
        "text": text.model_dump(),
        "files": [Path(c).name for c in created],
        "brand_name": brand.brand_name,
    }
    await write_brief(bid, meta)
    return JSONResponse(meta)


@app.get("/api/briefs")
async def briefs() -> list[dict[str, Any]]:
    return list_briefs_latest(30)


@app.get("/api/briefs/{brief_id}")
async def one_brief(brief_id: str) -> JSONResponse:
    if not safe_brief_id(brief_id):
        raise HTTPException(400, "Invalid id")
    p = brief_path(brief_id).resolve()
    base = p.parent.resolve()
    if not p.is_file() or not str(p).startswith(str(base)):
        raise HTTPException(404, "Not found")
    data = json.loads(p.read_text(encoding="utf-8"))
    return JSONResponse(data)


@app.get("/api/download/caption")
async def download_caption(brief_id: str) -> FileResponse:
    if not safe_brief_id(brief_id):
        raise HTTPException(400, "Invalid id")
    path = generated_dir(brief_id) / "caption.txt"
    if not path.is_file():
        raise HTTPException(404, "Not found")
    return FileResponse(path, filename="caption.txt", media_type="text/plain")


@app.get("/api/download/file")
async def download_file(brief_id: str, name: str) -> FileResponse:
    if not safe_brief_id(brief_id):
        raise HTTPException(400, "Invalid id")
    base = generated_dir(brief_id).resolve()
    f = (base / name).resolve()
    if not str(f).startswith(str(base)) or not f.is_file():
        raise HTTPException(404, "Not found")
    return FileResponse(f, filename=name, media_type="application/octet-stream")


@app.get("/api/env")
def env_info() -> dict[str, bool]:
    return {
        "openai": bool(settings.openai_api_key),
        "figma": bool(settings.figma_token),
    }
