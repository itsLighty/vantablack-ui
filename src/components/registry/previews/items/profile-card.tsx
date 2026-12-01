import { ProfileCard } from '../../../ui/ProfileCard';
import type { ComponentPreviewProps } from '../types';

export default function Preview(_props: ComponentPreviewProps) {
  return (
          <div className="h-52 w-full flex items-center justify-center p-2 pointer-events-none overflow-hidden">
            {/* Rendered at 460px wide and scaled by exactly 0.5 (whole
                pixel steps); the slot clips the lower part of the card. */}
            <div className="w-[240px] h-[200px] overflow-hidden flex items-start justify-center">
              <div
                className="origin-top shrink-0"
                style={{ width: 460, transform: 'scale(0.5)' }}
              >
                <ProfileCard
                  name="Suraj"
                  username="@surajmaurya_m"
                  description="Building Vantablack UI. Engineer."
                  followers="200K"
                  posts="72"
                  website="ui.vantablack4.com"
                />
              </div>
            </div>
          </div>
        );
}
