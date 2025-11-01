import { Button } from "@/components/ui/button";
import { TrendingUp, Lock } from "lucide-react";

export interface TradingPair {
  symbol: string;
  name: string;
  ticker: string;
  decimals: number;
}

// Extended pairs for complete market coverage
export const TRADING_PAIRS: TradingPair[] = [
  { symbol: 'EURUSD', name: 'Euro/Dollar', ticker: 'C:EURUSD', decimals: 5 },
  { symbol: 'GBPUSD', name: 'Pound/Dollar', ticker: 'C:GBPUSD', decimals: 5 },
  { symbol: 'XAUUSD', name: 'Gold/Dollar', ticker: 'C:XAUUSD', decimals: 2 },
  { symbol: 'GBPJPY', name: 'Pound/Yen', ticker: 'C:GBPJPY', decimals: 3 },
  { symbol: 'USDJPY', name: 'Dollar/Yen', ticker: 'C:USDJPY', decimals: 3 },
];

interface PairSelectorProps {
  selected: string;
  onSelect: (symbol: string) => void;
  disabled?: boolean;
  subscriptionTier: 'novice' | 'student' | 'trader';
  onUpgradeClick: () => void;
}

const PairSelector = ({ selected, onSelect, disabled, subscriptionTier, onUpgradeClick }: PairSelectorProps) => {
  const isPairLocked = (symbol: string) => {
    if (subscriptionTier === 'trader') return false;
    if (subscriptionTier === 'student') return false;
    // Novice tier can't access DJI and NDX
    return symbol === 'DJI' || symbol === 'NDX';
  };

  // All pairs are now currency pairs (no indices)
  const allPairs = TRADING_PAIRS;

  const renderPairButton = (pair: TradingPair) => {
    const locked = isPairLocked(pair.symbol);
    return (
      <Button
        key={pair.symbol}
        variant={selected === pair.symbol ? 'default' : 'outline'}
        size="sm"
        onClick={() => locked ? onUpgradeClick() : onSelect(pair.symbol)}
        disabled={disabled && !locked}
        className={`font-semibold transition-smooth flex-1 min-w-0 h-auto py-2 px-3 ${
          locked ? 'opacity-60 cursor-pointer hover:opacity-80' : ''
        }`}
      >
        <div className="flex flex-col items-start w-full gap-0.5">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 flex-shrink-0" />
            <span className="text-xs font-bold">{pair.symbol}</span>
            {locked && (
              <Lock className="w-2.5 h-2.5 text-muted-foreground/70 flex-shrink-0" />
            )}
          </div>
          <span className="text-[10px] opacity-70 truncate w-full text-left">{pair.name}</span>
        </div>
      </Button>
    );
  };

  return (
    <div className="flex flex-col gap-2 w-full max-w-2xl">
      {/* First row: 3 pairs */}
      <div className="flex flex-wrap gap-2">
        {allPairs.slice(0, 3).map(renderPairButton)}
      </div>
      
      {/* Second row: 2 pairs */}
      <div className="flex flex-wrap gap-2">
        {allPairs.slice(3, 5).map(renderPairButton)}
      </div>
    </div>
  );
};

export default PairSelector;
