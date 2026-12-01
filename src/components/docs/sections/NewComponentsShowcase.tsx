import React, { useState, useRef, useEffect, useId } from 'react';
import {
  Play,
  RotateCw,
  Sparkles,
  Check,
  Cpu,
  Layers,
  ArrowRight,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { OreSpinner } from '../../../lib/mc';
import { useMotionPaused } from '../../../lib/motion-pause';

// Import our new components
import {
  AIResponse,
  AIResponseHeader,
  AIResponseContent,
  AIResponseSources,
  AIResponseToolsSummary,
  AIResponseActions,
  type AIResponseStatus,
} from '../../ui/AIResponse';
import {
  AdvancedDataTable,
  type ColumnDef,
} from '../../ui/AdvancedDataTable';
import {
  Chat,
  type ChatMessageItem,
  type ChatConversationThread,
} from '../../ui/Chat';
import {
  AIAgentActivity,
  type AgentActivityItemData,
} from '../../ui/AIAgentActivity';
import { DotShader } from '../../ui/DotShader';
import {
  GlitchText,
  type GlitchVariant,
  type GlitchIntensity,
  type GlitchTrigger,
} from '../../ui/GlitchText';
import { Meteors } from '../../ui/Meteors';
import {
  RainbowButton,
  type RainbowButtonVariant,
  type RainbowButtonSize,
} from '../../ui/RainbowButton';
import { ScrollVelocityText } from '../../ui/Scrollvelocitytext';
import { ShootingStars } from '../../ui/ShootingStars';
import {
  SparklesCore,
  type SparkleShape,
  type SparkleCursorMode,
} from '../../ui/SparklesCore';

// =============================================================================
// SHARED ORE UI SHOWCASE CHROME
// Ore control panel (popup body), labelled segmented choices, switches,
// sliders and swatch tiles, plus the list-background stage.
// =============================================================================

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Standard Ore button: dark face, 52px tall, 3-unit side padding. */
const ORE_BUTTON =
  'mc-button inline-flex h-[52px] items-center justify-center gap-2 whitespace-nowrap px-3 text-base leading-5 [&_svg]:size-4 [&_svg]:shrink-0';

/** Ore control panel: popup body (20px padding) holding labelled controls. */
const OrePanel: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children,
}) => (
  <div
    className={cn(
      'mc-popup grid w-full grid-cols-1 gap-x-6 gap-y-5 p-2 sm:grid-cols-2',
      className
    )}
  >
    {children}
  </div>
);

/** Secondary-text label sitting above an Ore control. */
const OreLabel: React.FC<{ id?: string; htmlFor?: string; children: React.ReactNode; trailing?: React.ReactNode }> = ({
  id,
  htmlFor,
  children,
  trailing,
}) => (
  <div className="flex min-h-5 items-baseline justify-between gap-4 text-base leading-5">
    {htmlFor ? (
      <label id={id} htmlFor={htmlFor} className="text-mc-300">
        {children}
      </label>
    ) : (
      <span id={id} className="text-mc-300">
        {children}
      </span>
    )}
    {trailing != null && <span className="text-mc-50">{trailing}</span>}
  </div>
);

