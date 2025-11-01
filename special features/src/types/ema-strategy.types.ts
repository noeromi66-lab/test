export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface EMAValues {
  ema50: number;
  ema100: number;
  ema200: number;
}

export interface EMAData {
  pair: string;
  timestamp: string;
  currentPrice: number;
  emas: EMAValues;
  previousEmas: EMAValues;
}

export interface TrendAnalysis {
  direction: 'bullish' | 'bearish' | 'neutral';
  priceVsEma200: 'above' | 'below' | 'at';
  ema200Role: 'support' | 'resistance' | 'neutral';
  ema200Broken: boolean;
  breakDirection?: 'upward' | 'downward';
  strength: 'weak' | 'medium' | 'strong';
}

export interface EMACrossover {
  detected: boolean;
  type: 'golden_cross' | 'death_cross' | 'triple_cross' | null;
  crossingEMAs: ('50/100' | '100/200' | '50/200')[];
  momentum: 'bullish' | 'bearish' | null;
  candlePosition: {
    vsEma50: 'above' | 'below' | 'at';
    vsEma100: 'above' | 'below' | 'at';
    vsEma200: 'above' | 'below' | 'at';
  };
  uncertaintyPoint: boolean;
}

export interface EMASignal {
  pair: string;
  timestamp: string;
  status: 'SIGNAL' | 'ALERT' | 'HOLD';
  direction?: 'BUY' | 'SELL';
  entryPrice?: number;
  stopLoss?: number;
  takeProfit1?: number;
  takeProfit2?: number;
  signalType?: 'momentum' | 'trend_continuation' | 'ema200_bounce';
  confidence?: 'high' | 'medium' | 'low';
  trend: TrendAnalysis;
  crossover: EMACrossover;
  explanation: string;
  alertMessage?: string;
  createdAt: string;
}

export interface RecentAlert {
  id: string;
  pair: string;
  type: 'crossover' | 'ema200_break' | 'momentum' | 'signal';
  message: string;
  timestamp: string;
  read: boolean;
  signalId?: string;
}

export interface MonitoringState {
  isRunning: boolean;
  lastScanTime: string;
  scanInterval: number;
  pairs: string[];
  alertsCount: number;
  signalsCount: number;
}

export interface DbEmaSignal {
  id: string;
  user_id: string;
  pair: string;
  status: 'SIGNAL' | 'ALERT' | 'HOLD';
  direction: 'BUY' | 'SELL' | null;
  entry_price: number | null;
  stop_loss: number | null;
  take_profit_1: number | null;
  take_profit_2: number | null;
  signal_type: string | null;
  confidence: string | null;
  trend_data: any;
  crossover_data: any;
  explanation: string;
  created_at: string;
}

export interface DbEmaAlert {
  id: string;
  user_id: string;
  pair: string;
  type: string;
  message: string;
  read: boolean;
  signal_id: string | null;
  created_at: string;
}

export interface DbMonitoringState {
  user_id: string;
  is_running: boolean;
  last_scan_time: string;
  scan_interval: number;
  pairs: string[];
  alerts_count: number;
  signals_count: number;
  updated_at: string;
}
