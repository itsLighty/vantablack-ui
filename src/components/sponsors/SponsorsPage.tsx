import React from 'react';
import { Check } from 'lucide-react';
import { Container } from '../layout/Container';
import { SPONSOR_CONTACT_EMAIL, isPaymentLinkReady, isSponsorContactReady } from '../../lib/sponsor-config';
import {
  MAX_SLOTS,
  SPONSOR_PRICE,
  getActiveSponsors,
  getCheckoutHref,
  getOpenSlots,
  getSponsorHref,
  stats,
  type Sponsor,
} from '../../lib/sponsors';
import { trackSponsorClick, trackSponsorCta } from '../../lib/sponsor-tracking';
import { Reveal } from './Reveal';
import { SponsorLogo } from './SponsorLogo';
import { UnfoldAccordion } from '../ui/UnfoldAccordion';
import { mcButton, mcButtonCta, mcInlineLink, mcRail } from '../layout/mc-chrome';

// The page's one gold Ore CTA (fluid on phones).
const CTA_CLASS = `${mcButton} ${mcButtonCta} w-full sm:w-[400px]`;

// Section title (32px Minecraft Ten) in section-heading tan.
const H2 = 'text-2xl font-normal text-mc-heading';

const WHY_SPONSOR = [
  'Real developers, they come to copy and ship',
  'Growing every month, new components every week',
  'UTM-tagged links for campaign attribution',
];

const BENEFITS = [
  'Logo on the home page',
  'Logo on this page',
  'UTM-tagged link',
  'Live in 24h',
];

const SPONSOR_FAQS = [
  {
    id: 'how-it-works',
    title: 'How does it work',
    content: (
      <p>
        You pay securely through checkout with a one-time payment, then send your logo, company name, and link through a short Tally form. I’ll email to confirm I received your details, and your logo will go live within 24 hours. No calls, back and forth, or account to create.
      </p>
    ),
  },
  {
    id: 'what-you-get',
    title: 'What exactly do I get',
    content: (
      <p>
        Your logo appears on the home page and sponsors page, alongside a link to your site with UTM tags for campaign attribution in your analytics. Your placement goes live within 24 hours of sending your details and stays up for one full month. It’s one payment with no auto-renewal.
      </p>
    ),
  },
  {
    id: 'why-easyui',
    title: 'Why sponsor EasyUI',
    content: (
      <p>
        EasyUI grows every day, with new components and developers using them in real products. Your logo appears where developers choose tools for a project. Early sponsors get the launch price and help keep EasyUI free and open source.
      </p>
    ),
  },
  {
    id: 'after-the-month',
    title: 'What happens after the month ends, and how many spots are there',
    content: (
      <p>
        There are only four spots, filled first come, first placed. Your payment doesn’t renew automatically, and your logo comes down when the month ends. You can sponsor again if a spot is open. The launch price may increase next month.
      </p>
    ),
  },
  {
    id: 'placement-order',
    title: 'How is my sponsor slot assigned',
    content: (
      <p>
        Checkout does not reserve a specific slot. I’ll verify completed payments in Dodo Payments and assign placements by Dodo’s payment time, then email you to confirm. If all four slots fill before your payment completes, I’ll contact you about a refund or waitlist.
      </p>
    ),
  },
];
function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function SponsorSlot({ sponsor }: { sponsor: Sponsor }) {
  return (
    <a
      href={getSponsorHref(sponsor) || undefined}
      target="_blank"
      rel="noopener sponsored"
      aria-label={`Visit ${sponsor.name} (opens in a new tab)`}
      onClick={() => trackSponsorClick(sponsor.name, 'sponsors-page')}
      className="mc-slot mc-slot-hover flex aspect-square min-h-11 flex-col items-center justify-center gap-2 p-3 text-center focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-0"
    >
      <SponsorLogo sponsor={sponsor} imgClassName="h-8 max-w-full" />
      <div className="w-full min-w-0">
        <div className="truncate text-base text-mc-50">{sponsor.name}</div>
        <div className="truncate text-base text-mc-300">{displayUrl(sponsor.url)}</div>
      </div>
    </a>
  );
}

