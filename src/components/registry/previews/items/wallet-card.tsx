import { WalletCard } from '../../../ui/WalletCard';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 w-full flex items-center justify-center p-3 pointer-events-none overflow-hidden">
      {/* The card renders at its natural 458px width and is shown at exactly
          half size (GUI scale 1), so every GUI pixel stays one whole pixel. */}
      <div className="w-[229px] h-[150px] flex items-center justify-center">
        <div className="origin-center shrink-0" style={{ width: 458, transform: 'scale(0.5)' }}>
          <WalletCard
            balance={hovered ? '$5,128.40' : '$4,566.00'}
            buttonLabel="Use Wallet"
            cardType="Mastercard"
            cardLastFour="3040"
          />
        </div>
      </div>
    </div>
  );
}
