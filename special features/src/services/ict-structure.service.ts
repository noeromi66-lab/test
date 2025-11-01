import { Candle, MarketStructure, SwingPoint } from '@/types/ict-strategy.types';

export function findSwingHighs(candles: Candle[], window = 5): SwingPoint[] {
  const swings: SwingPoint[] = [];
  for (let i = window; i < candles.length - window; i++) {
    const isSwing = Array.from({ length: window }, (_, j) => j + 1)
      .every(j => candles[i].high > candles[i + j].high && candles[i].high > candles[i - j].high);
    
    if (isSwing) {
      const type = swings.length === 0 ? 'HH' : 
        (candles[i].high > swings[swings.length - 1].price ? 'HH' : 'LH');
      swings.push({ type, price: candles[i].high, timestamp: candles[i].timestamp, index: i });
    }
  }
  return swings;
}

export function findSwingLows(candles: Candle[], window = 5): SwingPoint[] {
  const swings: SwingPoint[] = [];
  for (let i = window; i < candles.length - window; i++) {
    const isSwing = Array.from({ length: window }, (_, j) => j + 1)
      .every(j => candles[i].low < candles[i + j].low && candles[i].low < candles[i - j].low);
    
    if (isSwing) {
      const type = swings.length === 0 ? 'HL' :
        (candles[i].low < swings[swings.length - 1].price ? 'LL' : 'HL');
      swings.push({ type, price: candles[i].low, timestamp: candles[i].timestamp, index: i });
    }
  }
  return swings;
}

export function analyzeStructure(candles: Candle[]): MarketStructure {
  const highs = findSwingHighs(candles);
  const lows = findSwingLows(candles);
  const swings = [...highs, ...lows].sort((a, b) => a.timestamp - b.timestamp);
  
  const lastHigh = highs[highs.length - 1] || null;
  const lastLow = lows[lows.length - 1] || null;
  
  let trend: MarketStructure['trend'] = 'ranging';
  if (swings.length >= 4) {
    const recent = swings.slice(-4);
    const hasHH = recent.some(s => s.type === 'HH');
    const hasHL = recent.some(s => s.type === 'HL');
    const hasLH = recent.some(s => s.type === 'LH');
    const hasLL = recent.some(s => s.type === 'LL');
    
    if (hasHH && hasHL && !hasLL) trend = 'bullish';
    else if (hasLH && hasLL && !hasHH) trend = 'bearish';
  }
  
  const currentPrice = candles[candles.length - 1].close;
  let breakDetected = false;
  let breakDirection: 'bullish' | 'bearish' | null = null;
  
  if (lastHigh && currentPrice > lastHigh.price && trend !== 'bullish') {
    breakDetected = true;
    breakDirection = 'bullish';
  }
  if (lastLow && currentPrice < lastLow.price && trend !== 'bearish') {
    breakDetected = true;
    breakDirection = 'bearish';
  }
  
  return { trend, swings, lastHigh, lastLow, breakDetected, breakDirection };
}

export function detectCHoCH(current: MarketStructure, previous: MarketStructure, price: number) {
  if (current.trend === previous.trend) return { detected: false, direction: null, price: 0 };
  
  if (previous.trend === 'bearish' && current.trend !== 'bearish') {
    const lastLH = previous.swings.filter(s => s.type === 'LH').sort((a, b) => b.timestamp - a.timestamp)[0];
    if (lastLH && price > lastLH.price) {
      return { detected: true, direction: 'bullish' as const, price: lastLH.price };
    }
  }
  
  if (previous.trend === 'bullish' && current.trend !== 'bullish') {
    const lastHL = previous.swings.filter(s => s.type === 'HL').sort((a, b) => b.timestamp - a.timestamp)[0];
    if (lastHL && price < lastHL.price) {
      return { detected: true, direction: 'bearish' as const, price: lastHL.price };
    }
  }
  
  return { detected: false, direction: null, price: 0 };
}
