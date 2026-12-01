import React from 'react';
import { Container } from './Container';
import { EasyUISnail } from './EasyUISnail';
import { GITHUB_URL } from '../../lib/constants';
import { mcButton, mcInlineLink } from './mc-chrome';

export interface FooterProps {
  onNavigateHome?: () => void;
  onNavigateComponents?: () => void;
  onNavigateDocs?: () => void;
  onNavigateSponsors?: () => void;
  onNavigateSkill?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onNavigateComponents,
  onNavigateDocs,
  onNavigateSponsors,
  onNavigateSkill,
}) => {
  const handleInternalNavigation =
    (callback?: () => void) =>
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        e.button === 0 &&
        callback
      ) {
        e.preventDefault();
        callback();
      }
    };

  return (
    <>
      <style>{`
        .easyui-footer-nav {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }

        @media (min-width: 640px) {
          .easyui-footer-nav { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }

        @media (min-width: 1024px) {
          .easyui-footer-nav { grid-template-columns: repeat(6, 144px); }
        }
      `}</style>

      <footer className="relative text-mc-300">
        {/* Footer separator. The snail that used to walk along it moved off
            the 2px grid, so the footer keeps only the logo mark below. */}
        <div className="mc-separator-bottom" aria-hidden="true" />
        <Container size="xl">
          <div className="pt-10 pb-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col items-start gap-2">
                <a
                  href="/"
                  aria-label="EasyUI home"
                  onClick={handleInternalNavigation(onNavigateHome)}
                  className="group inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-2"
                >
                  <EasyUISnail size={40} className="text-mc-gold" />
                  <span className="text-base text-mc-gold group-hover:underline group-focus-visible:underline">easyui</span>
                </a>
                <p className="max-w-xs text-base text-mc-300">
                  Open-source, thoughtful components for modern React interfaces
                </p>
              </div>

              {/* Footer links: a grid of GUI buttons, like the game's menu screens */}
              <nav className="easyui-footer-nav" aria-label="Footer navigation">
                <a href="/components" onClick={handleInternalNavigation(onNavigateComponents)} className={mcButton}>Components</a>
                <a href="/docs/introduction" onClick={handleInternalNavigation(onNavigateDocs)} className={mcButton}>Docs</a>
                <a href="/skill" onClick={handleInternalNavigation(onNavigateSkill)} className={mcButton}>Skill</a>
                <a href="/sponsors" onClick={handleInternalNavigation(onNavigateSponsors)} className={mcButton}>Sponsors</a>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={mcButton}>GitHub</a>
                <a href="/llms.txt" className={mcButton}>LLMs</a>
              </nav>
            </div>

            {/* Title-screen corner text: version left, credit right */}
            <div className="mc-separator-top mt-8" aria-hidden="true" />
            <div className="mt-4 flex flex-col gap-2 text-base sm:flex-row sm:items-center sm:justify-between">
              <p className="text-mc-400">EasyUI {new Date().getFullYear()}</p>
              <p className="text-mc-400">
                © {new Date().getFullYear()} EasyUI <span aria-hidden="true" className="px-2">·</span> Built by{' '}
                <a href="https://x.com/surajmaurya_m" target="_blank" rel="noopener noreferrer" className={mcInlineLink}>Suraj</a>
              </p>
            </div>
          </div>
        </Container>
      </footer>
    </>
  );
};

export default Footer;
