'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/* -----------------------------------------------------------------------------
   Ore colour picker: a stepped (4px-cell, pixelated) saturation/brightness
   well with a square pixel handle, Ore hue and alpha sliders, hex / RGB / HSL
   fields with validation, preset and recent swatch slots, a previous/current
   chip and an EyeDropper button where the browser has one.
   --------------------------------------------------------------------------- */

export interface RGB {
  r: number;
  g: number;
  b: number;
}
export interface HSL {
  h: number;
  s: number;
  l: number;
}
export interface HSV {
  h: number;
  s: number;
  v: number;
}
export interface ColorPickerDetail {
  rgb: RGB;
  hsl: HSL;
  hsv: HSV;
  /** 0–1 */
  alpha: number;
}
export interface ColorSwatch {
  name: string;
  value: string;
}
export type ColorPickerFormat = 'hex' | 'rgb' | 'hsl';

export interface ColorPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Controlled colour (#rgb, #rrggbb or #rrggbbaa). */
  value?: string;
  /** Starting colour when uncontrolled. Default '#e1be7b'. */
  defaultValue?: string;
  /** Fires on every change (drag, keys, typing, swatches). */
  onChange?: (hex: string, detail: ColorPickerDetail) => void;
  /** Fires when a pick settles (pointer up, Enter, swatch, eyedropper, field blur). */
  onChangeComplete?: (hex: string, detail: ColorPickerDetail) => void;
  /** Show the alpha slider and alpha field; hex gains 2 alpha digits below 100%. */
  alpha?: boolean;
  /** Preset swatches. Default: the Vantablack palette plus Minecraft dyes. */
  presets?: ColorSwatch[];
  /** Show the recent colours row. Default true. */
  showRecent?: boolean;
  /** Starting recent colours. */
  defaultRecent?: string[];
  /** How many recent colours to keep. Default 8. */
  maxRecent?: number;
  /** Offer the EyeDropper button (only where the browser supports it). Default true. */
  eyedropper?: boolean;
  /** Field mode shown first. Default 'hex'. */
  defaultFormat?: ColorPickerFormat;
  /** Name used in the picker's labels. Default 'Colour'. */
  label?: string;
  /** Height of the saturation/brightness well in px (multiple of 4). Default 160. */
  areaHeight?: number;
}

/* ------------------------------------------------------------- colour math */
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round = (n: number, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255) };
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const d = max - Math.min(rr, gg, bb);
  let h = 0;
  if (d) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const { h, s: sv, v } = rgbToHsv({ r, g, b });
  const l = v * (1 - sv / 2);
  const s = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return { h, s, l };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const v = l + s * Math.min(l, 1 - l);
  return hsvToRgb({ h, s: v ? 2 * (1 - l / v) : 0, v });
}

/** Parses #rgb, #rgba, #rrggbb or #rrggbbaa (the # is optional). */
export function parseHex(input: string): (RGB & { a: number }) | null {
  const m = input.trim().replace(/^#/, '');
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(m)) return null;
  const full = m.length <= 4 ? m.split('').map((c) => c + c).join('') : m;
  const n = (i: number) => parseInt(full.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? round(n(6) / 255, 3) : 1 };
}

