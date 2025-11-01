import { TrendingUp, TrendingDown } from "lucide-react";

interface PriceDisplayProps {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  decimals: number;
}

const PriceDisplay = ({ symbol, name, price, change, changePercent, decimals }: PriceDisplayProps) => {
  const isPositive = change >= 0;

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm text-muted-foreground font-medium">{symbol}</span>
          <span className="text-xs text-muted-foreground/70 ml-2">{name}</span>
        </div>
        <div className={`flex items-center gap-1 text-sm font-semibold ${
          isPositive ? 'text-success' : 'text-destructive'
        }`}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{isPositive ? '+' : ''}{changePercent.toFixed(2)}%</span>
        </div>
      </div>
      
      <div className="flex items-baseline gap-2">
        <h2 className="text-3xl sm:text-4xl font-bold text-primary">
          {symbol === 'NDX' ? '' : '$'}{price.toFixed(decimals)}
        </h2>
        <span className={`text-lg font-medium ${
          isPositive ? 'text-success' : 'text-destructive'
        }`}>
          {isPositive ? '+' : ''}{change.toFixed(decimals)}
        </span>
      </div>
    </div>
  );
};

export default PriceDisplay;