/** Ore selectable-button group: joined buttons, current = green sunk face. */
function OreSegmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  gridOnMobile = false,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  /** Lay the choices out 2-up below sm (outlines still fuse). */
  gridOnMobile?: boolean;
}) {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <OreLabel id={id}>{label}</OreLabel>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className={cn('min-w-0', gridOnMobile ? 'grid grid-cols-2 sm:flex' : 'flex')}
      >
        {options.map((o, i) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={cn(
                ORE_BUTTON,
                'mc-selectable h-[54px] min-w-0 flex-1 px-2',
                gridOnMobile
                  ? cn(i % 2 === 1 && '-ml-[2px]', i > 0 && i % 2 === 0 && 'sm:-ml-[2px]', i >= 2 && 'max-sm:-mt-[2px]')
                  : i > 0 && '-ml-[2px]',
                on ? 'mc-button-current' : 'mc-button-general'
              )}
            >
              <span className="truncate">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Ore switch with its label above (aligned to 52px control rows). */
const OreSwitch: React.FC<{
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  className?: string;
}> = ({ label, checked, onChange, className }) => {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <OreLabel id={id}>{label}</OreLabel>
      <div className="flex h-[52px] items-center">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={id}
          onClick={() => onChange(!checked)}
          className="mc-switch"
        >
          <span className="mc-switch-handle" />
        </button>
      </div>
    </div>
  );
};

/** Ore slider: label + value above a raised track with green fill and a stone handle. */
const OreSlider: React.FC<{
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  className?: string;
}> = ({ label, display, value, min, max, step = 1, onChange, className }) => {
  const id = useId();
  const p = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <OreLabel htmlFor={id} trailing={display}>
        {label}
      </OreLabel>
      {/* 52px row so sliders line up with neighbouring buttons */}
      <div className="flex h-[52px] items-center">
        <div className="relative h-[29px] w-full">
          <div
            aria-hidden="true"
            className="mc-ore-slider absolute inset-x-0 top-[8px]"
            style={{ '--fill': `calc(14px + ${p} * (100% - 28px))` } as React.CSSProperties}
          />
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-valuetext={display}
            className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0"
          />
          <span
            aria-hidden="true"
            className="mc-ore-slider-handle pointer-events-none peer-hover:bg-[#dcd1bc] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-mc-50"
            // The handle (29px) fills the 29px wrapper top to bottom; the 13px
            // track is centred in it (top 8px), as in OreSlider.
            style={{ top: 0, left: `calc(${p} * (100% - 29px))`, translate: '0 0' }}
          />
        </div>
      </div>
    </div>
  );
};

/** Ore swatch tiles: sunken slots; the current slot turns green (white = focus only). */
const OreSwatches: React.FC<{
  label: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  className?: string;
}> = ({ label, options, value, onChange, className }) => {
  const id = useId();
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <OreLabel id={id} trailing={options.find((o) => o.value === value)?.label}>
        {label}
      </OreLabel>
      <div role="radiogroup" aria-labelledby={id} className="flex h-[52px] items-center gap-2">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={o.label}
              title={o.label}
              onClick={() => onChange(o.value)}
              className={cn(
                'mc-slot size-11 shrink-0 cursor-pointer p-[6px] focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline',
                on && '!bg-[#e1be7b] !shadow-[inset_0_2px_0_#8a6a36]'
              )}
            >
              <span aria-hidden="true" className="block size-full" style={{ backgroundColor: o.value }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Stage: the game's dark list background between header/footer separators. */
const McStage = React.forwardRef<
  HTMLDivElement,
  { className?: string; children: React.ReactNode }
>(({ className, children }, ref) => (
  <div className="flex w-full flex-col">
    <div className="mc-separator-top w-full shrink-0" />
    <div ref={ref} className={cn('mc-list relative w-full select-none', className)}>
      {children}
    </div>
    <div className="mc-separator-bottom w-full shrink-0" />
  </div>
));
McStage.displayName = 'McStage';

// =============================================================================
// 1. AI RESPONSE LIVE SHOWCASE
// =============================================================================

const SAMPLE_RESPONSE_MARKDOWN = `# Component Analysis & Optimization

Based on the verified codebase audit, here is the recommended architecture for **Vantablack UI** motion integration:

> All spring transitions must be imported directly from the unified motion tokens file to maintain 60fps hardware acceleration and physical consistency.

### Implementation Example

\`\`\`typescript
import { motionTransitions } from '@/lib/motion-tokens';

export const cardAnimation = {
  whileHover: { scale: 1.02, y: -2 },
  transition: motionTransitions.springSnappy,
};
\`\`\`

### Verification Checklist
- Respects \`prefers-reduced-motion\` media queries.
- Utilizes CSS variables for zero-flash dark and light theme switching.
- Standardized accessible focus-visible rings with 2px offset.

Feel free to request a custom benchmark or bundle size breakdown.`;

export const AIResponseLiveShowcase: React.FC = () => {
  const [status, setStatus] = useState<AIResponseStatus>('complete');
  const [modelName] = useState('Claude 3.7 Sonnet');
  const [content, setContent] = useState(SAMPLE_RESPONSE_MARKDOWN);
  const [showSources] = useState(true);
  const timersRef = useRef<{ timeout?: number; interval?: number }>({});

  const stopStream = () => {
    window.clearTimeout(timersRef.current.timeout);
    window.clearInterval(timersRef.current.interval);
    timersRef.current = {};
  };

  useEffect(() => stopStream, []);

  const simulateStream = () => {
    stopStream();
    setStatus('generating');
    setContent('');
    timersRef.current.timeout = window.setTimeout(() => {
      setStatus('streaming');
      let currentLength = 0;
      const fullText = SAMPLE_RESPONSE_MARKDOWN;
      timersRef.current.interval = window.setInterval(() => {
        currentLength += 28;
        if (currentLength >= fullText.length) {
          setContent(fullText);
          setStatus('complete');
          window.clearInterval(timersRef.current.interval);
        } else {
          setContent(fullText.slice(0, currentLength));
        }
      }, 50);
    }, 600);
  };

  const STATES: AIResponseStatus[] = ['complete', 'streaming', 'generating', 'error'];

  const setState = (s: AIResponseStatus) => {
    if (s === 'streaming') {
      simulateStream();
      return;
    }
    stopStream();
    setStatus(s);
    if (s === 'complete') setContent(SAMPLE_RESPONSE_MARKDOWN);
    if (s === 'error') setContent('Rate limit exceeded: Please wait 12s before re-requesting.');
  };

  const sampleSources = [
    {
      id: 1,
      title: 'Vantablack UI Motion System Documentation',
      url: 'https://github.com/itsLighty/vantablack-ui',
      snippet: 'Specifications for springSnappy, springGentle, and hardware-accelerated physics.',
      sourceType: 'doc',
    },
    {
      id: 2,
      title: 'tokens.css — Color Token Architecture',
      url: 'https://github.com/itsLighty/vantablack-ui',
      snippet: 'Theme-agnostic CSS variables: --bg, --surface, --border, --text-primary.',
      sourceType: 'github',
    },
    {
      id: 3,
      title: 'W3C Web Content Accessibility Guidelines (WCAG 2.2)',
      url: 'https://www.w3.org/WAI/standards-guidelines/wcag/',
      snippet: 'Focus visible criteria, color contrast ratios, and reduced motion guidance.',
      sourceType: 'web',
    },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6 py-2 sm:py-6">
      {/* Ore control panel: state selector + the one green action */}
      <OrePanel className="sm:grid-cols-1">
        <OreSegmented
          gridOnMobile
          label="State"
          options={STATES.map((s) => ({ value: s, label: capitalize(s) }))}
          value={status}
          onChange={setState}
        />
        <button
          type="button"
          onClick={simulateStream}
          className={cn(ORE_BUTTON, 'mc-button-colored w-full sm:w-auto sm:justify-self-end')}
        >
          <Play aria-hidden="true" />
          Simulate Stream
        </button>
      </OrePanel>

      {/* AI Response Card */}
      <AIResponse
        status={status}
        content={content}
        modelName={modelName}
        sources={showSources ? sampleSources : []}
        onRegenerate={simulateStream}
      >
        <AIResponseHeader modelBadge={modelName} timestamp="Just now" />
        <AIResponseToolsSummary
          toolCount={3}
          tools={[
            { name: 'read_codebase_tokens', duration: '42ms' },
            { name: 'verify_wcag_contrast', duration: '88ms' },
            { name: 'generate_motion_spec', duration: '120ms' },
          ]}
        />
        <AIResponseContent />
        {showSources && <AIResponseSources sources={sampleSources} defaultExpanded={true} />}
        <AIResponseActions />
      </AIResponse>
    </div>
  );
};

// =============================================================================
// 2. ADVANCED DATA TABLE LIVE SHOWCASE
// =============================================================================

interface ComponentRecord {
  id: string;
  name: string;
  category: 'Motion' | 'AI' | 'Interactive' | 'Form' | 'Layout';
  status: 'Stable' | 'New' | 'Beta';
  downloads: string;
  bundleSize: string;
  rating: number;
  author: string;
  dependencies: string[];
}

const SAMPLE_COMPONENTS_DATA: ComponentRecord[] = [
  {
    id: 'comp_01',
    name: 'AI Response',
    category: 'AI',
    status: 'New',
    downloads: '14,280',
    bundleSize: '3.4 KB',
    rating: 4.9,
    author: 'Vantablack Core',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_02',
    name: 'Advanced Data Table',
    category: 'Interactive',
    status: 'New',
    downloads: '18,920',
    bundleSize: '4.8 KB',
    rating: 5.0,
    author: 'Vantablack Core',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_03',
    name: 'Chat',
    category: 'AI',
    status: 'New',
    downloads: '12,450',
    bundleSize: '4.1 KB',
    rating: 4.9,
    author: 'Vantablack Core',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_04',
    name: 'AI Agent Activity',
    category: 'AI',
    status: 'New',
    downloads: '9,830',
    bundleSize: '3.1 KB',
    rating: 4.8,
    author: 'Vantablack Core',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_05',
    name: 'Magnetic Button',
    category: 'Motion',
    status: 'Stable',
    downloads: '42,100',
    bundleSize: '1.8 KB',
    rating: 4.9,
    author: 'Design Systems Lab',
    dependencies: ['framer-motion'],
  },
  {
    id: 'comp_06',
    name: 'Spotlight Card',
    category: 'Motion',
    status: 'Stable',
    downloads: '38,400',
    bundleSize: '1.5 KB',
    rating: 4.8,
    author: 'Design Systems Lab',
    dependencies: ['framer-motion'],
  },
  {
    id: 'comp_07',
    name: 'Morphing Dialog',
    category: 'Interactive',
    status: 'Stable',
    downloads: '29,300',
    bundleSize: '2.6 KB',
    rating: 4.9,
    author: 'Vantablack Core',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_08',
    name: 'Interactive Timeline',
    category: 'Interactive',
    status: 'Stable',
    downloads: '24,100',
    bundleSize: '3.8 KB',
    rating: 4.7,
    author: 'DevOps Tooling',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_09',
    name: 'Animated Tabs',
    category: 'Layout',
    status: 'Stable',
    downloads: '51,200',
    bundleSize: '1.4 KB',
    rating: 5.0,
    author: 'Vantablack Core',
    dependencies: ['framer-motion'],
  },
  {
    id: 'comp_10',
    name: 'Notification Stack',
    category: 'Interactive',
    status: 'Stable',
    downloads: '31,800',
    bundleSize: '2.9 KB',
    rating: 4.8,
    author: 'Design Systems Lab',
    dependencies: ['framer-motion', 'lucide-react'],
  },
  {
    id: 'comp_11',
    name: 'Floating Action Dock',
    category: 'Layout',
    status: 'Stable',
    downloads: '22,400',
    bundleSize: '2.2 KB',
    rating: 4.7,
    author: 'Apple HIG Concepts',
    dependencies: ['framer-motion'],
  },
  {
    id: 'comp_12',
    name: 'Origin Dropdown',
    category: 'Form',
    status: 'Beta',
    downloads: '16,700',
    bundleSize: '2.5 KB',
    rating: 4.6,
    author: 'Form Primitives',
    dependencies: ['framer-motion', 'lucide-react'],
  },
];

export const AdvancedDataTableLiveShowcase: React.FC = () => {
  const [data, setData] = useState<ComponentRecord[]>(SAMPLE_COMPONENTS_DATA);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const columns: ColumnDef<ComponentRecord>[] = [
    {
      id: 'name',
      header: 'Component',
      accessorKey: 'name',
      sortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="text-mc-50">{row.name}</span>
          {/* "New" tag: plain §e text, no pill */}
          {row.status === 'New' && <span className="text-mc-yellow">New</span>}
        </div>
      ),
    },
    {
      id: 'category',
      header: 'Category',
      accessorKey: 'category',
      sortable: true,
      filterable: true,
      filterOptions: [
        { label: 'Motion', value: 'Motion' },
        { label: 'AI', value: 'AI' },
        { label: 'Interactive', value: 'Interactive' },
        { label: 'Layout', value: 'Layout' },
        { label: 'Form', value: 'Form' },
      ],
      cell: ({ value }) => <span className="text-mc-300">{value}</span>,
    },
    {
      id: 'downloads',
      header: 'Installs',
      accessorKey: 'downloads',
      sortable: true,
      align: 'right',
      cell: ({ value }) => <span className="text-mc-50">{value}</span>,
    },
    {
      id: 'bundleSize',
      header: 'Gzip Size',
      accessorKey: 'bundleSize',
      sortable: true,
      align: 'right',
      cell: ({ value }) => <span className="text-mc-300">{value}</span>,
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      filterable: true,
      filterOptions: [
        { label: 'Stable', value: 'Stable' },
        { label: 'New', value: 'New' },
        { label: 'Beta', value: 'Beta' },
      ],
      // Meaning by §-colour only: §a stable, §e new, §6 beta.
      cell: ({ value }) => (
        <span
          className={cn(
            value === 'Stable' ? 'text-mc-green' : value === 'New' ? 'text-mc-yellow' : 'text-mc-gold'
          )}
        >
          {value}
        </span>
      ),
    },
  ];

  const handleBulkDelete = (ids: string[]) => {
    setData((prev) => prev.filter((item) => !ids.includes(item.id)));
    setActionMessage(`Removed ${ids.length} selected record(s) from table.`);
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleBulkExport = (ids: string[]) => {
    const selected = data.filter((d) => ids.includes(d.id));
    setActionMessage(`Exported ${selected.length} records as JSON payload.`);
    setTimeout(() => setActionMessage(null), 3000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 py-2 sm:py-6">
      {/* Ore toast: 16px pixel glyph slot, white title, secondary detail */}
      {actionMessage && (
        <div
          role="status"
          className="mc-toast mx-auto flex w-fit min-w-[min(320px,100%)] max-w-full items-start gap-2 px-1 py-1"
        >
          <Check className="mt-[2px] size-4 shrink-0 text-mc-green" aria-hidden="true" />
          <div className="min-w-0">
            {/* Ore toast: 16px pixel title and secondary body, wrapping */}
            <p className="mc-toast-title break-words">Table Updated</p>
            <p className="mt-1 break-words text-base leading-5 text-mc-300">{actionMessage}</p>
          </div>
        </div>
      )}

      <AdvancedDataTable
        title="Component Registry"
        data={data}
        columns={columns}
        defaultPageSize={5}
        onBulkDelete={handleBulkDelete}
        onBulkExport={handleBulkExport}
        renderSubComponent={(row) => (
          // Statistics-screen style detail: white title, §7 labels over white values, no boxes.
          <div className="space-y-3 px-1 text-base leading-[18px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-mc-700 pb-2">
              <span className="text-mc-50">{row.name} Specifications</span>
              <span className="text-mc-300">Author: {row.author}</span>
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="min-w-0">
                <dt className="text-mc-300">Tree-shake efficiency</dt>
                <dd className="mt-1 text-mc-50">99.4%</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-mc-300">Dependencies</dt>
                <dd className="mt-1 truncate text-mc-50">{row.dependencies.join(', ')}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-mc-300">Verification</dt>
                <dd className="mt-1 text-mc-green">100% Verified</dd>
              </div>
            </dl>
          </div>
        )}
      />
    </div>
  );
};

// =============================================================================
// 3. CHAT LIVE SHOWCASE
// =============================================================================

const INITIAL_CHAT_MESSAGES: ChatMessageItem[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: 'Can you show me how to compose an accessible data table in Vantablack UI?',
    author: 'Alex',
    timestamp: '10:41 AM',
    status: 'delivered',
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: `Certainly! Vantablack UI provides a fully compound \`<DataTable>\` component with sorting, searching, selection, and responsive pagination:

\`\`\`tsx
<DataTable data={users} columns={columns}>
  <DataTableToolbar title="Team Directory" />
  <DataTableFilters />
  <DataTableContent />
  <DataTablePagination />
</DataTable>
\`\`\`

It adheres to strict monochromatic styling and supports full keyboard navigation out of the box.`,
    author: 'EasyAI Assistant',
    timestamp: '10:42 AM',
    status: 'delivered',
  },
];

const INITIAL_THREADS: ChatConversationThread[] = [
  { id: 't-1', title: 'Data Table Architecture', timestamp: '10:40 AM', group: 'Today' },
  { id: 't-2', title: 'Framer Motion Spring Tokens', timestamp: 'Yesterday', group: 'Yesterday' },
  { id: 't-3', title: 'Accessibility (WCAG) Audit', timestamp: '2 days ago', group: 'Previous' },
];

export const ChatLiveShowcase: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessageItem[]>(INITIAL_CHAT_MESSAGES);
  const [threads, setThreads] = useState<ChatConversationThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState('t-1');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleSendMessage = (text: string, attachments?: any[]) => {
    const userMsg: ChatMessageItem = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      author: 'You',
      timestamp: 'Just now',
      status: 'sent',
      attachments: attachments?.map((a) => ({ id: a.id, name: a.name, size: a.size, type: a.type })),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);

    // Simulate realistic AI reply
    setTimeout(() => {
      const botMsg: ChatMessageItem = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: `Acknowledged! I received your instruction regarding: "${text.slice(0, 40)}${text.length > 40 ? '...' : ''}". The Vantablack UI component library has synchronized these updates with zero breaking changes.`,
        author: 'EasyAI Assistant',
        timestamp: 'Just now',
        status: 'delivered',
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsGenerating(false);
    }, 1200);
  };

  const handleNewChat = () => {
    const newThreadId = `t-${Date.now()}`;
    const newThread: ChatConversationThread = {
      id: newThreadId,
      title: 'New Conversation',
      timestamp: 'Just now',
      group: 'Today',
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThreadId);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'Hello! I am your Vantablack UI assistant. How can I assist you with your component design today?',
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-1 sm:py-0">
      <Chat
        messages={messages}
        onSendMessage={handleSendMessage}
        isGenerating={isGenerating}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => setActiveThreadId(id)}
        onNewChat={handleNewChat}
        onClearChat={() => setMessages([])}
      />
    </div>
  );
};

