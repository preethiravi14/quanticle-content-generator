from __future__ import annotations

import json
import re
from typing import Any

from openai import AsyncOpenAI

from app.config import settings
from app.models import (
    BrandConfig,
    BriefIn,
    GeneratedText,
    OutputFormat,
    Platform,
    SlideText,
)

SYSTEM = """You are a senior brand and social copywriter. Return ONLY valid JSON.
No markdown fences. Keys must match the user schema exactly."""


def _platform_style(platform: Platform) -> str:
    if platform == "linkedin":
        return "Professional, thought-leadership, clear paragraphs, ~120–220 words body."
    if platform == "instagram":
        return "Punchy, short lines, emojis optional sparingly, ~40–80 words body."
    return "X: sharp, <280 character body; minimal words on image overlays."


def _mock_gen(brief: BriefIn, brand: BrandConfig) -> GeneratedText:
    topic = brief.topic[:120]
    body = (
        f"At {brand.brand_name or 'our brand'}, we're focused on: {topic}. "
        f"This {_platform_style(brief.platform)}"
    )
    if brief.output_format == "carousel" and len(body) > 200:
        body = body[:200] + "…"
    slides: list[SlideText] = []
    if brief.output_format == "carousel":
        n = min(max(brief.slide_count, 3), 10)
        title_bodies: list[tuple[str, str]] = [
            ("Opening", f"Context on: {topic}"),
            ("Key insight", "A concise takeaway your audience can use."),
            ("What’s next", "A clear, single next step or CTA."),
        ]
        for i in range(n):
            if i < 3:
                t, b = title_bodies[i]
            else:
                t, b = (f"Slide {i + 1}", "Supporting point aligned with the topic.")
            slides.append(SlideText(title=t, body=b))
    return GeneratedText(
        body_copy=body,
        image_headline=topic,
        infographic_title=topic,
        infographic_subtitle=brief.key_message or "Clarity, consistency, and craft.",
        infographic_bullets=["One", "Two", "Three short proof points."],
        slides=slides,
    )


async def generate_structured_text(
    brief: BriefIn, brand: BrandConfig
) -> GeneratedText:
    if not settings.openai_api_key:
        return _mock_gen(brief, brand)

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    fmt = "static" if brief.output_format == "static" else "carousel"
    user = f"""Create social content JSON for {fmt} post.

Brand name: {brand.brand_name or "Brand"}
Brand tone notes: {brand.tone_notes or "confident, clear, human"}
Platform: {brief.platform} — follow this style: {_platform_style(brief.platform)}
Topic: {brief.topic}
Key message (optional): {brief.key_message or "n/a"}
If carousel: produce exactly {brief.slide_count} slides (3–10), each with title and body.

Return JSON with this exact shape:
{{
  "body_copy": "string",
  "image_headline": "string",
  "infographic_title": "string",
  "infographic_subtitle": "string",
  "infographic_bullets": ["string", "string", "string"],
  "slides": [{{"title": "string", "body": "string"}}]
}}

For static post, "slides" can be an empty array.
For carousel, "slides" must have {brief.slide_count} items, title slide first.
"""

    resp = await client.chat.completions.create(
        model=settings.openai_model,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": user},
        ],
    )
    text = (resp.choices[0].message.content or "").strip()
    # tolerate accidental fences
    text = re.sub(r"^```json\s*|\s*```$", "", text, flags=re.IGNORECASE | re.MULTILINE)
    data: dict[str, Any] = json.loads(text)
    slides_raw = data.get("slides") or []
    slides: list[SlideText] = []
    for s in slides_raw:
        if isinstance(s, dict) and s.get("title") and s.get("body") is not None:
            slides.append(
                SlideText(
                    title=str(s["title"])[:200], body=str(s.get("body", ""))[:800]
                )
            )
    bullets = data.get("infographic_bullets") or []
    if not isinstance(bullets, list):
        bullets = []
    bullets = [str(b)[:200] for b in bullets[:8]]

    if brief.output_format == "carousel":
        need = min(max(brief.slide_count, 3), 10)
        while len(slides) < need:
            slides.append(
                SlideText(
                    title=f"Slide {len(slides) + 1}",
                    body=f"Supporting point aligned with: {brief.topic[:100]}",
                )
            )
        slides = slides[:need]  # also trims if the model returned extra slides
    else:
        slides = []

    return GeneratedText(
        body_copy=str(data.get("body_copy", ""))[:8000],
        image_headline=str(data.get("image_headline", brief.topic))[:200],
        infographic_title=str(data.get("infographic_title", brief.topic))[:200],
        infographic_subtitle=str(data.get("infographic_subtitle", ""))[:300],
        infographic_bullets=bullets,
        slides=slides,
    )
