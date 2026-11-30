"use client";

import React, { useRef } from "react";
import { cn } from "../../lib/utils";

export interface StickyPageItem {
  id?: string | number;
  title?: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  content?: React.ReactNode;
  className?: string;
  bg?: string;
}

export interface StickyPagesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of page items (alternatively pass children <StickyPage /> components) */
  pages?: StickyPageItem[];
  /** Height of each sticky page. Default: "100vh" */
  pageHeight?: string;
  /** Distance from top of viewport in pixels when page locks into sticky position. Default: 0 */
  topOffset?: number;
  /** Progressive pixel offset between stacked cards (e.g. 0 for full clean cover, 24 for visible deck header tabs). Default: 0 */
  stackOffset?: number;
  /** Kept for API compatibility. Ore UI surfaces are always square, so this has no visual effect. Default: true */
  rounded?: boolean;
  /** Kept for API compatibility. Ore popups cast no shadow; pages are separated by their 1-unit outline. Default: true */
  shadow?: boolean;
  /** Ore popup outline (1 unit #1e1e1f). Default: true */
  border?: boolean;
  /** Container custom classes */
  className?: string;
  /** Custom child <StickyPage> components */
  children?: React.ReactNode;
}

export interface StickyPageProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Individual Page Wrapper for JSX composition:
 * <StickyPages>
 *   <StickyPage>...</StickyPage>
 *   <StickyPage>...</StickyPage>
 * </StickyPages>
 */
export const StickyPage: React.FC<StickyPageProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div className={cn("relative h-full w-full", className)} {...props}>
      {children}
    </div>
  );
};

interface StickyPageCardProps {
  index: number;
  total: number;
  topOffset: number;
  stackOffset: number;
  pageHeight: string;
  border: boolean;
  children: React.ReactNode;
  className?: string;
  bg?: string;
}

const StickyPageCard: React.FC<StickyPageCardProps> = ({
  index,
  topOffset,
  stackOffset,
  pageHeight,
  border,
  children,
  className,
  bg = "bg-mc-750",
}) => {
  const stickyTop = `${topOffset + index * stackOffset}px`;

  return (
    <div
      style={{
        position: "sticky",
        top: stickyTop,
        height: pageHeight,
        zIndex: index + 1,
      }}
      className="w-full flex items-center justify-center will-change-transform"
    >
      <div
        className={cn(
          "relative h-full w-full overflow-hidden",
          bg,
          // Ore popup body: flat #373a39 inside a 1-unit #1e1e1f outline.
          border && "border-2 border-mc-900",
          className
        )}
      >
        <div className="relative z-10 h-full w-full flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
};

export const StickyPages: React.FC<StickyPagesProps> = ({
  pages,
  pageHeight = "100vh",
  topOffset = 0,
  stackOffset = 0,
  rounded = true,
  shadow = true,
  border = true,
  className,
  children,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  // Ore UI has no rounded corners or popup shadows; both are accepted but ignored.
  void rounded;
  void shadow;

  // Determine content items (either from children or pages prop)
  const childArray = React.Children.toArray(children);
  const isChildrenMode = childArray.length > 0;
  const total = isChildrenMode ? childArray.length : pages?.length || 0;

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full", className)}
      {...props}
    >
      {/* Composition via <StickyPage> children */}
      {isChildrenMode &&
        childArray.map((child, idx) => (
          <StickyPageCard
            key={`sticky-page-${idx}`}
            index={idx}
            total={total}
            topOffset={topOffset}
            stackOffset={stackOffset}
            pageHeight={pageHeight}
            border={border}
          >
            {child}
          </StickyPageCard>
        ))}

      {/* Composition via pages data array */}
      {!isChildrenMode &&
        pages?.map((page, idx) => (
          <StickyPageCard
            key={page.id || `sticky-page-${idx}`}
            index={idx}
            total={total}
            topOffset={topOffset}
            stackOffset={stackOffset}
            pageHeight={pageHeight}
            border={border}
            className={page.className}
            bg={page.bg}
          >
            {page.content ? (
              page.content
            ) : (
              <DefaultPageContent page={page} index={idx} total={total} />
            )}
          </StickyPageCard>
        ))}
    </div>
  );
};

// Default layout when using pages data array
const DefaultPageContent: React.FC<{
  page: StickyPageItem;
  index: number;
  total: number;
}> = ({ page, index, total }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 sm:px-12 text-center max-w-4xl mx-auto">
      {page.badge && (
        <span className="inline-flex min-h-7 items-center px-2 text-base text-mc-panel-text bg-[#d2d4d6] border-2 border-mc-900 mb-6">
          {page.badge}
        </span>
      )}
      {page.subtitle && (
        <span className="text-base text-mc-300 mb-2">
          {page.subtitle} · {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      )}
      {page.title && (
        <h2 className="text-2xl font-normal text-mc-50">
          {page.title}
        </h2>
      )}
      {page.description && (
        <p className="mt-4 text-base text-mc-300 max-w-xl">
          {page.description}
        </p>
      )}
    </div>
  );
};

// Aliases
export const StickyStack = StickyPages;
export const StackingPages = StickyPages;

export default StickyPages;
