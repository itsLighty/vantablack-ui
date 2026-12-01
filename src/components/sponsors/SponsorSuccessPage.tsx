import React from 'react';
import { ArrowLeft, ArrowUpRight, HeartHandshake } from 'lucide-react';
import { Container } from '../layout/Container';
import { SPONSOR_CONTACT_EMAIL, TALLY_FORM_URL, isSponsorContactReady, isTallyFormReady } from '../../lib/sponsor-config';
import { mcButton, mcButtonCta, mcButtonGeneral, mcInlineLink } from '../layout/mc-chrome';

export interface SponsorSuccessPageProps {
  onNavigateHome?: () => void;
}

function getRedirectValue(params: URLSearchParams, keys: string[]): string {
  for (const [key, value] of params.entries()) {
    if (keys.includes(key.toLowerCase()) && value) return value;
  }
  return '';
}

function buildTallyUrl(paymentId: string, status: string): string {
  try {
    const url = new URL(TALLY_FORM_URL);
    if (paymentId) url.searchParams.set('payment_id', paymentId);
    if (status) url.searchParams.set('status', status);
    return url.toString();
  } catch {
    return '';
  }
}

export const SponsorSuccessPage: React.FC<SponsorSuccessPageProps> = ({ onNavigateHome }) => {
  const params = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  const paymentId = getRedirectValue(params, ['payment_id', 'paymentid', 'payment-id', 'id']);
  const status = getRedirectValue(params, ['status', 'payment_status', 'paymentstatus']).toLowerCase();
  const isFailure = /fail|cancel|declin|error|expired|void/.test(status);
  const tallyHref = buildTallyUrl(paymentId, status);
  const emailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent('EasyUI sponsor details')}`;

  const handleHomeClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigateHome || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onNavigateHome();
  };

  if (isFailure) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center py-16 text-mc-50 sm:py-24">
        <Container size="sm">
          <div className="text-center">
            <h1 className="text-2xl font-normal text-mc-50">Payment didn't go through</h1>
            <p className="mt-3 text-base text-mc-300">You can return to sponsorship details and try again.</p>
            <a href="/sponsors" className={`${mcButton} ${mcButtonCta} mt-6 w-full max-w-[400px]`}>Back to sponsors</a>
          </div>
        </Container>
      </main>
    );
  }

  return (
    <main className="flex min-h-[70vh] justify-center pt-6 pb-12 text-mc-50 sm:pt-8 sm:pb-16">
      <Container size="sm">
        <header className="mx-auto max-w-lg text-center">
          <span className="text-base text-mc-heading">Sponsor</span>
          <h1 className="mt-2 text-2xl font-normal text-mc-50">Thanks for supporting EasyUI</h1>
          <p className="mx-auto mt-3 max-w-md text-base text-mc-300">
            Send your brand details. We’ll review your submission and verify payment before approving your placement.
          </p>
          <p className="mt-3 text-base text-mc-300">
            <strong className="font-normal text-mc-50">Already paid?</strong> Submit your details and we’ll email you when your placement is live.
          </p>
          <p className="mt-2 text-base text-mc-300">
            Questions? <a href={`mailto:${SPONSOR_CONTACT_EMAIL}`} className={`${mcInlineLink} [overflow-wrap:anywhere]`}>{SPONSOR_CONTACT_EMAIL}</a>
          </p>
        </header>

        {isTallyFormReady && tallyHref ? (
          <a
            href={tallyHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Fill out the EasyUI sponsor details form"
            className="group mc-popup mx-auto mt-6 flex w-full max-w-md flex-col justify-between p-2 focus-visible:outline-2 focus-visible:outline-mc-50 focus-visible:outline-offset-2"
          >
            <span className="mb-6 flex min-h-[150px] flex-1 items-center justify-center text-mc-heading" aria-hidden="true">
              <HeartHandshake className="size-24" />
            </span>
            <span className="flex min-w-0 flex-col items-start gap-2">
              <span className="block text-base text-mc-50">Sponsor details</span>
              <span className="block text-base text-mc-300">Company, website, and logo · SVG or PNG preferred</span>
              <span className={`${mcButton} ${mcButtonCta} mt-4 w-full group-hover:mc-button-highlighted group-focus-visible:mc-button-highlighted`}>
                Submit sponsor details <ArrowUpRight className="size-6" aria-hidden="true" />
              </span>
            </span>
          </a>
        ) : (
          <div className="mc-popup mt-6 p-2 text-center">
            <p className="text-base text-mc-300">The sponsor form is temporarily unavailable.</p>
            {isSponsorContactReady && <a href={emailHref} className={`${mcInlineLink} mt-2 inline-block max-w-full text-base [overflow-wrap:anywhere]`}>Email your logo + link to {SPONSOR_CONTACT_EMAIL}</a>}
          </div>
        )}

        <div className="mt-8 text-center">
          <a href="/" onClick={handleHomeClick} className={`${mcButton} ${mcButtonGeneral} w-full max-w-[400px]`}>
            <ArrowLeft className="size-6" aria-hidden="true" />Back to EasyUI
          </a>
        </div>
      </Container>
    </main>
  );
};

export default SponsorSuccessPage;
