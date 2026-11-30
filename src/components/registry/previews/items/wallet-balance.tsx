import { WalletBalance } from '../../../ui/WalletBalance';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 w-full flex items-center justify-center p-2 overflow-hidden select-none">
      <div className="w-[160px] flex items-center justify-center">
        <WalletBalance visible={!isHovered} />
      </div>
    </div>
  );
}
