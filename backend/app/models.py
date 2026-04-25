from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

Platform = Literal["linkedin", "instagram", "x"]
OutputFormat = Literal["static", "carousel"]


class BrandConfig(BaseModel):
    brand_name: str = Field(default="", max_length=200)
    figma_url: str = Field(default="")
    primary_color: str = Field(default="#0f172a", pattern=r"^#[0-9A-Fa-f]{6}$")
    secondary_color: str = Field(default="#4f46e5", pattern=r"^#[0-9A-Fa-f]{6}$")
    font_family: str = Field(default="Inter, system-ui, sans-serif", max_length=200)
    tone_notes: str = Field(default="", max_length=4000)
    template_note: str = Field(default="balanced", max_length=200)
    has_logo: bool = False

    @classmethod
    def file_defaults(cls) -> "BrandConfig":
        return cls()


class BriefIn(BaseModel):
    topic: str = Field(min_length=1, max_length=2000)
    platform: Platform
    output_format: OutputFormat
    key_message: str = Field(default="", max_length=2000)
    slide_count: int = Field(default=5, ge=3, le=10)


class SlideText(BaseModel):
    title: str
    body: str


class GeneratedText(BaseModel):
    body_copy: str
    image_headline: str
    infographic_title: str
    infographic_subtitle: str
    infographic_bullets: list[str] = Field(default_factory=list)
    slides: list[SlideText] = Field(default_factory=list)
