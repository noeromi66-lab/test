import { Candle, OrderBlock, BreakerBlock, FairValueGap, RetestEvent } from '@/types/ict-strategy.types';

const MIN_IMPULSE = 3;
const MIN_BODY_RATIO = 0.65;

export function detectOrderBlocks(candles: Candle[], maxAge = 200): OrderBlock[] {
  const blocks: OrderBlock[] = [];
  
  for (let i = MIN_IMPULSE; i < candles.length - 1; i++) {
    const checkImpulse = (direction: 'up' | 'down') => {
      return Array.from({ length: MIN_IMPULSE }).every((_, j) => {
        const c = candles[i + j + 1];
        const body = Math.abs(c.close - c.open);
        const range = c.high - c.low;
        const isBullish = c.close > c.open;
        return range > 0 && (body / range > MIN_BODY_RATIO) && 
               (direction === 'up' ? isBullish : !isBullish);
      });
    };
    
    const ob = candles[i];
    const age = candles.length - i;
    if (age > maxAge) continue;
    
    const impulseCandles = candles.slice(i + 1, i + 1 + MIN_IMPULSE);
    const strength = impulseCandles.reduce((sum, c) => sum + Math.abs(c.close - c.open), 0) * 10000;
    
    if (checkImpulse('up') && ob.close < ob.open) {
      const mid = (ob.high + ob.low) / 2;
      const mitigated = candles.slice(i + 1).some(c => c.low <= mid);
      const retested = candles.slice(i + 1).some(c => c.low <= ob.high && c.high >= ob.low);
      
      blocks.push({
        id: `OB_${ob.timestamp}_bull`,
        type: 'bullish',
        high: ob.high,
        low: ob.low,
        timestamp: ob.timestamp,
        index: i,
        strength,
        mitigated,
        failed: false,
        retested,
        retestCount: retested ? 1 : 0
      });
    }
    
    if (checkImpulse('down') && ob.close > ob.open) {
      const mid = (ob.high + ob.low) / 2;
      const mitigated = candles.slice(i + 1).some(c => c.high >= mid);
      const retested = candles.slice(i + 1).some(c => c.low <= ob.high && c.high >= ob.low);
      
      blocks.push({
        id: `OB_${ob.timestamp}_bear`,
        type: 'bearish',
        high: ob.high,
        low: ob.low,
        timestamp: ob.timestamp,
        index: i,
        strength,
        mitigated,
        failed: false,
        retested,
        retestCount: retested ? 1 : 0
      });
    }
  }
  
  return blocks;
}

export function detectBreakerBlocks(obs: OrderBlock[], candles: Candle[]): BreakerBlock[] {
  const breakers: BreakerBlock[] = [];
  
  for (const ob of obs) {
    if (ob.failed) continue;
    
    const after = candles.slice(ob.index + 1);
    let broken = false;
    let breakTime = 0;
    
    for (const c of after) {
      if (ob.type === 'bullish' && c.close < ob.low) {
        broken = true;
        breakTime = c.timestamp;
        break;
      }
      if (ob.type === 'bearish' && c.close > ob.high) {
        broken = true;
        breakTime = c.timestamp;
        break;
      }
    }
    
    if (broken) {
      ob.failed = true;
      breakers.push({
        id: `BREAKER_${ob.id}`,
        originalOB: ob,
        direction: ob.type === 'bullish' ? 'bearish' : 'bullish',
        high: ob.high,
        low: ob.low,
        breakTime,
        chochConfirmed: false,
        mitigated: false
      });
    }
  }
  
  return breakers;
}

export function detectFVGs(candles: Candle[], minGap = 5): FairValueGap[] {
  const fvgs: FairValueGap[] = [];
  const MULT = 10000;
  
  for (let i = 1; i < candles.length - 1; i++) {
    const prev = candles[i - 1];
    const next = candles[i + 1];
    
    if (prev.high < next.low) {
      const gap = (next.low - prev.high) * MULT;
      if (gap >= minGap) {
        const filled = candles.slice(i + 2).some(c => c.low <= prev.high);
        fvgs.push({
          id: `FVG_${candles[i].timestamp}_bull`,
          type: 'bullish',
          top: next.low,
          bottom: prev.high,
          size: gap,
          timestamp: candles[i].timestamp,
          filled
        });
      }
    }
    
    if (prev.low > next.high) {
      const gap = (prev.low - next.high) * MULT;
      if (gap >= minGap) {
        const filled = candles.slice(i + 2).some(c => c.high >= prev.low);
        fvgs.push({
          id: `FVG_${candles[i].timestamp}_bear`,
          type: 'bearish',
          top: prev.low,
          bottom: next.high,
          size: gap,
          timestamp: candles[i].timestamp,
          filled
        });
      }
    }
  }
  
  return fvgs;
}

