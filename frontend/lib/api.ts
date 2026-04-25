export const apiBase = () => process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const base = apiBase;

export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${base()}${path}`, { cache: "no-store" });
  if (!r.ok) throw new Error(await r.text());
  return r.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${base()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json() as Promise<T>;
}

export function downloadUrl(briefId: string, name: string) {
  return `${base()}/api/download/file?brief_id=${encodeURIComponent(
    briefId
  )}&name=${encodeURIComponent(name)}`;
}

export function captionUrl(briefId: string) {
  return `${base()}/api/download/caption?brief_id=${encodeURIComponent(briefId)}`;
}

export type Platform = "linkedin" | "instagram" | "x";
export type OutputFormat = "static" | "carousel";

export type Brand = {
  brand_name: string;
  figma_url: string;
  primary_color: string;
  secondary_color: string;
  font_family: string;
  tone_notes: string;
  template_note: string;
  has_logo?: boolean;
};

export type Brief = {
  topic: string;
  platform: Platform;
  output_format: OutputFormat;
  key_message: string;
  slide_count: number;
};

export type GenResult = {
  id: string;
  brand_name: string;
  brief: Brief;
  text: {
    body_copy: string;
    image_headline: string;
    infographic_title: string;
    infographic_subtitle: string;
    infographic_bullets: string[];
    slides: { title: string; body: string }[];
  };
  files: string[];
};

export async function postLogo(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch(`${base()}/api/brand/logo`, {
    method: "POST",
    body: fd,
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json() as Promise<{ ok: boolean }>;
}