// =============================================================================
// 4. AI AGENT ACTIVITY LIVE SHOWCASE
// =============================================================================

const INITIAL_ACTIVITIES: AgentActivityItemData[] = [
  {
    id: 'act-1',
    type: 'thinking',
    title: 'Analyze request',
    description: 'Resolve intent, dependencies, and token references.',
    status: 'success',
    duration: '42ms',
    details: {
      input: { query: 'Build a minimal agent activity timeline' },
      output: { status: 'Verified', steps: 5 },
    },
  },
  {
    id: 'act-2',
    type: 'searching',
    title: 'Search tokens',
    description: 'Resolve design tokens for border, surface, and motion.',
    status: 'success',
    duration: '94ms',
    details: {
      input: 'border, surface, radius, typography',
      output: { font: 'Geist', spacing: 'spacious' },
    },
  },
  {
    id: 'act-3',
    type: 'database_query',
    title: 'Check registry',
    description: 'Verify component schema against local catalog.',
    status: 'success',
    duration: '142ms',
    details: {
      input: { table: 'components', id: 'ai-agent-activity' },
      output: { collision: false, status: 'Ready' },
    },
  },
  {
    id: 'act-4',
    type: 'code_execution',
    title: 'Type check',
    description: 'Validate TypeScript types and strict null checks.',
    status: 'success',
    duration: '310ms',
    details: {
      codeSnippet: `export interface AgentActivityItemData {
  id: string;
  title: string;
  status: 'pending' | 'running' | 'success';
  duration?: string;
}`,
      language: 'typescript',
      output: { errors: 0, warnings: 0 },
    },
  },
  {
    id: 'act-5',
    type: 'tool_execution',
    title: 'Generate output',
    description: 'Format output and render interactive view.',
    status: 'running',
    duration: 'Active',
  },
];

