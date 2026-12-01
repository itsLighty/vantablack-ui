import React, { forwardRef } from "react";
import { cn } from "../../lib/utils";
import { useMotionHold } from "../../lib/motion-hold";

export type RainbowButtonVariant = "default" | "outline";
export type RainbowButtonSize = "default" | "sm" | "lg" | "icon";

export interface RainbowButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual presentation style. Default: "default" */
  variant?: RainbowButtonVariant;
  /** Size dimension scale. Default: "default" */
  size?: RainbowButtonSize;
  /** Render as child element while passing through props and styles */
  asChild?: boolean;
  /** Optional custom chromatic color stops */
  color1?: string;
  color2?: string;
  color3?: string;
  color4?: string;
  color5?: string;
  color6?: string;
  /** Animation cycle speed in seconds. Default: 3 */
  speed?: number;
  /** Keep the rainbow strip lit at rest (false = lit on hover / focus only). Default: true */
  glow?: boolean;
  /**
   * Hold the rainbow strip still. It also holds under prefers-reduced-motion
   * or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}

// Slot implementation for zero-dependency asChild support
const Slot = forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { children?: React.ReactNode }
>(({ children, ...props }, ref) => {
  if (React.isValidElement(children)) {
    const child = children as React.ReactElement<any>;
    return React.cloneElement(child, {
      ...props,
      ...child.props,
      ref,
      className: cn(props.className, child.props.className),
    });
  }
  return null;
});
Slot.displayName = "Slot";

export function rainbowButtonVariants({
  variant = "default",
  size = "default",
  className,
}: {
  variant?: RainbowButtonVariant;
  size?: RainbowButtonSize;
  className?: string;
} = {}) {
  // Ore UI port: a standard Ore button (dark face, or light stone for
  // "outline") with the rainbow confined to a 1-unit strip inset on the face,
  // clear of the outline, ledge and focus ring.
  const base = cn(
    "relative cursor-pointer group select-none isolate",
    "inline-flex items-center justify-center gap-2 shrink-0",
    "text-base font-normal leading-5 whitespace-nowrap",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0"
  );

  const variantsMap: Record<RainbowButtonVariant, string> = {
    default: "mc-button",
    // Secondary look: Ore general (light stone) face with dark text.
    outline: "mc-button mc-button-general",
  };

  const sizesMap: Record<RainbowButtonSize, string> = {
    default: "h-[52px] min-w-[min(240px,100%)] px-3",
    sm: "h-11 min-w-[min(160px,100%)] px-[10px]",
    lg: "h-[60px] min-w-[min(320px,100%)] px-4",
    icon: "h-[52px] w-[52px] p-0 justify-center",
  };

  return cn(base, variantsMap[variant], sizesMap[size], className);
}

// Six 16px bands → a 96px tile; panned in 2px steps.
const BAND = 16;
const STRIP_PERIOD = BAND * 6;

/** A crisp SVG tile of hard colour bands (literal colours only). */
function rainbowStrip(colors: string[]): string {
  const rects = colors
    .map((c, i) => `<rect x='${i * BAND}' y='0' width='${BAND}' height='1' fill='${c}'/>`)
    .join("");
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${colors.length * BAND}' height='1' shape-rendering='crispEdges'>${rects}</svg>`
  )}")`;
}

export const RainbowButton = forwardRef<HTMLButtonElement, RainbowButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      asChild = false,
      color1 = "#c93636",
      color2 = "#d9a441",
      color3 = "#e1be7b",
      color4 = "#2ccea6",
      color5 = "#2e6be5",
      color6 = "#7345e5",
      speed = 3,
      glow = true,
      paused = false,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    const hold = useMotionHold(paused);

    const customCssVars = {
      "--rainbow-strip": rainbowStrip([color1, color2, color3, color4, color5, color6]),
      "--rainbow-speed": `${speed}s`,
      ...style,
    } as React.CSSProperties;

    return (
      <>
        <style>{`
          /* Ore rainbow strip: six hard 8-unit (16px) bands of solid Ore
             colour (an SVG tile of crisp rects, no gradient) on a 1-unit (2px)
             band inset one unit inside the face's bevel and stroke, so it
             never touches the outline or the focus ring. It follows the face
             when the button is pressed (--_p / --_s are the mc-button press
             offset and ledge height) and marches one unit per step, so every
             frame stays on the 2px grid. */
          .vantablack-rainbow-active::after {
            content: '';
            position: absolute;
            left: calc(3 * var(--op, 2px));
            right: calc(3 * var(--op, 2px));
            bottom: calc(var(--_s, 4px) + 3 * var(--op, 2px));
            height: var(--op, 2px);
            pointer-events: none;
            background-image: var(--rainbow-strip);
            background-repeat: repeat-x;
            background-size: ${STRIP_PERIOD}px 100%;
            image-rendering: pixelated;
            opacity: 0;
            animation: vantablack-rainbow-pan var(--rainbow-speed, 3s) steps(${STRIP_PERIOD / 2}) infinite;
          }
          /* glow: the strip is always lit; without it the strip lights only on
             hover / keyboard focus. No blur, no perimeter halo. */
          .vantablack-rainbow-glow::after,
          .vantablack-rainbow-active:hover::after,
          .vantablack-rainbow-active:focus-visible::after { opacity: 1; }
          @keyframes vantablack-rainbow-pan {
            from { background-position: 0 0; }
            to { background-position: ${STRIP_PERIOD}px 0; }
          }
          .vantablack-rainbow-active:disabled::after,
          .vantablack-rainbow-active[aria-disabled='true']::after { display: none; }
          .vantablack-rainbow-active.vantablack-rainbow-held::after { animation: none !important; }
          @media (prefers-reduced-motion: reduce) {
            .vantablack-rainbow-active::after { animation: none !important; }
          }
        `}</style>

        <Comp
          data-slot="button"
          ref={ref as any}
          className={cn(
            "vantablack-rainbow-active",
            glow && "vantablack-rainbow-glow",
            hold && "vantablack-rainbow-held",
            rainbowButtonVariants({ variant, size, className })
          )}
          style={customCssVars}
          {...props}
        >
          {children}
        </Comp>
      </>
    );
  }
);

RainbowButton.displayName = "RainbowButton";

export default RainbowButton;
