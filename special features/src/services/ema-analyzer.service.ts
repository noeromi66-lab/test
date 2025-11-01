import type { Candle, EMAValues, TrendAnalysis, EMACrossover, EMASignal } from '../types/ema-strategy.types';
import { getCurrentEMAValues, areEMAsAligned, getPricePosition, getDistanceToEMA } from './ema-calculator.service';

export function analyzeTrend(currentPrice: number, emas: EMAValues, previousEmas: EMAValues): TrendAnalysis {
  const priceVsEma200 = getPricePosition(currentPrice, emas.ema200);
  const aligned = areEMAsAligned(emas, 'bullish');
  const bearishAligned = areEMAsAligned(emas, 'bearish');
  
  let direction: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  
  if (aligned && priceVsEma200 === 'above') {
    direction = 'bullish';
    const spacing = Math.abs(emas.ema50 - emas.ema200);
    strength = spacing > 0.001 ? 'strong' : spacing > 0.0005 ? 'medium' : 'weak';
  } else if (bearishAligned && priceVsEma200 === 'below') {
    direction = 'bearish';
    const spacing = Math.abs(emas.ema50 - emas.ema200);
    strength = spacing > 0.001 ? 'strong' : spacing > 0.0005 ? 'medium' : 'weak';
  }
  
  // Check EMA200 break
  const prevPriceVsEma200 = getPricePosition(currentPrice, previousEmas.ema200);
  const ema200Broken = priceVsEma200 !== prevPriceVsEma200 && prevPriceVsEma200 !== 'at';
  
  return {
    direction,
    priceVsEma200,
    ema200Role: priceVsEma200 === 'above' ? 'support' : priceVsEma200 === 'below' ? 'resistance' : 'neutral',
    ema200Broken,
    breakDirection: ema200Broken ? (priceVsEma200 === 'above' ? 'upward' : 'downward') : undefined,
    strength
  };
}

export function detectCrossover(
  emas: EMAValues,
  previousEmas: EMAValues,
  currentPrice: number
): EMACrossover {
  const crossingEMAs: ('50/100' | '100/200' | '50/200')[] = [];
  
  // Check 50/100 crossover
  if ((previousEmas.ema50 < previousEmas.ema100 && emas.ema50 > emas.ema100) ||
      (previousEmas.ema50 > previousEmas.ema100 && emas.ema50 < emas.ema100)) {
    crossingEMAs.push('50/100');
  }
  
  // Check 100/200 crossover
  if ((previousEmas.ema100 < previousEmas.ema200 && emas.ema100 > emas.ema200) ||
      (previousEmas.ema100 > previousEmas.ema200 && emas.ema100 < emas.ema200)) {
    crossingEMAs.push('100/200');
  }
  
  // Check 50/200 crossover
  if ((previousEmas.ema50 < previousEmas.ema200 && emas.ema50 > emas.ema200) ||
      (previousEmas.ema50 > previousEmas.ema200 && emas.ema50 < emas.ema200)) {
    crossingEMAs.push('50/200');
  }
  
  const detected = crossingEMAs.length > 0;
  let type: 'golden_cross' | 'death_cross' | 'triple_cross' | null = null;
  let momentum: 'bullish' | 'bearish' | null = null;
  
  if (detected) {
    const bullish = emas.ema50 > emas.ema100 && emas.ema100 > emas.ema200;
    const bearish = emas.ema50 < emas.ema100 && emas.ema100 < emas.ema200;
    
    if (crossingEMAs.length >= 2) {
      type = 'triple_cross';
    } else if (crossingEMAs.includes('50/200')) {
      type = emas.ema50 > emas.ema200 ? 'golden_cross' : 'death_cross';
    } else {
      type = bullish ? 'golden_cross' : 'death_cross';
    }
    
    momentum = bullish ? 'bullish' : bearish ? 'bearish' : null;
  }
  
  const candlePosition = {
    vsEma50: getPricePosition(currentPrice, emas.ema50),
    vsEma100: getPricePosition(currentPrice, emas.ema100),
    vsEma200: getPricePosition(currentPrice, emas.ema200)
  };
  
  // Uncertainty if price is between EMAs during crossover
  const uncertaintyPoint = detected && (
    candlePosition.vsEma50 !== candlePosition.vsEma200 ||
    candlePosition.vsEma100 !== candlePosition.vsEma200
  );
  
  return {
    detected,
    type,
    crossingEMAs,
    momentum,
    candlePosition,
    uncertaintyPoint
  };
}