export const AIAgentActivityLiveShowcase: React.FC = () => {
  const [activities, setActivities] = useState<AgentActivityItemData[]>(INITIAL_ACTIVITIES);
  const [isRunning, setIsRunning] = useState(true);
  // WCAG 2.2.2: while animations are paused the trace holds its current step.
  const motionPaused = useMotionPaused();
  const pausedRef = useRef(motionPaused);
  pausedRef.current = motionPaused;
  const traceTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(traceTimer.current), []);

  const handleRestart = () => {
    setIsRunning(true);
    setActivities(
      INITIAL_ACTIVITIES.map((a, i) => ({
        ...a,
        status: i === 0 ? 'running' : 'pending',
      }))
    );

    let step = 0;
    clearInterval(traceTimer.current);
    const timer = setInterval(() => {
      if (pausedRef.current) return; // hold the trace on its current step
      step++;
      if (step <= INITIAL_ACTIVITIES.length) {
        setActivities((prev) =>
          prev.map((item, idx) => {
            if (idx < step - 1) return { ...item, status: 'success' };
            if (idx === step - 1) return { ...item, status: 'running' };
            return { ...item, status: 'pending' };
          })
        );
      } else {
        setActivities((prev) =>
          prev.map((item) => ({ ...item, status: 'success' }))
        );
        setIsRunning(false);
        clearInterval(timer);
      }
    }, 900);
    traceTimer.current = timer;
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 py-2 sm:py-6">
      {/* Status line + Restart button (no box: Options-screen layout) */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex items-center gap-2 text-base leading-[18px]" role="status">
          <span className="text-mc-300">Status:</span>
          {isRunning ? (
            <>
              <OreSpinner cell={2} paused={motionPaused} className="text-mc-yellow" />
              <span className="text-mc-yellow">Running trace</span>
            </>
          ) : (
            <span className="text-mc-green">Completed</span>
          )}
        </p>

        <button
          type="button"
          onClick={handleRestart}
          className={cn(ORE_BUTTON, 'min-w-[160px]')}
        >
          <RotateCw aria-hidden="true" />
          Restart
        </button>
      </div>

      {/* Agent Activity Component */}
      <AIAgentActivity
        activities={activities}
        isRunning={isRunning}
        paused={motionPaused}
        defaultExpandedIds={['act-1', 'act-4']}
      />
    </div>
  );
};

// =============================================================================
// 5. CROSS-COMPONENT INTEGRATION SHOWCASE
// =============================================================================

