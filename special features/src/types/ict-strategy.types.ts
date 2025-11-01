export type Direction = 'bullish' | 'bearish';
export type SwingType = 'HH' | 'HL' | 'LH' | 'LL';
export type Phase = 'approaching' | 'touching' | 'reacting' | 'confirmed' | 'failed';

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface SwingPoint {
  type: SwingType;
  price: number;
  timestamp: number;
  index: number;
}

export interface MarketStructure {
  trend: 'bullish' | 'bearish' | 'ranging';
  swings: SwingPoint[];
  lastHigh: SwingPoint | null;
  lastLow: SwingPoint | null;
  breakDetected: boolean;
  breakDirection: Direction | null;
}

export interface OrderBlock {
  id: string;
  type: Direction;
  high: number;
  low: number;
  timestamp: number;
  index: number;
  strength: number;
  mitigated: boolean;
  failed: boolean;
  retested: boolean;
  retestCount: number;
}

export interface BreakerBlock {
  id: string;
  originalOB: OrderBlock;
  direction: Direction;
  high: number;
  low: number;
  breakTime: number;
  chochConfirmed: boolean;
  mitigated: boolean;
}

export interface FairValueGap {
  id: string;
  type: Direction;
  top: number;
  bottom: number;
  size: number;
  timestamp: number;
  filled: boolean;
}

export interface RetestEvent {
  zoneId: string;
  zoneType: 'ob' | 'breaker' | 'fvg';
  pair: string;
  price: number;
  distance: number;
  inside: boolean;
  rejection: boolean;
  phase: Phase;
}

export interface ICTSignal {
  id: string;
  pair: string;
  timestamp: string;
  status: 'SIGNAL' | 'ALERT';
  direction: 'BUY' | 'SELL';
  entry: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  type: 'ob_retest' | 'breaker' | 'fvg' | 'choch';
  confidence: 'very_high' | 'high' | 'medium';
  explanation: string;
  structure: MarketStructure;
  zone?: OrderBlock | BreakerBlock | FairValueGap;
}

export interface ICTAlert {
  id: string;
  pair: string;
  type: 'ob_detected' | 'breaker_formed' | 'retest_approaching' | 'choch' | 'signal';
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  read: boolean;
}

export interface ICTMonitorState {
  pair: string;
  isRunning: boolean;
  lastUpdate: string;
  orderBlocks: OrderBlock[];
  breakers: BreakerBlock[];
  fvgs: FairValueGap[];
  structure: MarketStructure;
  retests: RetestEvent[];
  stats: {
    totalOBs: number;
    totalBreakers: number;
    totalSignals: number;
  };
}
