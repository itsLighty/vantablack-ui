import React from 'react';
import { Plus } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { Container } from '../layout/Container';
import { getActiveSponsors, getOpenSlots, getSponsorHref } from '../../lib/sponsors';
import { trackSponsorClick, trackSponsorCta } from '../../lib/sponsor-tracking';
import { SponsorLogo } from './SponsorLogo';
import { mcRail, mcSlotTile } from '../layout/mc-chrome';
import { cn } from '../../lib/utils';

export interface SponsoredByProps {
  onNavigateSponsors?: () => void;
}

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

const TRACWELL_HREF =
  'https://tracwell.app/?utm_source=easyui&utm_medium=referral&utm_campaign=analytics_sponsor';

export const SponsoredBy: React.FC<SponsoredByProps> = ({ onNavigateSponsors }) => {
  const activeSponsors = getActiveSponsors();
  const openSlots = getOpenSlots();
  const shouldReduceMotion = useReducedMotion();

  const handlePlaceholderClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigateSponsors) return;
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      onNavigateSponsors();
    }
  };

  return (
    <section aria-labelledby="sponsored-by-label" className="bg-mc-900 pb-8 sm:pb-10 border-b-2 border-mc-divider">
      <Container size="lg">
        <motion.div
          initial={shouldReduceMotion ? false : 'hidden'}
          animate={shouldReduceMotion ? undefined : 'show'}
          variants={shouldReduceMotion ? undefined : containerVariants}
          className="flex justify-center"
        >
          {/* Ore rail: label + a row of 44px slots */}
          <div className={cn(mcRail, 'inline-flex flex-wrap items-center justify-center gap-3 p-2 pl-4')}>
          <motion.span
            id="sponsored-by-label"
            variants={shouldReduceMotion ? undefined : itemVariants}
            className="text-base text-mc-300"
          >
            Sponsored by
          </motion.span>

          <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Analytics provider and sponsors">
            <motion.li variants={shouldReduceMotion ? undefined : itemVariants}>
              <a
                href={TRACWELL_HREF}
                target="_blank"
                rel="noopener noreferrer sponsored"
                aria-label="Visit Tracwell, EasyUI’s analytics provider (opens in a new tab)"
                title="Tracwell"
                onClick={() => trackSponsorClick('Tracwell', 'home')}
                className={cn(mcSlotTile, 'size-11')}
              >
                <img src="/tracwell-icon-dark.svg" alt="" width="24" height="24" className="size-6 object-contain" />
              </a>
            </motion.li>

            {activeSponsors.map((sponsor) => (
              <motion.li key={sponsor.name} variants={shouldReduceMotion ? undefined : itemVariants}>
                <a
                  href={getSponsorHref(sponsor) || undefined}
                  target="_blank"
                  rel="noopener sponsored"
                  aria-label={`Visit ${sponsor.name} (opens in a new tab)`}
                  onClick={() => trackSponsorClick(sponsor.name, 'home')}
                  title={sponsor.name}
                  className={cn(mcSlotTile, 'group size-11')}
                >
                  <SponsorLogo
                    sponsor={sponsor}
                    imgClassName="h-6 max-w-6"
                    className="h-6"
                  />
                </a>
              </motion.li>
            ))}

            <motion.li variants={shouldReduceMotion ? undefined : itemVariants}>
              <a
                href="/sponsors"
                aria-label={openSlots > 0 ? 'Become a sponsor' : 'View sponsorship options and contact EasyUI'}
                title={openSlots > 0 ? 'Become a sponsor' : 'Sponsorships are full; view contact options'}
                onClick={(event) => {
                  trackSponsorCta({ placement: 'home' });
                  handlePlaceholderClick(event);
                }}
                className={cn(mcSlotTile, 'size-11 text-mc-300 hover:text-mc-50')}
              >
                <Plus className="size-6" aria-hidden="true" />
              </a>
            </motion.li>
          </ul>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};