export const CrossComponentLiveShowcase: React.FC = () => {
  const [pipelineState, setPipelineState] = useState<'idle' | 'executing' | 'complete'>('complete');

  const runPipeline = () => {
    setPipelineState('executing');
    setTimeout(() => {
      setPipelineState('complete');
    }, 2000);
  };

  const integrationActivities: AgentActivityItemData[] = [
    {
      id: 'pipe-1',
      type: 'thinking',
      title: 'Analyze User Request',
      description: 'User requested runtime benchmark and catalog metrics for new components.',
      status: 'success',
      duration: '38ms',
    },
    {
      id: 'pipe-2',
      type: 'database_query',
      title: 'Fetch Registry Telemetry Data',
      description: 'Queried database for component sizes, downloads, and stability index.',
      status: 'success',
      duration: '112ms',
    },
    {
      id: 'pipe-3',
      type: 'code_execution',
      title: 'Aggregate Table Rows & Compute Statistics',
      description: 'Calculated median tree-shake efficiency across all 96 components.',
      status: 'success',
      duration: '84ms',
    },
  ];

  const integrationTableColumns: ColumnDef<any>[] = [
    { id: 'name', header: 'Component', accessorKey: 'name', sortable: true },
    { id: 'downloads', header: 'Installs', accessorKey: 'downloads', sortable: true, align: 'right' },
    { id: 'size', header: 'Bundle', accessorKey: 'size', sortable: true, align: 'right' },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      cell: ({ value }) => (
        <span className="text-mc-green">{value}</span>
      ),
    },
  ];

  const integrationTableData = [
    { id: '1', name: 'AI Response', downloads: '14.2k', size: '3.4 KB', status: 'Verified' },
    { id: '2', name: 'Advanced Data Table', downloads: '18.9k', size: '4.8 KB', status: 'Verified' },
    { id: '3', name: 'Chat', downloads: '12.4k', size: '4.1 KB', status: 'Verified' },
    { id: '4', name: 'AI Agent Activity', downloads: '9.8k', size: '3.1 KB', status: 'Verified' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
      {/* Header strip: popup body + one green action */}
      <div className="mc-popup flex flex-col gap-4 p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base leading-5 text-mc-50">Cross-Component Pipeline Demo</h3>
            <span className="mc-tag text-base">E2E Flow</span>
          </div>
          <p className="text-base leading-5 text-mc-300">
            Demonstrates Chat → Agent Activity → AI Response → Advanced Data Table in a cohesive unified flow.
          </p>
        </div>

        <button type="button" onClick={runPipeline} className={cn(ORE_BUTTON, 'mc-button-colored shrink-0')}>
          <Play aria-hidden="true" />
          <span>Execute Full Pipeline</span>
        </button>
      </div>

      {/* Simulated Chat Message */}
      <div className="flex items-start justify-end gap-2.5">
        <div className="rounded-none rounded-none bg-surface-raised border-2 border-border p-3 text-base text-text-primary max-w-md shadow-xs">
          Analyze the new EasyAI components and provide a structured metrics comparison.
        </div>
        <div className="w-7 h-7 rounded-none bg-surface-raised border-2 border-border flex items-center justify-center text-text-primary shrink-0 text-base">
          You
        </div>
      </div>

      {/* Step 1: Agent Activity */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-base text-text-muted px-1">
          <Cpu className="w-3.5 h-3.5" />
          <span>1. Autonomous Agent Execution Trace</span>
        </div>
        <AIAgentActivity
          activities={integrationActivities}
          isRunning={pipelineState === 'executing'}
          title="Pipeline Execution Steps"
        />
      </div>

      {/* Step 2: AI Response with embedded Advanced Data Table */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-base text-text-muted px-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>2. Synthesized AI Response & Embedded Data Table</span>
        </div>

        <AIResponse
          modelName="Claude 3.7 Sonnet"
          status={pipelineState === 'executing' ? 'generating' : 'complete'}
          content={
            pipelineState === 'executing'
              ? ''
              : `I have completed the system audit across the **4 new Vantablack UI components**. All components adhere to the monochromatic design tokens and feature 0 third-party styling lock-ins.

### Component Telemetry Overview`
          }
          sources={[
            { id: 1, title: 'Vantablack UI Component Catalog', url: 'https://github.com/itsLighty/vantablack-ui' },
            { id: 2, title: 'Bundlephobia Web Audit', url: 'https://bundlephobia.com' },
          ]}
        >
          <AIResponseHeader modelBadge="Claude 3.7 Sonnet" />
          <AIResponseContent />

          {/* Embedded Data Table inside Response! */}
          {pipelineState === 'complete' && (
            <div className="my-3">
              <AdvancedDataTable
                data={integrationTableData}
                columns={integrationTableColumns}
                defaultPageSize={5}
                title="Performance & Verification Matrix"
              />
            </div>
          )}

          <AIResponseSources
            sources={[
              { id: 1, title: 'Vantablack UI Component Catalog', url: 'https://github.com/itsLighty/vantablack-ui' },
              { id: 2, title: 'Bundlephobia Web Audit', url: 'https://bundlephobia.com' },
            ]}
          />
          <AIResponseActions />
        </AIResponse>
      </div>
    </div>
  );
};

// =============================================================================
// 6. DOT SHADER LIVE SHOWCASE
// =============================================================================

export const DotShaderLiveShowcase: React.FC = () => {
  const [accentColor, setAccentColor] = useState('#fbf9de');
  const [spacing, setSpacing] = useState(20);
  const [cursorRadius, setCursorRadius] = useState(160);
  const dotSize = 1.5;
  const distortionStrength = 0.4;

  const colorPresets = [
    { label: 'White', value: '#fbf9de' },
    { label: 'Gray', value: '#dcd1bc' },
    { label: 'Aqua', value: '#89ffe1' },
    { label: 'Turquoise', value: '#2ccea6' },
    { label: 'Gold', value: '#d9a441' },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel */}
      <OrePanel className="lg:grid-cols-3">
        <OreSwatches
          label="Accent"
          options={colorPresets}
          value={accentColor}
          onChange={setAccentColor}
        />
        <OreSlider label="Spacing" display={String(spacing)} value={spacing} min={14} max={30} onChange={setSpacing} />
        <OreSlider
          label="Radius"
          display={String(cursorRadius)}
          value={cursorRadius}
          min={100}
          max={240}
          onChange={setCursorRadius}
        />
      </OrePanel>

      {/* Live Interactive Canvas */}
      <div className="relative w-full h-[380px] rounded-none overflow-hidden border-2 border-mc-700 bg-mc-900">
        <DotShader
          dotColor="rgba(255, 255, 255, 0.14)"
          accentColor={accentColor}
          spacing={spacing}
          dotSize={dotSize}
          cursorRadius={cursorRadius}
          distortionStrength={distortionStrength}
          maxScale={2.4}
          className="h-full w-full flex items-center justify-center"
        >
          <div className="relative z-10 flex flex-col items-center justify-center text-center p-6 max-w-lg mx-auto pointer-events-none select-none">
            <span className="text-base uppercase px-3 py-1 rounded-none border-2 border-mc-700 bg-mc-750/90 text-mc-300 mb-3 shadow-sm">
              Point Primitive Dot Matrix
            </span>
            <h3 className="text-2xl sm:text-4xl text-mc-50">
              Interactive Dot Shader
            </h3>
            <p className="mt-2 text-base text-mc-300 max-w-md">
              Move your pointer across the canvas to experience magnetic cursor repulsion and proximity illumination.
            </p>
          </div>
        </DotShader>
      </div>
    </div>
  );
};

// =============================================================================
// 7. GLITCH TEXT LIVE SHOWCASE
// =============================================================================

export const GlitchTextLiveShowcase: React.FC = () => {
  const [variant, setVariant] = useState<GlitchVariant>('rgb-split');
  const [trigger, setTrigger] = useState<GlitchTrigger>('continuous');
  const [intensity, setIntensity] = useState<GlitchIntensity>('medium');
  const [text, setText] = useState('VANTABLACK KINETIC MOTION');
  const [key, setKey] = useState(0);

  const variants: GlitchVariant[] = ['rgb-split', 'slice', 'vhs', 'scramble', 'pulse'];
  const triggers: GlitchTrigger[] = ['continuous', 'hover', 'click'];
  const intensities: GlitchIntensity[] = ['low', 'medium', 'high'];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel */}
      <OrePanel>
        <OreSegmented
          label="Variant"
          className="sm:col-span-2"
          options={variants.map((v) => ({ value: v, label: v }))}
          value={variant}
          onChange={setVariant}
        />
        <OreSegmented
          label="Trigger"
          options={triggers.map((t) => ({ value: t, label: capitalize(t) }))}
          value={trigger}
          onChange={setTrigger}
        />
        <OreSegmented
          label="Intensity"
          options={intensities.map((i) => ({ value: i, label: capitalize(i) }))}
          value={intensity}
          onChange={setIntensity}
        />
        <div className="flex min-w-0 flex-col gap-2 sm:col-span-2">
          <OreLabel htmlFor="glitch-text-input">Text</OreLabel>
          <div className="flex items-stretch gap-2">
            <input
              id="glitch-text-input"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type text to animate..."
              className="mc-field min-w-0 flex-1 px-3 py-[6px] text-base text-mc-50 placeholder:text-mc-300"
            />
            <button type="button" onClick={() => setKey((k) => k + 1)} className={cn(ORE_BUTTON, 'shrink-0')}>
              <RotateCw aria-hidden="true" />
              <span className="hidden sm:inline">Retrigger</span>
            </button>
          </div>
        </div>
      </OrePanel>

      {/* Live Showcase Box */}
      <div className="relative w-full min-h-[260px] sm:min-h-[280px] rounded-none overflow-hidden border-2 border-mc-700 bg-mc-900 flex flex-col items-center justify-center p-4 sm:p-8 text-center select-none">
        <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4 max-w-full overflow-hidden">
          <GlitchText
            key={`${key}-${variant}-${trigger}-${intensity}`}
            as="h2"
            text={text || 'VANTABLACK KINETIC MOTION'}
            variant={variant}
            trigger={trigger}
            intensity={intensity}
            color1="#fbf9de"
            color2="#aba092"
            className="text-2xl sm:text-5xl text-mc-50 break-all"
          />
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-base text-mc-300">
            <span className="px-2 py-0.5 rounded-none bg-mc-800 border-2 border-mc-700 text-mc-50">
              variant: {variant}
            </span>
            <span className="px-2 py-0.5 rounded-none bg-mc-800 border-2 border-mc-700 text-mc-50">
              trigger: {trigger}
            </span>
            <span className="px-2 py-0.5 rounded-none bg-mc-800 border-2 border-mc-700 text-mc-50">
              intensity: {intensity}
            </span>
          </div>
          {trigger === 'hover' && (
            <span className="text-base text-mc-400">
              Hover over the text to trigger glitch cycle
            </span>
          )}
          {trigger === 'click' && (
            <span className="text-base text-mc-400">
              Click the text to trigger burst animation
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 8. METEORS LIVE SHOWCASE
// =============================================================================

export const MeteorsLiveShowcase: React.FC = () => {
  const [meteorCount, setMeteorCount] = useState(25);
  const [colorPreset, setColorPreset] = useState('#f3eed5');
  const angle = 215;

  const presets = [
    { label: 'Light', head: '#f3eed5', trail: '#6e5c66' },
    { label: 'Gray', head: '#dcd1bc', trail: '#6e5c66' },
    { label: 'Turquoise', head: '#2ccea6', trail: '#2ccea6' },
    { label: 'Gold', head: '#d9a441', trail: '#d9a441' },
  ];

  const currentPreset = presets.find((p) => p.head === colorPreset) || presets[0];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel */}
      <OrePanel>
        <OreSwatches
          label="Palette"
          options={presets.map((p) => ({ value: p.head, label: p.label }))}
          value={colorPreset}
          onChange={setColorPreset}
        />
        <OreSlider label="Count" display={String(meteorCount)} value={meteorCount} min={10} max={40} onChange={setMeteorCount} />
      </OrePanel>

      {/* Live Feature Cards with Meteors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative rounded-none overflow-hidden bg-mc-800 border-2 border-mc-700 p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] flex flex-col justify-between select-none">
          <Meteors
            number={meteorCount}
            color={currentPreset.head}
            trailColor={currentPreset.trail}
            angle={angle}
            tailLength={65}
          />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-base uppercase px-2.5 py-1 rounded-none border-2 border-mc-700 bg-mc-750/90 text-mc-300">
              Meteors Stream
            </span>
            <span className="h-2 w-2 rounded-none animate-ping bg-mc-100" />
          </div>
          <div className="relative z-10 mt-6">
            <h3 className="text-xl sm:text-2xl text-mc-50">Meteor Stream Engine</h3>
            <p className="text-base text-mc-300 mt-2">
              Hardware-accelerated CSS keyframe streaks streaming seamlessly across cards and hero containers.
            </p>
          </div>
        </div>

        <div className="relative rounded-none overflow-hidden bg-mc-750 border-2 border-mc-700 p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] flex flex-col justify-between select-none">
          <Meteors
            number={Math.round(meteorCount * 0.7)}
            color={currentPreset.head}
            trailColor={currentPreset.trail}
            angle={angle}
            tailLength={45}
          />
          <div className="relative z-10">
            <span className="text-base text-mc-400 uppercase">Card Micro-Motion</span>
            <h4 className="text-lg sm:text-xl text-mc-50 mt-1">Zero JavaScript Runtime</h4>
            <p className="text-base text-mc-300 mt-2">
              Pure CSS keyframe transforms with randomized distribution and automatic prefers-reduced-motion support.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-2 pt-4">
            <button
              type="button"
              className={cn(ORE_BUTTON, 'mc-button-colored')}
            >
              Explore Component
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 9. RAINBOW BUTTON LIVE SHOWCASE
// =============================================================================

export const RainbowButtonLiveShowcase: React.FC = () => {
  const [variant, setVariant] = useState<RainbowButtonVariant>('default');
  const [size, setSize] = useState<RainbowButtonSize>('default');
  const [speed, setSpeed] = useState(3);
  const [glow, setGlow] = useState(true);
  const [clickCount, setClickCount] = useState(0);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel: selectable groups, switch, slider */}
      <OrePanel>
        <OreSegmented<RainbowButtonVariant>
          label="Variant"
          options={[
            { value: 'default', label: 'Default' },
            { value: 'outline', label: 'Outline' },
          ]}
          value={variant}
          onChange={setVariant}
        />
        <OreSegmented<RainbowButtonSize>
          label="Size"
          options={[
            { value: 'sm', label: 'Small' },
            { value: 'default', label: 'Default' },
            { value: 'lg', label: 'Large' },
          ]}
          value={size}
          onChange={setSize}
        />
        <OreSwitch label="Ambient Glow" checked={glow} onChange={setGlow} />
        <OreSlider
          label="Speed"
          display={`${speed}s`}
          value={speed}
          min={1}
          max={6}
          onChange={setSpeed}
        />
      </OrePanel>

      {/* Stage */}
      <McStage className="flex min-h-[260px] flex-col items-center justify-center gap-6 overflow-hidden p-6 sm:min-h-[280px] sm:p-8">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <RainbowButton
            variant={variant}
            size={size}
            speed={speed}
            glow={glow}
            onClick={() => setClickCount((c) => c + 1)}
          >
            <Sparkles className="size-4" />
            <span>Get Unlimited Access</span>
          </RainbowButton>

          <RainbowButton
            variant="outline"
            size={size}
            speed={speed}
            glow={glow}
            onClick={() => setClickCount((c) => c + 1)}
          >
            <span>Explore Documentation</span>
            <ArrowRight className="size-4" />
          </RainbowButton>
        </div>

        {clickCount > 0 && (
          <p role="status" className="text-base leading-[18px] text-mc-300">
            Clicked <span className="text-mc-50">{clickCount.toLocaleString('en-US')}</span>{' '}
            {clickCount === 1 ? 'time' : 'times'}
          </p>
        )}
      </McStage>
    </div>
  );
};

// =============================================================================
// 10. SCROLL VELOCITY TEXT LIVE SHOWCASE
// =============================================================================

export const ScrollVelocityTextLiveShowcase: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [intensity, setIntensity] = useState(1.2);
  const expandDistance = 300;

  const scrollDown = () => {
    containerRef.current?.scrollBy({ top: 120, behavior: 'smooth' });
  };

  const scrollUp = () => {
    containerRef.current?.scrollBy({ top: -120, behavior: 'smooth' });
  };

  const resetScroll = () => {
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel: scroll actions + intensity slider */}
      <OrePanel>
        <div className="flex min-w-0 flex-col gap-2">
          <OreLabel>Scroll</OreLabel>
          <div className="flex gap-2">
            <button type="button" onClick={scrollDown} aria-label="Scroll down" className={cn(ORE_BUTTON, 'min-w-0 flex-1')}>
              <ArrowDown aria-hidden="true" />
              <span className="hidden truncate sm:inline">Down</span>
            </button>
            <button type="button" onClick={scrollUp} aria-label="Scroll up" className={cn(ORE_BUTTON, 'min-w-0 flex-1')}>
              <ArrowUp aria-hidden="true" />
              <span className="hidden truncate sm:inline">Up</span>
            </button>
            <button type="button" onClick={resetScroll} aria-label="Reset scroll" className={cn(ORE_BUTTON, 'mc-button-general min-w-0 flex-1')}>
              <RotateCw aria-hidden="true" />
              <span className="hidden truncate sm:inline">Reset</span>
            </button>
          </div>
        </div>
        <OreSlider
          label="Intensity"
          display={`${intensity.toFixed(1)}x`}
          value={intensity}
          min={0.5}
          max={2.5}
          step={0.1}
          onChange={setIntensity}
        />
      </OrePanel>

      {/* Scroll area: list background between separators, game scroller.
          The text block is sticky near the top, so it is visible on load and
          stays in view while the container scrolls under it. */}
      <McStage
        ref={containerRef}
        className="h-[340px] overflow-y-auto overflow-x-hidden sm:h-[380px]"
      >
        <div className="flex min-h-[900px] flex-col items-center px-4 pb-6 pt-4 text-center sm:px-6">
          <p className="max-w-full text-base leading-[18px] text-mc-300">
            Scroll this list down and up to see the velocity effect
          </p>

          <div className="sticky top-12 z-10 mt-12 flex w-full flex-col items-center gap-4 sm:top-16 sm:mt-16">
            <ScrollVelocityText
              as="h2"
              text="BUILD THE FUTURE"
              scrollContainerRef={containerRef}
              expandDistance={expandDistance}
              intensity={intensity}
              minLetterSpacing={0.02}
              maxLetterSpacing={0.6}
              maxScale={1.4}
              fadeStart={0.6}
              className="text-center text-2xl font-normal uppercase text-mc-50 sm:text-5xl"
            />
            <p className="max-w-sm px-2 text-base leading-[18px] text-mc-300">
              Direction-aware letter-spacing expanding on downward momentum with zero per-frame React re-renders.
            </p>
          </div>

          <p className="mt-auto text-base leading-[18px] text-mc-400">
            End of velocity track · Scroll back up to restore rest state
          </p>
        </div>
      </McStage>
    </div>
  );
};

