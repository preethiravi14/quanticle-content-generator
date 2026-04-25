"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  type Brand,
  type GenResult,
  type Platform,
  apiBase,
  apiGet,
  apiPost,
  captionUrl,
  downloadUrl,
  postLogo,
} from "@/lib/api";

type StudioTab = "setup" | "brief" | "preview" | "assets";

function Icon({ name, className, filled }: { name: string; className?: string; filled?: boolean }) {
  return (
    <span
      className={`material-symbols-outlined ${className ?? ""}`}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}

function swatchFor(hex: string) {
  if (/^#([0-9A-Fa-f]{6})$/.test(hex)) return hex;
  return "#333531";
}

const platformConfig: { value: Platform; label: string; icon: string }[] = [
  { value: "linkedin", label: "LinkedIn", icon: "work" },
  { value: "instagram", label: "Instagram", icon: "photo_camera" },
  { value: "x", label: "X", icon: "tag" },
];

function suggestionFor(platform: Platform) {
  if (platform === "instagram") {
    return "Your topic pairs well with high-contrast minimalist photography for Instagram.";
  }
  if (platform === "x") {
    return "Short, sharp hooks perform well on X with a single clear stat or takeaway.";
  }
  return "LinkedIn audiences often engage with a clear point of view and a crisp CTA.";
}

export default function Home() {
  const [env, setEnv] = useState<{ openai: boolean; figma: boolean } | null>(null);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [saving, setSaving] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [last, setLast] = useState<GenResult | null>(null);
  const [briefs, setBriefs] = useState<Record<string, unknown>[]>([]);
  const [tab, setTab] = useState<StudioTab>("setup");
  const [copyDone, setCopyDone] = useState(false);

  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [outputFormat, setOutputFormat] = useState<"static" | "carousel">("static");
  const [keyMessage, setKeyMessage] = useState("");
  const [slideCount, setSlideCount] = useState(5);
  const [imgIndex, setImgIndex] = useState(0);

  const imageFiles = useMemo(
    () => last?.files.filter((f) => f.endsWith(".png")) ?? [],
    [last]
  );

  const load = useCallback(async () => {
    setErr(null);
    try {
      const [b, e, h] = await Promise.all([
        apiGet<Brand>("/api/brand"),
        apiGet<{ openai: boolean; figma: boolean }>("/api/env"),
        apiGet<Record<string, unknown>[]>("/api/briefs"),
      ]);
      setBrand(b);
      setEnv(e);
      setBriefs(h);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to load");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (imageFiles.length) {
      setImgIndex((i) => Math.min(i, imageFiles.length - 1));
    }
  }, [imageFiles.length]);

  async function saveBrand(e?: React.FormEvent) {
    e?.preventDefault();
    if (!brand) return;
    setSaving(true);
    setErr(null);
    try {
      const b = await apiPost<Brand>("/api/brand", brand);
      setBrand(b);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function onLogoChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0];
    if (!f) return;
    setErr(null);
    try {
      await postLogo(f);
      void load();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    }
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    setGenLoading(true);
    setErr(null);
    setLast(null);
    try {
      const res = await apiPost<GenResult>("/api/generate", {
        topic,
        platform,
        output_format: outputFormat,
        key_message: keyMessage,
        slide_count: slideCount,
      });
      setLast(res);
      setTab("preview");
      const h = await apiGet<Record<string, unknown>[]>("/api/briefs");
      setBriefs(h);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenLoading(false);
    }
  }

  function exportAll() {
    if (!last) return;
    const urls: { href: string; name: string }[] = [
      { href: captionUrl(last.id), name: "caption.txt" },
      ...last.files.map((name) => ({ href: downloadUrl(last.id, name), name })),
    ];
    urls.forEach((u, i) => {
      setTimeout(() => {
        const a = document.createElement("a");
        a.href = u.href;
        a.download = u.name;
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, i * 350);
    });
  }

  async function copyBody() {
    if (!last) return;
    try {
      await navigator.clipboard.writeText(last.text.body_copy);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    } catch {
      setErr("Could not copy to clipboard");
    }
  }

  if (!brand) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <p className="font-body text-mint">Loading Studio Lite…</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden pb-24 md:pb-12">
      <header className="fixed top-0 z-50 flex w-full items-center justify-between border-b border-white/20 bg-[#222F30]/60 px-4 py-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] backdrop-blur-2xl sm:px-6">
        <div className="flex items-center gap-3">
          <Icon name="blur_on" className="text-slate-50" />
          <h1 className="font-headline text-xl font-bold tracking-tighter text-slate-50">
            Studio Lite
          </h1>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <nav className="hidden items-center gap-6 font-headline text-sm font-medium tracking-tight md:flex">
            {(
              [
                ["setup", "Setup"],
                ["brief", "Brief"],
                ["preview", "Preview"],
                ["assets", "Assets"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={
                  tab === id
                    ? "text-mint drop-shadow-[0_0_8px_rgba(201,232,204,0.35)]"
                    : "text-slate-400 transition-colors hover:rounded-full hover:bg-white/10 hover:px-3 hover:py-1 hover:text-slate-100"
                }
              >
                {label}
              </button>
            ))}
          </nav>
          <div
            className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-primary-container text-xs font-bold text-mint"
            title={brand.brand_name || "Brand"}
          >
            {(brand.brand_name || "Q").slice(0, 1).toUpperCase()}
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed -left-20 top-1/4 -z-10 h-96 w-96 rounded-full bg-secondary/10 blur-[120px]" />
      <div className="pointer-events-none fixed -right-20 bottom-1/4 -z-10 h-96 w-96 rounded-full bg-tertiary/10 blur-[120px]" />

      <main className="mx-auto max-w-7xl px-4 pt-28 sm:px-6 lg:pt-32">
        {err && (
          <div
            className="mb-6 rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-on-error-container"
            role="alert"
          >
            {err}
          </div>
        )}

        {env && (
          <p className="mb-4 text-center text-xs text-on-surface-variant md:text-left">
            {env.openai ? "LLM: connected" : "LLM: mock copy (add OPENAI_API_KEY)"} · Figma: stored as
            reference
          </p>
        )}

        {tab === "setup" && (
          <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
            <div className="flex flex-col gap-8 lg:col-span-5">
              <div>
                <span className="inline-block rounded-full border border-tertiary/20 bg-tertiary/10 px-3 py-1 font-label text-label-md uppercase tracking-widest text-tertiary">
                  Phase 01: Connect
                </span>
                <h2 className="mt-3 font-headline text-4xl font-bold text-on-surface md:text-5xl">
                  Sync your Figma ecosystem.
                </h2>
                <p className="mt-2 max-w-md font-body text-body-lg text-on-surface-variant">
                  Store your file link and local brand rules — colors, type, and logo — for the
                  content engine. Deep Figma parsing is optional; values are editable and saved
                  on-device.
                </p>
              </div>

              <form onSubmit={saveBrand} className="glass-panel space-y-6 rounded-2xl p-8">
                <div className="space-y-2">
                  <label className="ml-1 font-label text-label-md uppercase text-on-surface-variant">
                    Figma file URL
                  </label>
                  <div className="group relative">
                    <input
                      className="input-glass"
                      type="url"
                      placeholder="https://www.figma.com/design/…"
                      value={brand.figma_url}
                      onChange={(e) => setBrand({ ...brand, figma_url: e.target.value })}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">
                      <Icon name="link" />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="ml-1 font-label text-label-md uppercase text-on-surface-variant">
                    Brand name
                  </label>
                  <input
                    className="input-glass"
                    value={brand.brand_name}
                    onChange={(e) => setBrand({ ...brand, brand_name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-label-md uppercase text-on-surface-variant">
                      Primary
                    </label>
                    <div className="flex gap-2">
                      <input
                        className="input-glass flex-1 font-mono text-sm"
                        value={brand.primary_color}
                        onChange={(e) => setBrand({ ...brand, primary_color: e.target.value })}
                        pattern="^#([0-9A-Fa-f]{6})$"
                      />
                      <div
                        className="h-12 w-12 shrink-0 rounded-lg border border-white/20"
                        style={{ background: swatchFor(brand.primary_color) }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-label-md uppercase text-on-surface-variant">
                      Secondary
                    </label>
                    <div className="flex gap-2">
                      <input
                        className="input-glass flex-1 font-mono text-sm"
                        value={brand.secondary_color}
                        onChange={(e) => setBrand({ ...brand, secondary_color: e.target.value })}
                        pattern="^#([0-9A-Fa-f]{6})$"
                      />
                      <div
                        className="h-12 w-12 shrink-0 rounded-lg border border-white/20"
                        style={{ background: swatchFor(brand.secondary_color) }}
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-label text-label-md uppercase text-on-surface-variant">
                    Font stack (CSS)
                  </label>
                  <input
                    className="input-glass font-mono text-sm"
                    value={brand.font_family}
                    onChange={(e) => setBrand({ ...brand, font_family: e.target.value })}
                  />
                </div>
                <div>
                  <p className="mb-1 font-label text-label-md uppercase text-on-surface-variant">
                    Logo (PNG / JPG)
                  </p>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-secondary-container file:px-3 file:py-1.5 file:font-label file:text-on-secondary"
                    onChange={onLogoChange}
                  />
                  {brand.has_logo && (
                    <p className="mt-2 text-xs text-secondary">Logo saved locally</p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-label text-label-md uppercase text-on-surface-variant">
                    Tone notes
                  </label>
                  <textarea
                    className="input-glass min-h-[88px] resize-none"
                    value={brand.tone_notes}
                    onChange={(e) => setBrand({ ...brand, tone_notes: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-secondary to-tertiary py-4 font-headline text-headline-md font-bold text-on-secondary shadow-cta transition hover:brightness-110 active:scale-95 disabled:opacity-50"
                >
                  <span>{saving ? "Saving…" : "Connect & save brand"}</span>
                  <Icon name="bolt" filled />
                </button>
              </form>

              <div className="glass-card specular flex items-start gap-4 rounded-2xl border border-white/10 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Icon name="verified_user" className="text-tertiary" />
                </div>
                <div>
                  <h4 className="font-headline text-base text-on-surface">Local-first</h4>
                  <p className="mt-1 font-body text-sm text-on-surface-variant">
                    No database — brand JSON and generated files stay in your project-data folder. We
                    only use your Figma link as a reference in this workspace.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-7">
              <div className="glass-card specular flex flex-col items-center gap-5 rounded-2xl p-8 text-center">
                <div className="mb-2 flex w-full items-center justify-between">
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Brand logo
                  </span>
                  <Icon name="more_vert" className="text-on-surface-variant" />
                </div>
                <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 px-10 py-8">
                  {brand.has_logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`${apiBase()}/api/brand/logo`}
                      alt="Logo"
                      className="mx-auto max-h-16 object-contain"
                    />
                  ) : null}
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-white to-slate-400">
                      <Icon name="all_inclusive" className="text-background text-sm font-bold" />
                    </div>
                    <span className="font-headline text-2xl tracking-tight text-slate-50">
                      {brand.brand_name || "Your brand"}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant">Renders in templates when present</p>
              </div>

              <div className="glass-card specular space-y-5 rounded-2xl p-8">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Color system
                  </span>
                  <Icon name="palette" className="text-on-surface-variant" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Primary", c: brand.primary_color },
                    { label: "Secondary", c: brand.secondary_color },
                    { label: "UI deep", c: "#222F30" },
                    { label: "Surface high", c: "#333531" },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1.5 text-center">
                      <div
                        className="h-14 rounded-lg border border-white/20 shadow-md"
                        style={{ background: swatchFor(row.c) }}
                      />
                      <p className="font-label text-[10px] uppercase text-on-surface-variant">
                        {row.c}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card specular space-y-4 rounded-2xl p-8 md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Typography pairing
                  </span>
                  <div className="flex gap-2">
                    <span className="rounded border border-white/10 bg-white/10 px-2 py-0.5 text-[10px] text-on-surface">
                      Space Grotesk
                    </span>
                    <span className="rounded border border-white/10 bg-white/10 px-2 py-0.5 text-[10px] text-on-surface">
                      Manrope
                    </span>
                  </div>
                </div>
                <div className="space-y-4 border-b border-white/5 pb-4">
                  <h3 className="font-headline text-headline-lg text-slate-50">Visual hierarchy</h3>
                  <p className="font-label text-label-md uppercase text-on-surface-variant">
                    H1 / Space Grotesk
                  </p>
                </div>
                <p className="font-body text-body-lg leading-relaxed text-on-surface-variant">
                  Experience design that feels like light through glass. Templates keep your outputs
                  consistent while copy adapts to each platform.
                </p>
                <p className="font-label text-label-md uppercase text-on-surface-variant">
                  Body / Manrope
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "brief" && (
          <form className="max-w-5xl" onSubmit={generate}>
            <div className="mb-8">
              <span className="text-secondary font-label text-label-md uppercase tracking-widest">
                Workspace / New content
              </span>
              <h2 className="mt-2 font-headline text-4xl font-bold text-slate-50">
                Draft your creative brief
              </h2>
              <p className="mt-2 max-w-2xl font-body text-body-lg text-on-surface-variant">
                Define your core message and platform. The engine will craft copy and template-backed
                visuals saved to disk.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-8 lg:col-span-8">
                <div className="glass-panel flex flex-col gap-8 rounded-3xl p-8">
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 font-label text-label-md uppercase text-slate-400">
                      <Icon name="subject" className="text-sm" />
                      Topic
                    </label>
                    <input
                      className="input-glass font-body text-body-lg"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. The future of on-brand generative design"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 font-label text-label-md uppercase text-slate-400">
                      <Icon name="key" className="text-sm" />
                      Key message
                    </label>
                    <textarea
                      className="input-glass min-h-[120px] resize-none font-body"
                      rows={4}
                      value={keyMessage}
                      onChange={(e) => setKeyMessage(e.target.value)}
                      placeholder="What should the audience remember?"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {platformConfig.map((p) => {
                    const active = platform === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPlatform(p.value)}
                        className={
                          "glass-panel flex flex-col items-center gap-3 rounded-2xl p-6 transition active:scale-95 " +
                          (active
                            ? "ring-1 ring-secondary/30 border-secondary/40 bg-white/10"
                            : "specular")
                        }
                      >
                        <div
                          className={
                            "flex h-12 w-12 items-center justify-center rounded-full " +
                            (active
                              ? "bg-secondary-container text-secondary"
                              : "bg-surface-container text-slate-400")
                          }
                        >
                          <Icon name={p.icon} className="text-2xl" />
                        </div>
                        <span className="font-label text-label-md text-slate-50">{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-6 lg:col-span-4">
                <div className="glass-panel rounded-3xl p-6">
                  <h3 className="mb-4 flex items-center gap-2 font-label text-label-md uppercase text-slate-400">
                    <Icon name="dashboard" className="text-sm" />
                    Format
                  </h3>
                  <div className="flex flex-col gap-2">
                    <label
                      className={
                        "flex cursor-pointer items-center rounded-2xl border p-4 transition hover:bg-white/5 " +
                        (outputFormat === "static"
                          ? "border-white/20 bg-white/10"
                          : "border-transparent")
                      }
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        checked={outputFormat === "static"}
                        onChange={() => setOutputFormat("static")}
                      />
                      <div>
                        <span className="block text-slate-50">Static post</span>
                        <span className="text-xs text-slate-500">Hero + infographic</span>
                      </div>
                      <span className="ml-auto text-secondary">
                        {outputFormat === "static" ? (
                          <Icon name="check_circle" filled className="text-2xl" />
                        ) : (
                          <Icon name="circle" className="text-2xl text-slate-600" />
                        )}
                      </span>
                    </label>
                    <label
                      className={
                        "flex cursor-pointer items-center rounded-2xl border p-4 transition hover:bg-white/5 " +
                        (outputFormat === "carousel"
                          ? "border-white/20 bg-white/10"
                          : "border-transparent")
                      }
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        checked={outputFormat === "carousel"}
                        onChange={() => setOutputFormat("carousel")}
                      />
                      <div>
                        <span className="block text-slate-50">Carousel</span>
                        <span className="text-xs text-slate-500">Branded slide set + ZIP</span>
                      </div>
                      <span className="ml-auto text-secondary">
                        {outputFormat === "carousel" ? (
                          <Icon name="check_circle" filled className="text-2xl" />
                        ) : (
                          <Icon name="circle" className="text-2xl text-slate-600" />
                        )}
                      </span>
                    </label>
                  </div>
                </div>

                {outputFormat === "carousel" && (
                  <div className="glass-panel rounded-3xl p-6">
                    <label className="font-label text-label-md uppercase text-slate-400">
                      Slide count
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={10}
                      className="input-glass mt-2"
                      value={slideCount}
                      onChange={(e) => setSlideCount(parseInt(e.target.value, 10) || 5)}
                    />
                  </div>
                )}

                <div className="glass-panel group relative overflow-hidden rounded-3xl p-0">
                  <div className="from-background/80 absolute inset-0 z-10 bg-gradient-to-t to-transparent" />
                  <div
                    className="relative h-40 bg-cover bg-center opacity-40 grayscale transition group-hover:grayscale-0"
                    style={{
                      backgroundImage:
                        "linear-gradient(120deg, rgba(34,47,48,0.8), rgba(18,20,16,0.9)), radial-gradient(ellipse at 30% 20%, rgba(162,209,178,0.2), transparent)",
                    }}
                  />
                  <div className="relative z-20 p-6">
                    <div className="mb-1 flex items-center gap-1">
                      <Icon name="auto_awesome" filled className="text-tertiary text-sm" />
                      <span className="text-xs font-label text-tertiary">Smart suggestion</span>
                    </div>
                    <p className="text-sm italic text-on-surface-variant">
                      &ldquo;{suggestionFor(platform)}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-center">
              <button
                type="submit"
                disabled={genLoading || !topic.trim()}
                className="group relative overflow-hidden rounded-full bg-gradient-to-r from-secondary to-tertiary px-10 py-4 font-headline text-lg font-semibold text-on-secondary shadow-cta-lg transition hover:shadow-[0_0_60px_rgba(162,209,178,0.4)] active:scale-95 disabled:opacity-50"
              >
                <span className="relative z-10 flex items-center gap-2">
                  {genLoading ? "Generating…" : "Generate content"}
                  <Icon name="bolt" filled />
                </span>
                <div className="absolute inset-0 translate-y-full bg-white/20 transition group-hover:translate-y-0" />
              </button>
            </div>
          </form>
        )}

        {tab === "preview" && (
          <div className="max-w-7xl">
            {!last ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <p className="font-body text-on-surface-variant">
                  No generation yet. Open <strong className="text-mint">Brief</strong> and run
                  &ldquo;Generate content&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setTab("brief")}
                  className="mt-6 text-secondary underline"
                >
                  Go to brief
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 glass-panel">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-tertiary" />
                  <span className="font-label text-label-md text-tertiary">Generated preview</span>
                </div>
                <h2 className="font-headline text-headline-lg">Refine your vision</h2>
                <p className="mt-1 max-w-2xl text-on-surface-variant">
                  Review copy and template renders before export.
                </p>

                <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-5">
                    <div className="glass-panel relative overflow-hidden rounded-2xl p-8">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="flex items-center gap-2 font-headline text-headline-md text-on-surface">
                          <Icon name="edit_note" className="text-secondary" />
                          Body copy
                        </h3>
                        <button
                          type="button"
                          onClick={() => void copyBody()}
                          className="specular flex items-center gap-1 rounded-lg border border-tertiary/20 bg-tertiary/10 px-3 py-2 font-label text-label-md text-tertiary"
                        >
                          <Icon name="content_copy" className="text-lg" />
                          {copyDone ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <div className="font-body text-body-md leading-relaxed text-on-surface/90">
                        {last.text.body_copy}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 lg:col-span-7">
                    <div className="glass-panel rounded-2xl p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="flex items-center gap-2 font-headline text-headline-md text-on-surface">
                          <Icon name="auto_awesome_motion" className="text-secondary" />
                          Branded creative
                        </h3>
                        {imageFiles.length > 1 && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setImgIndex((i) => (i + imageFiles.length - 1) % imageFiles.length)
                              }
                              className="specular flex h-9 w-9 items-center justify-center rounded-full glass-panel"
                            >
                              <Icon name="chevron_left" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setImgIndex((i) => (i + 1) % imageFiles.length)}
                              className="specular flex h-9 w-9 items-center justify-center rounded-full glass-panel"
                            >
                              <Icon name="chevron_right" />
                            </button>
                          </div>
                        )}
                      </div>
                      {imageFiles.length > 0 && (
                        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto">
                          {imageFiles.map((f, i) => (
                            <div
                              key={f}
                              className="relative w-full min-w-full snap-center overflow-hidden rounded-2xl border border-white/20 md:min-w-[480px] aspect-[1.91/1] sm:aspect-square"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={downloadUrl(last.id, f)}
                                alt={f}
                                className="h-full w-full object-contain"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      {imageFiles.length > 0 && (
                        <div className="mt-3 flex justify-center gap-1">
                          {imageFiles.map((f, k) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setImgIndex(k)}
                              className={
                                k === imgIndex
                                  ? "h-1.5 w-8 rounded-full bg-tertiary"
                                  : "h-1.5 w-1.5 rounded-full bg-white/20"
                              }
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setTab("brief")}
                        className="specular flex flex-1 items-center justify-center gap-2 rounded-xl glass-panel py-3 font-headline text-on-surface"
                      >
                        <Icon name="refresh" />
                        New brief
                      </button>
                      <button
                        type="button"
                        onClick={exportAll}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-tertiary to-secondary py-3 font-headline text-on-tertiary shadow-[0_8px_32px_rgba(162,209,178,0.2)]"
                      >
                        <Icon name="download" />
                        Export all
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {tab === "assets" && (
          <div className="max-w-6xl">
            {last && (
              <div className="relative mb-8 flex flex-col gap-4 overflow-hidden rounded-2xl glass-panel p-6 md:flex-row md:items-center md:justify-between">
                <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-tertiary/10 blur-[80px]" />
                <div className="relative z-10">
                  <span className="mb-1 block font-label text-label-md text-tertiary">
                    Current batch
                  </span>
                  <h2 className="font-headline text-headline-lg">Export final assets</h2>
                  <p className="mt-1 max-w-md text-on-surface-variant">
                    Download caption, PNGs, and ZIP (carousel) from your last run.
                  </p>
                </div>
                <div className="relative z-10 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <a
                    href={captionUrl(last.id)}
                    download
                    className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-secondary to-tertiary px-4 py-3 text-sm font-bold text-on-tertiary shadow-[0_0_24px_rgba(201,232,204,0.3)]"
                  >
                    <Icon name="download_for_offline" />
                    Download caption
                  </a>
                  <button
                    type="button"
                    onClick={exportAll}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm text-on-surface specular"
                  >
                    <Icon name="archive" />
                    Staggered export all
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 items-start gap-gutter lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {last && (
                  <>
                    <h3 className="mb-2 flex items-center gap-2 px-1 font-headline text-headline-md text-on-surface">
                      <Icon name="folder_zip" className="text-secondary" />
                      Current package
                    </h3>
                    {last.files.map((name) => (
                        <div
                          key={name}
                          className="specular flex items-center justify-between gap-2 rounded-lg glass-panel p-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/5 bg-surface-container-highest text-on-surface-variant">
                              {name.endsWith(".png") ? (
                                <Icon name="image" />
                              ) : name.endsWith(".zip") ? (
                                <Icon name="inventory_2" />
                              ) : (
                                <Icon name="description" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-100">{name}</p>
                              <p className="text-xs text-on-surface-variant">Local file</p>
                            </div>
                          </div>
                          <a
                            href={
                              name === "caption.txt"
                                ? captionUrl(last.id)
                                : downloadUrl(last.id, name)
                            }
                            download
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-on-surface-variant hover:text-white"
                          >
                            <Icon name="download" />
                          </a>
                        </div>
                    ))}
                  </>
                )}
                {!last && (
                  <p className="text-on-surface-variant">Run a generation to see files here.</p>
                )}
              </div>

              <aside className="space-y-3">
                <h3 className="px-1 font-headline text-headline-md">History</h3>
                {briefs.slice(0, 6).map((b) => {
                  const id = b._id as string;
                  const br = b.brief as { topic?: string; platform?: string } | undefined;
                  return (
                    <div
                      key={id}
                      className="border-l-2 border-secondary/40 glass-panel p-4"
                    >
                      <div className="mb-1 flex justify-between text-[10px] text-on-surface-variant">
                        <span className="text-xs font-bold uppercase tracking-widest text-secondary">
                          {br?.platform}
                        </span>
                      </div>
                      <h5 className="mb-1 text-sm font-bold text-slate-100">
                        {br?.topic?.slice(0, 80) || "Run"}
                      </h5>
                      <a
                        href={captionUrl(id)}
                        className="text-xs font-bold text-tertiary hover:underline"
                      >
                        Download caption
                      </a>
                    </div>
                  );
                })}
                {briefs.length === 0 && (
                  <p className="text-sm text-on-surface-variant">No history yet.</p>
                )}
              </aside>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 z-50 w-full border-t border-white/10 bg-[#222F30]/80 py-2 shadow-nav backdrop-blur-3xl md:hidden">
        <div className="flex justify-around px-2 text-[10px] font-headline font-medium uppercase tracking-widest text-slate-50">
          {(
            [
              ["setup", "branding_watermark", "Setup"],
              ["brief", "edit_note", "Brief"],
              ["preview", "auto_awesome_motion", "Preview"],
              ["assets", "download_for_offline", "Assets"],
            ] as const
          ).map(([id, icon, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={
                "flex flex-col items-center py-1 " +
                (tab === id
                  ? "text-mint drop-shadow-[0_0_12px_rgba(201,232,204,0.4)]"
                  : "text-slate-500 opacity-70")
              }
            >
              <Icon name={icon} className="mb-0.5 text-xl" />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