export function generateSignal(
  pair: string,
  candles: Candle[],
  timestamp: string
): EMASignal {
  const currentPrice = candles[candles.length - 1].close;
  const { current: emas, previous: previousEmas } = getCurrentEMAValues(candles);
  
  const trend = analyzeTrend(currentPrice, emas, previousEmas);
  const crossover = detectCrossover(emas, previousEmas, currentPrice);
  
  // Determine signal status
  let status: 'SIGNAL' | 'ALERT' | 'HOLD' = 'HOLD';
  let direction: 'BUY' | 'SELL' | undefined;
  let signalType: 'momentum' | 'trend_continuation' | 'ema200_bounce' | undefined;
  let confidence: 'high' | 'medium' | 'low' = 'low';
  let explanation = '';
  
  // SIGNAL: Strong momentum crossover with trend alignment
  if (crossover.detected && crossover.momentum && trend.direction === crossover.momentum && trend.strength !== 'weak') {
    status = 'SIGNAL';
    direction = crossover.momentum === 'bullish' ? 'BUY' : 'SELL';
    signalType = 'momentum';
    confidence = trend.strength === 'strong' ? 'high' : 'medium';
    explanation = `${crossover.type?.replace('_', ' ').toUpperCase()} detected with strong ${trend.direction} trend. EMAs are properly aligned.`;
  }
  // SIGNAL: EMA200 bounce with aligned trend
  else if (trend.ema200Broken && trend.direction !== 'neutral' && trend.strength !== 'weak') {
    status = 'SIGNAL';
    direction = trend.direction === 'bullish' ? 'BUY' : 'SELL';
    signalType = 'ema200_bounce';
    confidence = trend.strength === 'strong' ? 'high' : 'medium';
    explanation = `Price ${trend.breakDirection} through EMA200. Strong ${trend.direction} momentum building.`;
  }
  // ALERT: Trend continuation setup
  else if (trend.direction !== 'neutral' && !crossover.uncertaintyPoint && 
           getDistanceToEMA(currentPrice, emas.ema50) < 10) {
    status = 'ALERT';
    direction = trend.direction === 'bullish' ? 'BUY' : 'SELL';
    signalType = 'trend_continuation';
    confidence = 'medium';
    explanation = `Price near EMA50 in ${trend.direction} trend. Watch for continuation setup.`;
  }
  // ALERT: Crossover forming but uncertain
  else if (crossover.detected && crossover.uncertaintyPoint) {
    status = 'ALERT';
    explanation = `EMA crossover detected but price position uncertain. Monitor closely for confirmation.`;
  }
  // HOLD: No clear setup
  else {
    status = 'HOLD';
    explanation = trend.direction === 'neutral' 
      ? 'EMAs not aligned. No clear trend direction.'
      : `${trend.direction.charAt(0).toUpperCase() + trend.direction.slice(1)} trend but no immediate entry setup.`;
  }
  
  // Calculate entry levels for SIGNAL
  let entryPrice: number | undefined;
  let stopLoss: number | undefined;
  let takeProfit1: number | undefined;
  let takeProfit2: number | undefined;
  
  if (status === 'SIGNAL' && direction) {
    entryPrice = currentPrice;
    const pipDistance = 0.0001; // 10 pips for forex, adjust for gold
    const slDistance = pair.includes('XAU') ? 20 * pipDistance : 20 * pipDistance;
    const tp1Distance = slDistance * 2; // 2:1 R:R
    const tp2Distance = slDistance * 3; // 3:1 R:R
    
    if (direction === 'BUY') {
      stopLoss = emas.ema200 - slDistance;
      takeProfit1 = entryPrice + tp1Distance;
      takeProfit2 = entryPrice + tp2Distance;
    } else {
      stopLoss = emas.ema200 + slDistance;
      takeProfit1 = entryPrice - tp1Distance;
      takeProfit2 = entryPrice - tp2Distance;
    }
  }
  
  return {
    pair,
    timestamp,
    status,
    direction,
    entryPrice,
    stopLoss,
    takeProfit1,
    takeProfit2,
    signalType,
    confidence,
    trend,
    crossover,
    explanation,
    createdAt: new Date().toISOString()
  };
}

// Optional: Enhance explanation with Lovable AI (Gemini)
export async function enhanceExplanationWithGemini(
  signal: EMASignal,
  lovableApiKey: string
): Promise<string> {
  try {
    const prompt = `You are a professional forex trading analyst. Given this EMA analysis, provide a concise 2-sentence trading recommendation:

Pair: ${signal.pair}
Signal: ${signal.status} ${signal.direction || ''}
Type: ${signal.signalType || 'N/A'}
Confidence: ${signal.confidence || 'N/A'}
Current Analysis: ${signal.explanation}

Provide a clear, actionable explanation for traders. Be professional and concise.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'You are a concise trading analyst. Keep responses under 50 words.' },
          { role: 'user', content: prompt }
        ],
        max_completion_tokens: 100
      })
    });
    
    if (!response.ok) return signal.explanation;
    
    const data = await response.json();
    return data.choices?.[0]?.message?.content || signal.explanation;
  } catch (error) {
    console.error('Failed to enhance explanation:', error);
    return signal.explanation;
  }
}