// =============================================================================
// 11. SHOOTING STARS LIVE SHOWCASE
// =============================================================================

export const ShootingStarsLiveShowcase: React.FC = () => {
  const [starCount, setStarCount] = useState(120);
  const interval = 1600;
  const [trailColor, setTrailColor] = useState('#f3eed5');
  const [parallax, setParallax] = useState(true);

  const palettes = [
    { label: 'Ivory', color: '#f3eed5' },
    { label: 'Parchment', color: '#dcd1bc' },
    { label: 'Turquoise', color: '#2ccea6' },
    { label: 'Purple', color: '#ad99e7' },
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel: trail swatches, parallax switch, star slider */}
      <OrePanel className="lg:grid-cols-3">
        <OreSwatches
          label="Trail Tint"
          options={palettes.map((p) => ({ value: p.color, label: p.label }))}
          value={trailColor}
          onChange={setTrailColor}
        />
        <OreSwitch label="Mouse Parallax" checked={parallax} onChange={setParallax} />
        <OreSlider
          label="Stars"
          display={String(starCount)}
          value={starCount}
          min={60}
          max={200}
          onChange={setStarCount}
        />
      </OrePanel>

      {/* Live Cosmos Canvas */}
      <McStage className="h-[360px] overflow-hidden sm:h-[420px]">
        <ShootingStars
          background="transparent"
          starCount={starCount}
          interval={interval}
          starColors={['#fbf9de', '#f3eed5', '#ebe3cb', '#dcd1bc']}
          trailColor={trailColor}
          headColor="#fbf9de"
          nebula={false}
          parallax={parallax}
          clickToSpawn={true}
          className="w-full h-full flex items-center justify-center"
        >
          <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center justify-center p-4 text-center pointer-events-none sm:p-6">
            <span className="mb-2 text-base leading-[18px] text-mc-300">Celestial Shooting Stars</span>
            <h2 className="text-2xl font-normal text-mc-50 sm:text-5xl">Shooting Stars Canvas</h2>
            <p className="mt-2 max-w-md text-base leading-[18px] text-mc-300">
              Twinkling celestial starfield and shooting stars shedding stepped stardust.
            </p>
            <span className="mt-4 text-base leading-[18px] text-mc-yellow">
              Click or tap anywhere to summon a meteor
            </span>
          </div>
        </ShootingStars>
      </McStage>
    </div>
  );
};

