import { motion } from 'framer-motion';
import { CreditCard, Shield, BookOpen } from 'lucide-react';
import { MorphingMegaMenu, type MegaMenuItem } from '../../../ui/MorphingMegaMenu';
import type { ComponentPreviewProps } from '../types';

const PREVIEW_ITEMS: MegaMenuItem[] = [
  {
    id: 'features',
    label: 'Platform',
    content: (
      <div className="w-[236px] p-1 space-y-1">
        <div className="flex min-h-[56px] items-center gap-[12px] px-[8px] py-[8px]">
          <span className="mc-slot flex size-10 shrink-0 items-center justify-center text-mc-50">
            <CreditCard className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base leading-[20px] text-mc-50">Payments</p>
            <p className="truncate text-base leading-[20px] text-mc-300">Global checkout</p>
          </div>
        </div>
        <div className="flex min-h-[56px] items-center gap-[12px] px-[8px] py-[8px]">
          <span className="mc-slot flex size-10 shrink-0 items-center justify-center text-mc-50">
            <Shield className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base leading-[20px] text-mc-50">Shield</p>
            <p className="truncate text-base leading-[20px] text-mc-300">Fraud prevention</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'resources',
    label: 'Resources',
    content: (
      <div className="w-[236px] p-1 space-y-1">
        <div className="flex min-h-[56px] items-center gap-[12px] px-[8px] py-[8px]">
          <span className="mc-slot flex size-10 shrink-0 items-center justify-center text-mc-50">
            <BookOpen className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base leading-[20px] text-mc-50">Documentation</p>
            <p className="truncate text-base leading-[20px] text-mc-300">API and SDKs</p>
          </div>
        </div>
      </div>
    ),
  },
  { id: 'pricing', label: 'Pricing', href: '#pricing' },
];

export default function MorphingMegaMenuPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 w-full flex flex-col items-center justify-start pt-6 px-3 select-none">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[300px]"
      >
        <MorphingMegaMenu items={PREVIEW_ITEMS} />
      </motion.div>
    </div>
  );
}
