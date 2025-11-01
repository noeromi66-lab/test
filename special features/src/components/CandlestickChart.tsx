import { useMemo } from "react";

interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  date: string;
}

interface CandlestickChartProps {
  candles: Candle[];
  timeframe: string;
}

const CandlestickChart = ({ candles, timeframe }: CandlestickChartProps) => {
  const chartData = useMemo(() => {
    if (!candles || candles.length === 0) return null;

    // Get last 50 candles for display
    const displayCandles = candles.slice(0, 50).reverse();
    
    const prices = displayCandles.flatMap(c => [c.high, c.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    const padding = priceRange * 0.1;

    return {
      candles: displayCandles,
      minPrice: minPrice - padding,
      maxPrice: maxPrice + padding,
      priceRange: priceRange + (padding * 2),
    };
  }, [candles]);

  if (!chartData) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-card flex items-center justify-center h-[300px] sm:h-[400px]">
        <p className="text-muted-foreground">No chart data available</p>
      </div>
    );
  }

  const { candles: displayCandles, minPrice, maxPrice, priceRange } = chartData;
  const candleWidth = 8;
  const candleGap = 4;
  const chartWidth = displayCandles.length * (candleWidth + candleGap);
  const chartHeight = 300;

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-muted-foreground">
          CHART - {timeframe}
        </h3>
        <span className="text-xs text-muted-foreground">
          {displayCandles.length} candles
        </span>
      </div>
      
      <div className="overflow-x-auto scrollbar-thin">
        <svg 
          width={Math.max(chartWidth, 300)} 
          height={chartHeight}
          className="mx-auto"
        >
          {/* Price grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((percent) => {
            const y = chartHeight - (chartHeight * percent);
            const price = minPrice + (priceRange * percent);
            return (
              <g key={percent}>
                <line
                  x1="0"
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="hsl(var(--border))"
                  strokeWidth="1"
                  opacity="0.3"
                />
                <text
                  x={chartWidth + 5}
                  y={y + 4}
                  fill="hsl(var(--muted-foreground))"
                  fontSize="10"
                  className="font-mono"
                >
                  ${price.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Candlesticks */}
          {displayCandles.map((candle, i) => {
            const x = i * (candleWidth + candleGap) + candleGap;
            const isGreen = candle.close >= candle.open;
            
            const openY = chartHeight - ((candle.open - minPrice) / priceRange) * chartHeight;
            const closeY = chartHeight - ((candle.close - minPrice) / priceRange) * chartHeight;
            const highY = chartHeight - ((candle.high - minPrice) / priceRange) * chartHeight;
            const lowY = chartHeight - ((candle.low - minPrice) / priceRange) * chartHeight;

            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.abs(closeY - openY) || 1;

            return (
              <g key={candle.timestamp}>
                {/* Wick */}
                <line
                  x1={x + candleWidth / 2}
                  y1={highY}
                  x2={x + candleWidth / 2}
                  y2={lowY}
                  stroke={isGreen ? 'hsl(var(--success))' : 'hsl(var(--destructive))'}
                  strokeWidth="1.5"
                  opacity="0.8"
                />
                {/* Body */}
                <rect
                  x={x}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={isGreen ? 'hsl(var(--success))' : 'hsl(var(--destructive))'}
                  opacity="0.9"
                  rx="1"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 flex items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-success rounded-sm"></div>
          <span>Bullish</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-destructive rounded-sm"></div>
          <span>Bearish</span>
        </div>
      </div>
    </div>
  );
};

export default CandlestickChart;