// =============================================================================
// 12. SPARKLES CORE LIVE SHOWCASE
// =============================================================================

export const SparklesCoreLiveShowcase: React.FC = () => {
  const [shape, setShape] = useState<SparkleShape>('mixed');
  const [cursorMode, setCursorMode] = useState<SparkleCursorMode>('repulse');
  const [density, setDensity] = useState(110);
  const twinkleSpeed = 1;

  const shapes: SparkleShape[] = ['circle', 'star', 'cross', 'mixed'];
  const cursorModes: SparkleCursorMode[] = ['repulse', 'attract', 'sparkle', 'none'];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Ore control panel */}
      <OrePanel>
        <OreSegmented
          label="Shape"
          options={shapes.map((v) => ({ value: v, label: capitalize(v) }))}
          value={shape}
          onChange={setShape}
        />
        <OreSegmented
          label="Cursor"
          options={cursorModes.map((m) => ({ value: m, label: capitalize(m) }))}
          value={cursorMode}
          onChange={setCursorMode}
        />
        <OreSlider label="Density" display={String(density)} value={density} min={50} max={180} onChange={setDensity} />
      </OrePanel>

      {/* Live Sparkles Canvas Box */}
      <div className="relative w-full h-[340px] sm:h-[380px] rounded-none overflow-hidden border-2 border-mc-700 bg-mc-900 flex items-center justify-center select-none">
        <SparklesCore
          background="#120c10"
          minSize={0.6}
          maxSize={2.4}
          particleDensity={density}
          particleShape={shape}
          cursorMode={cursorMode}
          twinkleSpeed={twinkleSpeed}
          particleColors={['#fbf9de', '#f3eed5', '#ebe3cb', '#dcd1bc', '#aba092']}
          className="w-full h-full"
        >
          <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 sm:px-6 text-center pointer-events-none max-w-lg mx-auto">
            <span className="text-base uppercase text-mc-300 bg-mc-750/90 border-2 border-mc-700 px-2.5 sm:px-3 py-1 rounded-none mb-2 sm:mb-3 shadow-sm">
              Particle Sparkles Engine
            </span>
            <h2 className="text-2xl sm:text-5xl text-mc-50">
              Sparkles Core
            </h2>
            <p className="mt-2 sm:mt-3 text-base text-mc-300 max-w-sm">
              Multi-shape geometry, continuous twinkling phase modulation, and cursor repulsion dynamics.
            </p>
          </div>
        </SparklesCore>
      </div>
    </div>
  );
};