function getPipMultiplier(pair: string): number {
  if (pair.includes('JPY')) return 100;
  if (pair.includes('XAU')) return 10;
  return 10000;
}

export function detectRetest(
  price: number,
  candle: Candle,
  zone: OrderBlock | BreakerBlock,
  pair: string
): RetestEvent | null {
  const zoneType = 'originalOB' in zone ? 'breaker' : 'ob';
  const { high, low } = zone;
  const mult = getPipMultiplier(pair);
  
  let distance = 0;
  if (price > high) distance = (price - high) * mult;
  else if (price < low) distance = (low - price) * mult;
  
  const inside = price >= low && price <= high;
  if (!inside && distance > 20) return null;
  
  let phase: RetestEvent['phase'] = 'approaching';
  if (inside || distance < 2) phase = 'touching';
  
  const body = Math.abs(candle.close - candle.open);
  const upWick = candle.high - Math.max(candle.open, candle.close);
  const downWick = Math.min(candle.open, candle.close) - candle.low;
  
  const rejection = (
    (zoneType === 'ob' && 'type' in zone && zone.type === 'bullish' && downWick > 2 * body) ||
    (zoneType === 'ob' && 'type' in zone && zone.type === 'bearish' && upWick > 2 * body) ||
    (zoneType === 'breaker' && 'direction' in zone && zone.direction === 'bullish' && downWick > 2 * body) ||
    (zoneType === 'breaker' && 'direction' in zone && zone.direction === 'bearish' && upWick > 2 * body)
  );
  
  if (rejection && inside) phase = 'reacting';
  
  return {
    zoneId: zone.id,
    zoneType: zoneType as any,
    pair,
    price,
    distance,
    inside,
    rejection,
    phase
  };
}

export function updateOBStatus(ob: OrderBlock, candle: Candle): OrderBlock {
  const updated = { ...ob };
  const mid = (ob.high + ob.low) / 2;
  
  if (candle.low <= ob.high && candle.high >= ob.low) {
    updated.retested = true;
    updated.retestCount++;
  }
  
  if (ob.type === 'bullish' && candle.low <= mid) updated.mitigated = true;
  if (ob.type === 'bearish' && candle.high >= mid) updated.mitigated = true;
  if (ob.type === 'bullish' && candle.close < ob.low) updated.failed = true;
  if (ob.type === 'bearish' && candle.close > ob.high) updated.failed = true;
  
  return updated;
}

export function updateBreakerStatus(breaker: BreakerBlock, candle: Candle): BreakerBlock {
  const updated = { ...breaker };
  const mid = (breaker.high + breaker.low) / 2;
  
  if (breaker.direction === 'bullish' && candle.low <= mid && candle.close > mid) {
    updated.chochConfirmed = true;
  }
  if (breaker.direction === 'bearish' && candle.high >= mid && candle.close < mid) {
    updated.chochConfirmed = true;
  }
  
  if (breaker.direction === 'bullish' && candle.low <= breaker.low) updated.mitigated = true;
  if (breaker.direction === 'bearish' && candle.high >= breaker.high) updated.mitigated = true;
  
  return updated;
}

export function filterValidOBs(obs: OrderBlock[], now: number, maxAge = 7 * 24 * 60 * 60 * 1000) {
  return obs.filter(o => 
    (now - o.timestamp) <= maxAge && 
    !(o.failed && !o.mitigated) && 
    !(o.mitigated && o.retestCount > 2)
  );
}

export function filterValidFVGs(fvgs: FairValueGap[]) {
  return fvgs.filter(f => !f.filled);
}

export function filterValidBreakers(breakers: BreakerBlock[]) {
  return breakers.filter(b => !b.mitigated);
}
