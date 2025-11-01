export interface TradingSignal {
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entry_price: number | null;
  take_profit: number | null;
  stop_loss: number | null;
  risk_reward_ratio: string | null;
  timeframe: string | null;
  reasoning: string;
  criteria_met: string[];
  checklist_score?: string;
  confluence_score?: string;
  alert_worthy: boolean;
  risk_management_note?: string;
  criteria_missing?: string[];
}

export interface MarketData {
  timeframes: {
    [key: string]: {
      high: number;
      low: number;
      close: number;
      open: number;
      volume: number;
      timestamp: string;
      candles?: Array<{
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
        timestamp: string;
      }>;
    };
  };
  current_price: number;
  spread: number;
}

export interface StrategyPrompt {
  basePrompt: string;
  strategyPrompt: string;
  marketData: MarketData;
  currentTime: string;
  userTimezone: string;
  marketSymbol: string;
}

export type SubscriptionTier = 'BASIC' | 'INTERMEDIATE' | 'PREMIUM';
export type StrategyType = 'EQUILIBRIUM' | 'ASIAN_SESSION' | 'PROP_FIRM';
export type SignalType = 'BUY' | 'SELL' | 'HOLD';
export type SignalStatus = 'ACTIVE' | 'EXPIRED' | 'CLOSED';

export interface Strategy {
  id: string;
  name: string;
  description: string | null;
  strategy_type: StrategyType;
  min_plan_required: SubscriptionTier;
  is_active: boolean;
}

export interface Market {
  id: string;
  symbol: string;
  name: string;
  market_type: 'FOREX' | 'INDICES' | 'COMMODITIES' | 'CRYPTO';
  polygon_ticker: string;
  typical_spread: number;
  pip_value: number;
  is_active: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  phone_number: string | null;
  phone_verified: boolean;
  timezone: string;
  subscription_tier: SubscriptionTier;
  current_profit_percent: number;
  daily_drawdown_used: number;
  max_daily_drawdown: number;
  total_drawdown_used: number;
  max_total_drawdown: number;
  trades_today: number;
  total_trades: number;
  winning_trades: number;
}
