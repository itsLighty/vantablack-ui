import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ScrollArea } from './Scrollbar';
import { VideoPlayer, formatTime } from './VideoPlayer';
import { ColorPicker, hsvToRgb, parseHex, rgbToHsv, toHex } from './ColorPicker';
import ScrollbarPreview from '../registry/previews/items/scrollbar';
import VideoPlayerPreview from '../registry/previews/items/video-player';
import ColorPickerPreview from '../registry/previews/items/color-picker';

describe('ScrollArea', () => {
  const restore: Array<() => void> = [];
  beforeAll(() => {
    // jsdom has no layout: give the viewport overflow and the rails a length.
    const define = (prop: 'scrollHeight' | 'clientHeight' | 'scrollWidth' | 'clientWidth', get: (el: HTMLElement) => number) => {
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get(this: HTMLElement) {
          return get(this);
        },
      });
      restore.push(() => {
        if (original) Object.defineProperty(HTMLElement.prototype, prop, original);
      });
    };
    define('scrollHeight', (el) => (el.hasAttribute('data-vb-scroll-viewport') ? 1000 : 0));
    define('clientHeight', (el) => (el.hasAttribute('data-vb-scroll-viewport') ? 200 : 120));
    define('scrollWidth', () => 0);
    define('clientWidth', () => 0);
  });
  afterAll(() => restore.forEach((fn) => fn()));

  it('renders a named, focusable region with an aria-hidden Ore scrollbar', () => {
    render(
      <ScrollArea aria-label="Server log" type="always" maxHeight={200}>
        <p>Line one</p>
      </ScrollArea>
    );
    const region = screen.getByRole('region', { name: 'Server log' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(screen.getByText('Line one')).toBeInTheDocument();
    const bar = document.querySelector('[data-vb-scrollbar="vertical"]');
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('[data-vb-scroll-thumb]')).toBeInTheDocument();
  });

  it('scrolls the viewport from the step buttons', () => {
    render(
      <ScrollArea aria-label="Log" type="always" steppers step={40}>
        <p>Content</p>
      </ScrollArea>
    );
    const viewport = screen.getByRole('region', { name: 'Log' });
    const down = document.querySelector('[data-vb-scroll-step="forward"]') as HTMLElement;
    fireEvent.pointerDown(down, { button: 0, pointerId: 1 });
    fireEvent.pointerUp(down, { pointerId: 1 });
    expect(viewport.scrollTop).toBe(40);
  });
});

describe('VideoPlayer', () => {
  beforeAll(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
      this.dispatchEvent(new Event('pause'));
    });
  });
  afterAll(() => vi.restoreAllMocks());

  it('formats times', () => {
    expect(formatTime(5)).toBe('0:05');
    expect(formatTime(125)).toBe('2:05');
    expect(formatTime(3725)).toBe('1:02:05');
  });

  it('renders named controls and sliders', () => {
    render(<VideoPlayer title="Flower" src="/clip.mp4" captions={[{ src: '/c.vtt', srcLang: 'en', label: 'English' }]} />);
    expect(screen.getByRole('region', { name: 'Flower video player' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mute' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Captions' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Seek' })).toHaveAttribute('aria-valuetext', '0 seconds of 0 seconds');
    expect(screen.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuetext', '80%');
  });

  it('plays and pauses, and opens the speed popup', () => {
    render(<VideoPlayer title="Flower" src="/clip.mp4" />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();

    const speed = screen.getByRole('button', { name: 'Playback speed 1×' });
    fireEvent.click(speed);
    expect(speed).toHaveAttribute('aria-expanded', 'true');
    const fast = screen.getByRole('radio', { name: '1.5×' });
    fireEvent.click(fast);
    expect(screen.getByRole('button', { name: 'Playback speed 1.5×' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('mutes with the M shortcut', () => {
    render(<VideoPlayer title="Flower" src="/clip.mp4" />);
    const player = screen.getByRole('region', { name: 'Flower video player' });
    act(() => {
      fireEvent.keyDown(player, { key: 'm' });
    });
    expect(screen.getByRole('button', { name: 'Unmute' })).toBeInTheDocument();
  });
});

describe('ColorPicker', () => {
  it('converts colours', () => {
    expect(parseHex('#e1be7b')).toEqual({ r: 225, g: 190, b: 123, a: 1 });
    expect(parseHex('fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseHex('#12345')).toBeNull();
    expect(toHex(hsvToRgb(rgbToHsv({ r: 225, g: 190, b: 123 })))).toBe('#e1be7b');
  });

  it('exposes the 2D slider and moves it with the keyboard', () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onChange={onChange} />);
    const area = screen.getByRole('slider', { name: 'Saturation and brightness' });
    expect(area).toHaveAttribute('aria-valuetext', 'Saturation 100%, Brightness 100%');
    fireEvent.keyDown(area, { key: 'ArrowLeft', shiftKey: true });
    expect(area).toHaveAttribute('aria-valuetext', 'Saturation 90%, Brightness 100%');
    expect(onChange).toHaveBeenLastCalledWith('#ff1919', expect.objectContaining({ rgb: { r: 255, g: 25, b: 25 }, alpha: 1 }));
    expect(screen.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuetext', 'Hue 0 degrees');
  });

  it('flags an invalid hex and applies a valid one', () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#e1be7b" onChange={onChange} />);
    const hex = screen.getByLabelText('Hex');
    fireEvent.change(hex, { target: { value: 'XYZ123' } });
    expect(hex).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Use 3 or 6 hex digits (0–9, A–F).')).toBeInTheDocument();
    fireEvent.change(hex, { target: { value: '3ab3da' } });
    expect(hex).not.toHaveAttribute('aria-invalid');
    expect(onChange).toHaveBeenLastCalledWith('#3ab3da', expect.anything());
  });

  it('selects a preset swatch and remembers it as recent', () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#e1be7b" onChange={onChange} presets={[{ name: 'Red dye', value: '#b02e26' }]} />);
    const swatch = screen.getByRole('radio', { name: 'Red dye #B02E26' });
    fireEvent.click(swatch);
    expect(swatch).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenLastCalledWith('#b02e26', expect.anything());
    expect(screen.getByRole('button', { name: 'Recent colour #B02E26' })).toBeInTheDocument();
  });

  it('follows a controlled value', () => {
    const { rerender } = render(<ColorPicker value="#000000" />);
    rerender(<ColorPicker value="#3c44aa" />);
    expect(screen.getByLabelText('Hex')).toHaveValue('3C44AA');
  });
});

describe('catalogue previews', () => {
  it('render without a video element', () => {
    const { container } = render(
      <>
        <ScrollbarPreview component={{} as never} isHovered />
        <VideoPlayerPreview component={{} as never} />
        <ColorPickerPreview component={{} as never} isHovered />
      </>
    );
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(3);
  });
});