export function toHex({ r, g, b }: RGB, a = 1): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}${a < 1 ? h(a * 255) : ''}`;
}

const luminance = ({ r, g, b }: RGB) => {
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

/** #1e1418 or #fbf9de, whichever reads better on the colour. */
export function readableTextOn(hex: string): string {
  const c = parseHex(hex);
  if (!c) return '#fbf9de';
  const L = luminance(c);
  const dark = (L + 0.05) / (luminance({ r: 0x1e, g: 0x14, b: 0x18 }) + 0.05);
  const light = (luminance({ r: 0xfb, g: 0xf9, b: 0xde }) + 0.05) / (L + 0.05);
  return dark >= light ? '#1e1418' : '#fbf9de';
}

/* ------------------------------------------------------------- presets */
export const VANTABLACK_PALETTE_COLORS: ColorSwatch[] = [
  { name: 'Gold', value: '#e1be7b' },
  { name: 'Light gold', value: '#ebcd92' },
  { name: 'Tan', value: '#be9a6e' },
  { name: 'Ivory', value: '#fbf9de' },
  { name: 'Parchment', value: '#dcd1bc' },
  { name: 'Plum', value: '#6e5c66' },
];

export const MINECRAFT_DYE_COLORS: ColorSwatch[] = [
  { name: 'White dye', value: '#f9fffe' },
  { name: 'Light gray dye', value: '#9d9d97' },
  { name: 'Gray dye', value: '#474f52' },
  { name: 'Black dye', value: '#1d1d21' },
  { name: 'Brown dye', value: '#835432' },
  { name: 'Red dye', value: '#b02e26' },
  { name: 'Orange dye', value: '#f9801d' },
  { name: 'Yellow dye', value: '#fed83d' },
  { name: 'Lime dye', value: '#80c71f' },
  { name: 'Green dye', value: '#5e7c16' },
  { name: 'Cyan dye', value: '#169c9c' },
  { name: 'Light blue dye', value: '#3ab3da' },
  { name: 'Blue dye', value: '#3c44aa' },
  { name: 'Purple dye', value: '#8932b8' },
  { name: 'Magenta dye', value: '#c74ebd' },
  { name: 'Pink dye', value: '#f38baa' },
];

const DEFAULT_PRESETS: ColorSwatch[] = [...VANTABLACK_PALETTE_COLORS.slice(0, 4), ...MINECRAFT_DYE_COLORS.slice(5, 15)];

/* ------------------------------------------------------------- canvases */
const CELL = 4; // px per drawn cell: hard 2px-grid steps, no smooth gradients

/** Canvas drawn at cell resolution and scaled up with nearest-neighbour. */
function StepCanvas({
  cols,
  rows,
  paint,
  version,
}: {
  cols: number;
  rows: number;
  paint: (x: number, y: number) => RGB;
  /** Redraw key: change it when what `paint` draws changes. */
  version: string | number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const painter = useRef(paint);
  painter.current = paint;
  useEffect(() => {
    const paint = painter.current;
    const c = ref.current;
    if (!c || cols <= 0 || rows <= 0) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = c.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;
    const img = ctx.createImageData(cols, rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const { r, g, b } = paint(x, y);
        const i = (y * cols + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [cols, rows, version]);
  return (
    <canvas
      ref={ref}
      width={Math.max(1, cols)}
      height={Math.max(1, rows)}
      aria-hidden="true"
      className="block"
      style={{ width: cols * CELL, height: rows * CELL, imageRendering: 'pixelated' }}
    />
  );
}

/** Width available to the picker's tracks, floored to whole cells. */
function useCellWidth(ref: React.RefObject<HTMLDivElement | null>, fallback = 256) {
  const [w, setW] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const inner = el.clientWidth;
      if (inner > 0) setW(Math.floor(inner / CELL) * CELL);
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

const CHECKER_A = { r: 0x45, g: 0x34, b: 0x3d };
const CHECKER_B = { r: 0x6e, g: 0x5c, b: 0x66 };

/* ------------------------------------------------------------- Ore channel slider */
interface ChannelProps {
  label: string;
  value: number;
  max: number;
  step: number;
  bigStep: number;
  valueText: string;
  width: number;
  paint: (x: number, y: number, cols: number) => RGB;
  paintVersion: string | number;
  onChange: (v: number) => void;
  onCommit: () => void;
}

function ChannelSlider({ label, value, max, step, bigStep, valueText, width, paint, paintVersion, onChange, onCommit }: ChannelProps) {
  const track = useRef<HTMLDivElement | null>(null);
  const [pressed, setPressed] = useState(false);
  const inner = Math.max(CELL, width - 4); // inside the 2px #7a6872 edge
  const cols = Math.floor(inner / CELL);
  const ratio = clamp(value / max, 0, 1);
  const x = Math.round((ratio * cols * CELL) / 2) * 2;

  const at = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r || r.width <= 4) return value;
    return clamp((clientX - r.left - 2) / (r.width - 4), 0, 1) * max;
  };

  return (
    <div
      className="relative cursor-pointer touch-none select-none py-[6px]"
      style={{ paddingLeft: 0 }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setPressed(true);
        onChange(at(e.clientX));
        (e.currentTarget.querySelector('[role="slider"]') as HTMLElement | null)?.focus({ preventScroll: true });
      }}
      onPointerMove={(e) => {
        if (pressed) onChange(at(e.clientX));
      }}
      onPointerUp={(e) => {
        if (!pressed) return;
        e.currentTarget.releasePointerCapture?.(e.pointerId);
        setPressed(false);
        onCommit();
      }}
      onPointerCancel={() => setPressed(false)}
    >
      <div ref={track} className="relative border-2 border-[#7a6872]" style={{ width: cols * CELL + 4 }}>
        <StepCanvas cols={cols} rows={4} paint={(cx, cy) => paint(cx, cy, cols)} version={paintVersion} />
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={Math.round(value)}
          aria-valuetext={valueText}
          className="mc-ore-slider-handle"
          data-pressed={pressed || undefined}
          style={{ left: x, top: -6 }}
          onKeyDown={(e) => {
            let next: number | null = null;
            const s = e.shiftKey ? bigStep : step;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = value + s;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = value - s;
            else if (e.key === 'PageUp') next = value + bigStep;
            else if (e.key === 'PageDown') next = value - bigStep;
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = max;
            if (next === null) return;
            e.preventDefault();
            onChange(clamp(next, 0, max));
          }}
          onKeyUp={(e) => {
            if (['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) onCommit();
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- field */
function Field({
  label,
  value,
  apply,
  prefix,
  maxLength,
  inputMode,
  error,
  keepInvalid,
  onCommit,
  step,
  max,
  className,
}: {
  label: string;
  value: string;
  apply: (text: string) => boolean;
  prefix?: string;
  maxLength?: number;
  inputMode?: 'numeric' | 'text';
  error: string;
  /** Keep an invalid draft (with its error) on blur instead of reverting. */
  keepInvalid?: boolean;
  onCommit: () => void;
  /** Arrow-key step for numeric fields. */
  step?: number;
  max?: number;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const shown = draft ?? value;

  const change = (text: string) => {
    setDraft(text);
    const ok = apply(text);
    setInvalid(!ok);
  };

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className="text-[#dcd1bc]">
        {label}
      </label>
      <div className={cn('mc-field flex h-[46px] min-w-0 items-center px-2', invalid && 'mc-field-invalid')}>
        {prefix && (
          <span aria-hidden="true" className="pr-[2px] text-[#aba092]">
            {prefix}
          </span>
        )}
        <input
          id={id}
          value={shown}
          inputMode={inputMode}
          maxLength={maxLength}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-err` : undefined}
          className="w-full min-w-0 bg-transparent text-base leading-5 text-[#fbf9de] uppercase outline-none"
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (!invalid) {
                setDraft(null);
                onCommit();
              }
            } else if (e.key === 'Escape') {
              setDraft(null);
              setInvalid(false);
            } else if (step && max !== undefined && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
              e.preventDefault();
              const n = parseFloat(shown);
              const next = clamp((Number.isFinite(n) ? n : 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? step * 10 : step), 0, max);
              change(String(Math.round(next)));
            }
          }}
          onBlur={() => {
            if (!invalid) {
              if (draft !== null) onCommit();
              setDraft(null);
            } else if (!keepInvalid) {
              setDraft(null);
              setInvalid(false);
            }
          }}
        />
      </div>
      {invalid && (
        <p id={`${id}-err`} className="text-[#ff8a8a]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- swatch */
function SwatchChip({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="relative block size-6 border-2 border-[#120c10]"
      style={{
        background: `linear-gradient(${color}, ${color}), repeating-conic-gradient(#45343d 0 25%, #6e5c66 0 50%) 0 0 / 8px 8px`,
        boxShadow: 'inset 2px 2px 0 rgb(255 255 255 / 0.25)',
      }}
    />
  );
}

const slotClass =
  'mc-slot mc-slot-hover relative flex size-11 shrink-0 cursor-pointer items-center justify-center outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de]';
const slotSelected = '!bg-[#e1be7b] !shadow-[inset_0_2px_0_#8a6a36]';

/** The EyeDropper API (Chromium); not yet in every DOM lib. */
interface EyeDropperLike {
  open: (opts?: { signal?: AbortSignal }) => Promise<{ sRGBHex: string }>;
}

/* ================================================================ picker */
interface HSVA extends HSV {
  a: number;
}

function hsvaFromHex(hex: string, keepHue?: number): HSVA | null {
  const p = parseHex(hex);
  if (!p) return null;
  const hsv = rgbToHsv(p);
  if ((hsv.s === 0 || hsv.v === 0) && keepHue !== undefined) hsv.h = keepHue;
  return { ...hsv, a: p.a };
}

export function ColorPicker({
  value,
  defaultValue = '#e1be7b',
  onChange,
  onChangeComplete,
  alpha = false,
  presets = DEFAULT_PRESETS,
  showRecent = true,
  defaultRecent = [],
  maxRecent = 8,
  eyedropper = true,
  defaultFormat = 'hex',
  label = 'Colour',
  areaHeight = 160,
  className,
  ...rest
}: ColorPickerProps) {
  const uid = useId();
  const [hsva, setHsva] = useState<HSVA>(() => hsvaFromHex(value ?? defaultValue) ?? { h: 39, s: 0.45, v: 0.88, a: 1 });
  const [previous] = useState<string>(() => toHex(hsvToRgb(hsvaFromHex(value ?? defaultValue) ?? { h: 39, s: 0.45, v: 0.88 })));
  const [recent, setRecent] = useState<string[]>(() => defaultRecent.slice(0, maxRecent));
  const [format, setFormat] = useState<ColorPickerFormat>(defaultFormat);
  const [canEyedrop, setCanEyedrop] = useState(false);
  const [areaPressed, setAreaPressed] = useState(false);
  const latest = useRef(hsva);
  latest.current = hsva;

  const boxRef = useRef<HTMLDivElement | null>(null);
  const width = useCellWidth(boxRef);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const formatRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const presetRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const rgb = hsvToRgb(hsva);
  const a = alpha ? hsva.a : 1;
  const hex = toHex(rgb, a);
  const opaqueHex = toHex(rgb);
  const hsl = rgbToHsl(rgb);

  const detailOf = (c: HSVA): ColorPickerDetail => {
    const r = hsvToRgb(c);
    const l = rgbToHsl(r);
    return {
      rgb: r,
      hsl: { h: round(l.h), s: round(l.s * 100), l: round(l.l * 100) },
      hsv: { h: round(c.h), s: round(c.s * 100), v: round(c.v * 100) },
      alpha: alpha ? round(c.a, 3) : 1,
    };
  };
  const hexOf = (c: HSVA) => toHex(hsvToRgb(c), alpha ? c.a : 1);

  // Controlled: follow `value` when it differs from what we hold (keep the hue for greys).
  useEffect(() => {
    if (value === undefined) return;
    const cur = latest.current;
    const parsed = parseHex(value);
    if (!parsed) return;
    const held = toHex(hsvToRgb(cur), alpha ? cur.a : 1);
    if (toHex(parsed, alpha ? parsed.a : 1) === held) return;
    const next = hsvaFromHex(value, cur.h);
    if (next) setHsva(next);
  }, [value, alpha]);

  useEffect(() => {
    setCanEyedrop(typeof window !== 'undefined' && 'EyeDropper' in window);
  }, []);

  const emit = (next: HSVA) => {
    const n = { h: clamp(next.h, 0, 360), s: clamp(next.s, 0, 1), v: clamp(next.v, 0, 1), a: clamp(next.a, 0, 1) };
    latest.current = n;
    setHsva(n);
    onChange?.(hexOf(n), detailOf(n));
  };

  const commit = (c: HSVA = latest.current) => {
    const h = hexOf(c);
    if (showRecent) setRecent((list) => [h, ...list.filter((x) => x.toLowerCase() !== h.toLowerCase())].slice(0, maxRecent));
    onChangeComplete?.(h, detailOf(c));
  };

  const pickHex = (text: string, settle = false, keepAlpha = false) => {
    const cur = latest.current;
    const next = hsvaFromHex(text, cur.h);
    if (!next) return false;
    if (keepAlpha || !alpha) next.a = keepAlpha ? cur.a : 1;
    emit(next);
    if (settle) commit(next);
    return true;
  };

  /* ---------------------------------------------- saturation / brightness well */
  const areaW = Math.max(CELL * 8, width - 4);
  const cols = Math.floor(areaW / CELL);
  const rows = Math.max(4, Math.floor(areaHeight / CELL));
  const hx = Math.round((hsva.s * cols * CELL) / 2) * 2;
  const hy = Math.round(((1 - hsva.v) * rows * CELL) / 2) * 2;

  const areaAt = (clientX: number, clientY: number): HSVA => {
    const r = areaRef.current?.getBoundingClientRect();
    const cur = latest.current;
    if (!r) return cur;
    return {
      ...cur,
      s: clamp((clientX - r.left - 2) / (r.width - 4), 0, 1),
      v: 1 - clamp((clientY - r.top - 2) / (r.height - 4), 0, 1),
    };
  };

  const areaKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const st = e.shiftKey ? 0.1 : 0.01;
    const cur = latest.current;
    let next: HSVA | null = null;
    if (e.key === 'ArrowRight') next = { ...cur, s: cur.s + st };
    else if (e.key === 'ArrowLeft') next = { ...cur, s: cur.s - st };
    else if (e.key === 'ArrowUp') next = { ...cur, v: cur.v + st };
    else if (e.key === 'ArrowDown') next = { ...cur, v: cur.v - st };
    else if (e.key === 'PageUp') next = { ...cur, v: cur.v + 0.1 };
    else if (e.key === 'PageDown') next = { ...cur, v: cur.v - 0.1 };
    else if (e.key === 'Home') next = { ...cur, s: 0 };
    else if (e.key === 'End') next = { ...cur, s: 1 };
    if (!next) return;
    e.preventDefault();
    next.s = round(clamp(next.s, 0, 1), 2);
    next.v = round(clamp(next.v, 0, 1), 2);
    emit(next);
  };

  /* ---------------------------------------------- fields */
  const num = (text: string, max: number) => {
    if (!/^\s*\d{1,3}(\.\d+)?\s*$/.test(text)) return null;
    const n = parseFloat(text);
    return n >= 0 && n <= max ? n : null;
  };

  const alphaField = alpha && (
    <Field
      label="A %"
      value={String(Math.round(hsva.a * 100))}
      inputMode="numeric"
      maxLength={3}
      step={1}
      max={100}
      error="0–100"
      className="w-[64px] shrink-0"
      apply={(t) => {
        const n = num(t, 100);
        if (n === null) return false;
        emit({ ...latest.current, a: n / 100 });
        return true;
      }}
      onCommit={() => commit()}
    />
  );

  const channelField = (key: string, lbl: string, val: number, max: number, set: (n: number) => HSVA) => (
    <Field
      key={`${format}-${key}`}
      label={lbl}
      value={String(Math.round(val))}
      inputMode="numeric"
      maxLength={3}
      step={1}
      max={max}
      error={`0–${max}`}
      className="flex-1"
      apply={(t) => {
        const n = num(t, max);
        if (n === null) return false;
        emit(set(n));
        return true;
      }}
      onCommit={() => commit()}
    />
  );

  const fromRgb = (patch: Partial<RGB>) => {
    const cur = latest.current;
    const next = { ...hsvToRgb(cur), ...patch };
    const hsv = rgbToHsv(next);
    if (hsv.s === 0 || hsv.v === 0) hsv.h = cur.h;
    return { ...hsv, a: cur.a };
  };
  const fromHsl = (patch: Partial<HSL>) => {
    const cur = latest.current;
    const curHsl = rgbToHsl(hsvToRgb(cur));
    const merged = { h: cur.h, s: curHsl.s, l: curHsl.l, ...patch };
    const hsv = rgbToHsv(hslToRgb(merged));
    hsv.h = merged.h;
    return { ...hsv, a: cur.a };
  };

  const formats: ColorPickerFormat[] = ['hex', 'rgb', 'hsl'];
  const formatKeys = (i: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % formats.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i + formats.length - 1) % formats.length;
    if (n < 0) return;
    e.preventDefault();
    setFormat(formats[n]);
    formatRefs.current[n]?.focus();
  };

  const selectedPreset = presets.findIndex((p) => p.value.toLowerCase() === opaqueHex.toLowerCase());
  const presetKeys = (i: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const n = presets.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    pickHex(presets[next].value, true, true);
    presetRefs.current[next]?.focus();
  };

  const pickWithEyedropper = async () => {
    const Ctor = (window as unknown as { EyeDropper?: new () => EyeDropperLike }).EyeDropper;
    if (!Ctor) return;
    try {
      const res = await new Ctor().open();
      pickHex(res.sRGBHex, true, true);
    } catch {
      /* cancelled */
    }
  };

  const svText = `Saturation ${Math.round(hsva.s * 100)}%, Brightness ${Math.round(hsva.v * 100)}%`;

  return (
    <div
      role="group"
      aria-label={`${label} picker`}
      data-vb-color-picker=""
      className={cn('w-full min-w-0 max-w-[22rem] border-2 border-[#120c10] bg-[#2a1d24] p-4 text-base leading-5 text-[#fbf9de]', className)}
      {...rest}
    >
      <div ref={boxRef} className="flex w-full min-w-0 flex-col gap-3">
        {/* saturation / brightness well */}
        <div
          ref={areaRef}
          role="slider"
          tabIndex={0}
          aria-label="Saturation and brightness"
          aria-roledescription="2D slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsva.s * 100)}
          aria-valuetext={svText}
          data-vb-color-area=""
          className="relative cursor-crosshair touch-none select-none border-2 border-[#7a6872] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de]"
          style={{ width: cols * CELL + 4 }}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            e.currentTarget.focus({ preventScroll: true });
            setAreaPressed(true);
            emit(areaAt(e.clientX, e.clientY));
          }}
          onPointerMove={(e) => {
            if (areaPressed) emit(areaAt(e.clientX, e.clientY));
          }}
          onPointerUp={(e) => {
            if (!areaPressed) return;
            e.currentTarget.releasePointerCapture?.(e.pointerId);
            setAreaPressed(false);
            commit();
          }}
          onPointerCancel={() => setAreaPressed(false)}
          onKeyDown={areaKeys}
          onKeyUp={(e) => {
            if (e.key.startsWith('Arrow') || ['PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) commit();
          }}
        >
          <StepCanvas
            cols={cols}
            rows={rows}
            paint={(x, y) => hsvToRgb({ h: hsva.h, s: cols > 1 ? x / (cols - 1) : 0, v: rows > 1 ? 1 - y / (rows - 1) : 1 })}
            version={Math.round(hsva.h * 10)}
          />
          <span
            aria-hidden="true"
            data-vb-color-handle=""
            className="pointer-events-none absolute size-4 border-2 border-[#120c10]"
            style={{
              left: hx - 8,
              top: hy - 8,
              background: opaqueHex,
              boxShadow: 'inset 0 0 0 2px #fbf9de, inset 0 0 0 4px #120c10',
            }}
          />
        </div>

        <ChannelSlider
          label="Hue"
          value={hsva.h}
          max={360}
          step={1}
          bigStep={15}
          valueText={`Hue ${Math.round(hsva.h)} degrees`}
          width={width}
          paint={(x, _y, n) => hsvToRgb({ h: n > 1 ? (x / (n - 1)) * 360 : 0, s: 1, v: 1 })}
          paintVersion="hue"
          onChange={(h) => emit({ ...latest.current, h })}
          onCommit={() => commit()}
        />

        {alpha && (
          <ChannelSlider
            label="Alpha"
            value={hsva.a * 100}
            max={100}
            step={1}
            bigStep={10}
            valueText={`Opacity ${Math.round(hsva.a * 100)}%`}
            width={width}
            paint={(x, y, n) => {
              const t = n > 1 ? x / (n - 1) : 1;
              const bg = (x + y) % 2 ? CHECKER_A : CHECKER_B;
              return { r: bg.r + (rgb.r - bg.r) * t, g: bg.g + (rgb.g - bg.g) * t, b: bg.b + (rgb.b - bg.b) * t };
            }}
            paintVersion={opaqueHex}
            onChange={(v) => emit({ ...latest.current, a: v / 100 })}
            onCommit={() => commit()}
          />
        )}

        {/* previous / current chip + eyedropper */}
        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span id={`${uid}-cmp`} className="text-[#dcd1bc]">
              Previous / new
            </span>
            <div className="flex w-fit border-2 border-[#120c10]" role="group" aria-labelledby={`${uid}-cmp`}>
              <button
                type="button"
                aria-label={`Use previous colour ${previous.toUpperCase()}`}
                title={`Previous ${previous.toUpperCase()}`}
                data-vb-color-previous=""
                className="relative h-10 w-12 cursor-pointer outline-none focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de]"
                style={{ background: previous, boxShadow: 'inset 2px 2px 0 rgb(255 255 255 / 0.25)' }}
                onClick={() => pickHex(previous, true, true)}
              />
              <span
                role="img"
                aria-label={`New colour ${hex.toUpperCase()}`}
                data-vb-color-current=""
                className="block h-10 w-12 border-l-2 border-[#120c10]"
                style={{
                  background: `linear-gradient(${hex}, ${hex}), repeating-conic-gradient(#45343d 0 25%, #6e5c66 0 50%) 0 0 / 8px 8px`,
                  boxShadow: 'inset 2px 2px 0 rgb(255 255 255 / 0.25)',
                }}
              />
            </div>
          </div>
          {eyedropper && canEyedrop && (
            <button
              type="button"
              aria-label="Pick a colour from the screen"
              title="Eyedropper"
              data-vb-color-eyedropper=""
              className="mc-button mc-button-general flex h-11 w-11 shrink-0 items-center justify-center"
              onClick={pickWithEyedropper}
            >
              <svg width={24} height={24} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="block">
                <path d="M8 1h2v1H8zM7 2h4v2H7zM8 4h2v1H8zM6 4h2v2H6zM5 5h2v2H5zM4 6h2v2H4zM3 7h2v2H3zM2 9h1v1H2zM1 10h1v1H1z" />
              </svg>
            </button>
          )}
        </div>

        {/* format switch */}
        <div role="radiogroup" aria-label="Colour format" className="flex">
          {formats.map((f, i) => (
            <button
              key={f}
              ref={(el) => {
                formatRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={format === f}
              tabIndex={format === f ? 0 : -1}
              className={cn(
                'mc-button mc-selectable min-w-0 flex-1 px-2 text-base leading-5 uppercase',
                i > 0 && '-ml-[2px]',
                format === f ? 'mc-button-current' : 'mc-button-general'
              )}
              onClick={() => setFormat(f)}
              onKeyDown={formatKeys(i)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* fields */}
        <div className="flex items-start gap-2">
          {format === 'hex' && (
            <Field
              key="hex"
              label="Hex"
              prefix="#"
              value={hex.slice(1).toUpperCase()}
              maxLength={alpha ? 9 : 7}
              keepInvalid
              error={alpha ? 'Use 3, 6 or 8 hex digits (0–9, A–F).' : 'Use 3 or 6 hex digits (0–9, A–F).'}
              className="flex-1"
              apply={(t) => {
                const clean = t.trim().replace(/^#/, '');
                if (!alpha && (clean.length === 4 || clean.length === 8)) return false;
                return pickHex(clean, false, clean.length !== 4 && clean.length !== 8);
              }}
              onCommit={() => commit()}
            />
          )}
          {format === 'rgb' && (
            <>
              {channelField('r', 'R', rgb.r, 255, (n) => fromRgb({ r: n }))}
              {channelField('g', 'G', rgb.g, 255, (n) => fromRgb({ g: n }))}
              {channelField('b', 'B', rgb.b, 255, (n) => fromRgb({ b: n }))}
            </>
          )}
          {format === 'hsl' && (
            <>
              {channelField('h', 'H', hsva.h, 360, (n) => fromHsl({ h: n }))}
              {channelField('s', 'S %', hsl.s * 100, 100, (n) => fromHsl({ s: n / 100 }))}
              {channelField('l', 'L %', hsl.l * 100, 100, (n) => fromHsl({ l: n / 100 }))}
            </>
          )}
          {alphaField}
        </div>

        {/* presets */}
        {presets.length > 0 && (
          <div className="flex flex-col gap-1">
            <span id={`${uid}-presets`} className="text-[#dcd1bc]">
              Presets
            </span>
            <div role="radiogroup" aria-labelledby={`${uid}-presets`} className="flex flex-wrap gap-1">
              {presets.map((p, i) => {
                const on = i === selectedPreset;
                return (
                  <button
                    key={`${p.value}-${i}`}
                    ref={(el) => {
                      presetRefs.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${p.name} ${p.value.toUpperCase()}`}
                    title={p.name}
                    tabIndex={on || (selectedPreset < 0 && i === 0) ? 0 : -1}
                    data-vb-color-swatch=""
                    className={cn(slotClass, on && slotSelected)}
                    onClick={() => pickHex(p.value, true, true)}
                    onKeyDown={presetKeys(i)}
                  >
                    <SwatchChip color={p.value} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* recent colours */}
        {showRecent && (
          <div className="flex flex-col gap-1">
            <span id={`${uid}-recent`} className="text-[#dcd1bc]">
              Recent colours
            </span>
            {recent.length === 0 ? (
              <p className="text-[#aba092]">Colours you pick show up here.</p>
            ) : (
              <ul aria-labelledby={`${uid}-recent`} className="flex flex-wrap gap-1">
                {recent.map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      aria-label={`Recent colour ${c.toUpperCase()}`}
                      title={c.toUpperCase()}
                      data-vb-color-recent=""
                      className={cn(slotClass, c.toLowerCase() === hex.toLowerCase() && slotSelected)}
                      onClick={() => pickHex(c, false, false)}
                    >
                      <SwatchChip color={c} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );

}

export default ColorPicker;