export const SponsorsPage: React.FC = () => {
  const activeSponsors = getActiveSponsors().slice(0, MAX_SLOTS);
  const paymentReady = isPaymentLinkReady;
  const checkoutHref = getCheckoutHref();
  const openSlots = getOpenSlots();
  const emailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent('EasyUI sponsorship')}`;
  const waitlistHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent('EasyUI sponsor availability')}`;
  const handleSponsorCta = () => trackSponsorCta({ placement: 'sponsors-page' });

  const numbers = [
    { value: stats.last30d.visitors, label: 'Visitors', countUp: true },
    { value: stats.last30d.pageViews, label: 'Page views', countUp: true },
  ];

  return (
    <main className="min-h-screen pb-24 text-mc-50">
      <Container size="lg">
        <section className="scroll-mt-28 pt-4 sm:pt-8">
          <Reveal>
            <div className="mx-auto flex max-w-[720px] flex-col items-center text-center">
              <span className="text-base text-mc-heading">Sponsorship</span>
              <h1 aria-label="Get your brand in front of developers" className="mt-2 text-2xl font-normal text-mc-50">
                <span className="block">Get your brand in</span>
                <span className="block">front of developers</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-base text-mc-300">
                <span className="block sm:inline">Reach a global community of developers</span>{' '}
                <span className="block sm:inline">building with EasyUI</span>
              </p>
              <div className="mt-6 flex w-full justify-center">{openSlots === 0 ? (
                    <div className="flex w-full flex-col items-center gap-3">
                      <button type="button" disabled className={CTA_CLASS}>Sold out</button>
                      <p className="max-w-[48ch] text-base text-mc-300">
                        Interested in sponsoring? <a href={waitlistHref} className={mcInlineLink}>Email {SPONSOR_CONTACT_EMAIL}</a> and I can discuss a future placement or waitlist.
                      </p>
                    </div>
                  ) : paymentReady ? (
                    <a href={checkoutHref} target="_blank" rel="noopener" onClick={handleSponsorCta} className={CTA_CLASS}>Become a sponsor</a>
                  ) : (
                    <div className="flex w-full flex-col items-center gap-2">
                      <button type="button" disabled className={CTA_CLASS}>Become a sponsor</button>
                      <span className="text-base text-mc-300">Sponsorships opening soon</span>
                    </div>
                  )}</div>
            </div>
          </Reveal>
        </section>

        <Reveal delay={0.04} className="mt-8 sm:mt-10">
          <section id="slots" aria-labelledby="slots-heading" className="mx-auto max-w-[720px] scroll-mt-28">
            {/* Ore popup: header strip with the title, a row of four big slots */}
            <div className="bg-mc-750 shadow-[0_0_0_2px_#120c10]">
            <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px]">
              <h2 id="slots-heading" className="text-base font-normal text-mc-50">
                Sponsors
              </h2>
            </div>
            <div className="p-5">
            <p className="text-base text-mc-300">First come, first placed · only 4 slots</p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Four sponsor placements">
              {Array.from({ length: MAX_SLOTS }, (_, index) => {
                const slot = index + 1;
                const sponsor = activeSponsors.find((candidate) => candidate.slot === slot);
                if (sponsor) return <SponsorSlot key={sponsor.name} sponsor={sponsor} />;
                return (
                  <div
                    key={slot}
                    className="mc-slot flex aspect-square min-h-11 items-center justify-center px-2 text-base text-mc-400"
                  >
                    Your logo
                  </div>
                );
              })}
            </div>
            </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.04} className="mt-[clamp(4rem,10vw,9rem)]">
          <section aria-labelledby="numbers-heading" className="mx-auto max-w-[720px]">
            <h2 id="numbers-heading" className={H2}>
              By the numbers
            </h2>
            <p className="mt-1 text-base text-mc-300">We’re growing every day</p>

            <div className="mt-4">
              <div className={`${mcRail} grid grid-cols-2`}>
                {numbers.map((number) => (
                  <div key={number.label} className={`px-4 py-5 sm:px-6 sm:py-6 ${number.label === 'Visitors' ? 'border-r-2 border-mc-600' : ''}`}>
                    <div className="text-2xl sm:text-5xl font-normal text-mc-50">
                      {number.value}
                    </div>
                    <div className="mt-2 text-base text-mc-300">{number.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-3 text-right text-base text-mc-300">
              Last 30 days, from Tracewell. Checked Nov 2, 2026
            </p>
          </section>
        </Reveal>

        <Reveal delay={0.08} className="mt-[clamp(4rem,10vw,9rem)]">
          <section aria-labelledby="why-heading" className="mx-auto max-w-[720px]">
            <h2 id="why-heading" className={H2}>
              Why sponsor
            </h2>

            <ul className="mt-4 grid gap-2 md:grid-cols-3">
              {WHY_SPONSOR.map((point) => (
                <li key={point} className={`${mcRail} p-5 text-base text-mc-50`}>
                  {point}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        <Reveal delay={0.16} className="mt-[clamp(4rem,10vw,9rem)]">
          <section aria-labelledby="process-heading" className="mx-auto max-w-[720px] scroll-mt-28">
            <h2 id="process-heading" className={H2}>How it works</h2>
            <ol className="relative mt-5 grid gap-5 pl-14 before:absolute before:bottom-4 before:left-[21px] before:top-4 before:w-0.5 before:bg-mc-600 lg:grid-cols-4 lg:gap-0 lg:pl-0 lg:before:left-0 lg:before:right-0 lg:before:top-[21px] lg:before:bottom-auto lg:before:h-0.5 lg:before:w-auto">
              {[
                { title: 'Pay', detail: 'Secure checkout' }, { title: 'Send details', detail: 'Via the Tally form' }, { title: 'We confirm', detail: 'By email' }, { title: 'Go live in 24h', detail: 'We’ll email you' },
              ].map((step, index) => (
                <li key={step.title} className="relative min-w-0 lg:pr-4 lg:pt-14">
                  <span className="mc-slot absolute -left-14 top-0 flex size-11 items-center justify-center text-base text-mc-50 lg:left-0">{index + 1}</span>
                  <h3 className="pt-3 text-base font-normal text-mc-50 lg:pt-0">{step.title}</h3>
                  <p className="text-base text-mc-300">{step.detail}</p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        <Reveal delay={0.2} className="mt-[clamp(4rem,10vw,9rem)]">
          <section id="pricing" aria-labelledby="pricing-heading" className="mx-auto max-w-[720px] scroll-mt-24">
            <h2 id="pricing-heading" className="sr-only">
              Pricing
            </h2>

            <div className="mc-popup p-2 sm:p-3">
              <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
                <div>
                  <p className="text-base text-mc-gold">
                    Launch offer, one month
                  </p>

                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-5xl font-normal text-mc-50">
                      ${SPONSOR_PRICE}
                    </span>
                    <span className="text-base text-mc-300 line-through">
                      $69
                    </span>
                    <span className="text-base text-mc-300">/ month</span>
                  </div>
                  <p className="mt-2 max-w-[48ch] text-base text-mc-300">
                    One-time payment. No auto-renewal. Launch pricing may go up next month, so early sponsors get the best rate.
                  </p>

                  <div className="mt-6 [&_a]:sm:w-full [&_button]:sm:w-full">
                    {openSlots > 0 && paymentReady ? (
                      <a href={checkoutHref} target="_blank" rel="noopener" onClick={handleSponsorCta} className={CTA_CLASS}>
                        Become a sponsor
                      </a>
                    ) : openSlots === 0 ? (
                      <button
                        type="button"
                        disabled
                        className={CTA_CLASS}
                        title="All sponsor slots are full"
                      >
                        Sold out
                      </button>
                    ) : (
                      <div className="flex flex-col items-start gap-2">
                        <button type="button" disabled className={CTA_CLASS} title="Sponsorships opening soon">Become a sponsor</button>
                        <p className="text-base text-mc-300">Sponsorships opening soon</p>
                      </div>
                    )}

                    {openSlots === 0 && isSponsorContactReady && (
                      <p className="mt-3 max-w-[48ch] text-base text-mc-300">
                        Interested in sponsoring? <a
                          href={waitlistHref}
                          className={mcInlineLink}
                        >
                          Email {SPONSOR_CONTACT_EMAIL
                        }</a> and I can discuss a future placement or waitlist.
                      </p>
                    )}

                  </div>
                </div>

                <div className="lg:pl-6">
                  <h3 className="text-base font-normal text-mc-heading">
                    What you get
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {BENEFITS.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2 text-base text-mc-50">
                        <Check className="size-6 shrink-0 text-mc-green" aria-hidden="true" />
                        {benefit}
                      </li>
                    ))}
                  </ul>

                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.24} className="mt-[clamp(4rem,10vw,9rem)]">
          <section aria-labelledby="faq-heading" className="mx-auto max-w-[720px]">
            <h2 id="faq-heading" className={`mb-4 ${H2}`}>Questions</h2>
            <UnfoldAccordion
              items={SPONSOR_FAQS}
              className="bg-transparent"
            />
            <p className="mt-4 text-base text-mc-300">
              Still have a question?{' '}
              {isSponsorContactReady ? <a href={emailHref} className={mcInlineLink}>Email us</a> : 'Sponsorships opening soon'}
            </p>
          </section>
        </Reveal>
      </Container>
    </main>
  );
};

export default SponsorsPage;