// =============================================================================
// 13. STICKY PAGES LIVE SHOWCASE
// =============================================================================

export const StickyPagesLiveShowcase: React.FC = () => {
  return (
    <div className="w-full flex flex-col gap-4">
      {/* Overview Info Header */}
      <div className="p-2.5 sm:p-3 rounded-none bg-mc-800 border-2 border-mc-700 text-base flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-mc-300 text-base">
          <Layers className="w-4 h-4 text-mc-50 shrink-0" />
          <span>Pure Static CSS Stacking · Native browser scrolling with physical shadows</span>
        </div>
        <span className="text-base text-mc-400 self-end sm:self-auto">position: sticky</span>
      </div>

      {/* Scoped Sticky Container Demo */}
      <div className="relative w-full h-[400px] sm:h-[460px] overflow-y-auto rounded-none border-2 border-mc-700 bg-mc-900 p-3 sm:p-4 select-none scrollbar-thin scrollbar-thumb-zinc-800">
        <div className="space-y-4 pb-20">
          {/* Intro Card */}
          <div className="h-40 sm:h-48 rounded-none bg-mc-800 border-2 border-mc-700 p-4 sm:p-6 flex flex-col justify-center items-center text-center">
            <span className="text-base text-mc-400 uppercase">Scroll Container</span>
            <h3 className="text-lg sm:text-xl text-mc-50 mt-1">Scroll Down to Stack Pages</h3>
            <p className="text-base text-mc-300 mt-1 max-w-sm">
              Each section locks at the top and stacks over the previous one with elevated top drop shadows.
            </p>
          </div>

          {/* Stacking Page 1 */}
          <div className="sticky top-0 z-10 rounded-none bg-mc-800 border-2 border-mc-700 p-5 sm:p-8 min-h-[260px] sm:min-h-[300px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-base text-mc-50 px-2.5 py-1 rounded-none bg-mc-750 border-2 border-mc-700">
                01. ARCHITECTURE
              </span>
              <span className="text-base text-mc-400">Engine Layer</span>
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl text-mc-50">High-Performance Sub-system</h3>
              <p className="text-base text-mc-300 mt-2 max-w-md">
                Distributed architecture designed for low-latency web interactions with zero layout shifts.
              </p>
            </div>
          </div>

          {/* Stacking Page 2 */}
          <div className="sticky top-4 z-20 rounded-none bg-mc-750 border-2 border-mc-700 p-5 sm:p-8 min-h-[260px] sm:min-h-[300px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-base text-mc-50 px-2.5 py-1 rounded-none bg-[#1a1216] border-2 border-mc-700">
                02. DESIGN SYSTEM
              </span>
              <span className="text-base text-mc-400">Visual Tokens</span>
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl text-mc-50">Modern Monochromatic Aesthetic</h3>
              <p className="text-base text-mc-300 mt-2 max-w-md">
                Curated typography, precision spring physics, and physical shadow depth.
              </p>
            </div>
          </div>

          {/* Stacking Page 3 */}
          <div className="sticky top-8 z-30 rounded-none bg-[#1a1216] border-2 border-mc-700 p-5 sm:p-8 min-h-[260px] sm:min-h-[300px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-base text-mc-50 px-2.5 py-1 rounded-none bg-mc-700 border-2 border-mc-600">
                03. PRODUCTION READY
              </span>
              <span className="text-base text-mc-400">Release Flow</span>
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl text-mc-50">Zero Third-Party Lock-in</h3>
              <p className="text-base text-mc-300 mt-2 max-w-md">
                Direct code ownership delivered seamlessly via shadcn CLI with full typing.
              </p>
            </div>
          </div>

          {/* Subsequent Natural Flow Card */}
          <div className="h-36 sm:h-40 rounded-none bg-mc-800 border-2 border-mc-700 p-4 sm:p-6 flex flex-col justify-center items-center text-center">
            <span className="text-base text-mc-50">Natural Flow Resumes</span>
            <p className="text-base text-mc-400 mt-1">Normal page scrolling continues smoothly after stack release.</p>
          </div>
        </div>
      </div>
    </div>
  );
};


