import type { Candle, EMAValues } from '../types/ema-strategy.types';

export function calculateEMA(candles: Candle[], period: number): number[] {
  if (candles.length < period) throw new Error(`Not enough candles to calculate EMA${period}`);
  const emaValues: number[] = [];
  const multiplier = 2 / (period + 1);
  const firstSMA = candles.slice(0, period).reduce((s, c) => s + c.close, 0) / period;
  emaValues.push(firstSMA);
  for (let i = period; i < candles.length; i++) {
    const prev = emaValues[emaValues.length - 1];
    emaValues.push((candles[i].close - prev) * multiplier + prev);
  }
  return emaValues;
}

export function calculateAllEMAs(candles: Candle[]): { ema50: number[]; ema100: number[]; ema200: number[] } {
  if (candles.length < 200) throw new Error(`Need at least 200 candles, got ${candles.length}`);
  return {
    ema50: calculateEMA(candles, 50),
    ema100: calculateEMA(candles, 100),
    ema200: calculateEMA(candles, 200),
  };
}

export function getCurrentEMAValues(candles: Candle[]): { current: EMAValues; previous: EMAValues } {
  const { ema50, ema100, ema200 } = calculateAllEMAs(candles);
  return {
    current: { ema50: ema50[ema50.length - 1], ema100: ema100[ema100.length - 1], ema200: ema200[ema200.length - 1] },
    previous: { ema50: ema50[ema50.length - 2], ema100: ema100[ema100.length - 2], ema200: ema200[ema200.length - 2] },
  };
}

export function areEMAsAligned(emas: EMAValues, direction: 'bullish' | 'bearish'): boolean {
  if (direction === 'bullish') return emas.ema50 > emas.ema100 && emas.ema100 > emas.ema200;
  return emas.ema50 < emas.ema100 && emas.ema100 < emas.ema200;
}

export function calculateEMASpacing(emas: EMAValues, pipMultiplier = 10000): { ema50_100: number; ema100_200: number; ema50_200: number } {
  return {
    ema50_100: Math.abs(emas.ema50 - emas.ema100) * pipMultiplier,
    ema100_200: Math.abs(emas.ema100 - emas.ema200) * pipMultiplier,
    ema50_200: Math.abs(emas.ema50 - emas.ema200) * pipMultiplier,
  };
}

export function areEMAsConverging(currentEmas: EMAValues, previousEmas: EMAValues): boolean {
  const c = Math.abs(currentEmas.ema50 - currentEmas.ema200);
  const p = Math.abs(previousEmas.ema50 - previousEmas.ema200);
  return c < p;
}

export function areEMAsDiverging(currentEmas: EMAValues, previousEmas: EMAValues): boolean {
  const c = Math.abs(currentEmas.ema50 - currentEmas.ema200);
  const p = Math.abs(previousEmas.ema50 - previousEmas.ema200);
  return c > p;
}

export function getPricePosition(price: number, ema: number): 'above' | 'below' | 'at' {
  const tol = 0.00001;
  if (Math.abs(price - ema) < tol) return 'at';
  return price > ema ? 'above' : 'below';
}

export function getDistanceToEMA(price: number, ema: number, pipMultiplier = 10000): number {
  return Math.abs(price - ema) * pipMultiplier;
}

export function isPriceBetweenEMAs(price: number, emaLower: number, emaUpper: number): boolean {
  const min = Math.min(emaLower, emaUpper);
  const max = Math.max(emaLower, emaUpper);
  return price >= min && price <= max;
}
