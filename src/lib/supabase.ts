import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          phone_number: string | null;
          phone_verified: boolean;
          timezone: string;
          subscription_tier: 'BASIC' | 'INTERMEDIATE' | 'PREMIUM';
          current_profit_percent: number;
          daily_drawdown_used: number;
          max_daily_drawdown: number;
          total_drawdown_used: number;
          max_total_drawdown: number;
          trades_today: number;
          total_trades: number;
          winning_trades: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      strategies: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          strategy_type: 'EQUILIBRIUM' | 'ASIAN_SESSION' | 'PROP_FIRM';
          min_plan_required: 'BASIC' | 'INTERMEDIATE' | 'PREMIUM';
          is_active: boolean;
          created_at: string;
        };
      };
      markets: {
        Row: {
          id: string;
          symbol: string;
          name: string;
          market_type: 'FOREX' | 'INDICES' | 'COMMODITIES' | 'CRYPTO';
          polygon_ticker: string;
          typical_spread: number;
          pip_value: number;
          is_active: boolean;
          trading_hours: any;
          created_at: string;
        };
      };
      signals: {
        Row: {
          id: string;
          user_id: string;
          strategy_id: string;
          market_id: string;
          signal: 'BUY' | 'SELL' | 'HOLD';
          confidence: number | null;
          entry_price: number | null;
          take_profit: number | null;
          stop_loss: number | null;
          risk_reward_ratio: string | null;
          timeframe: string | null;
          reasoning: string | null;
          criteria_met: string[];
          checklist_score: string | null;
          alert_worthy: boolean;
          alert_sent: boolean;
          alert_sent_at: string | null;
          status: 'ACTIVE' | 'EXPIRED' | 'CLOSED';
          created_at: string;
          expires_at: string | null;
          raw_response: any;
        };
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          sms_alerts_enabled: boolean;
          email_alerts_enabled: boolean;
          push_notifications_enabled: boolean;
          max_sms_per_day: number;
          risk_per_trade: number;
          min_confidence_for_alert: number;
          min_risk_reward_ratio: number;
          london_killzone_enabled: boolean;
          newyork_killzone_enabled: boolean;
          auto_expire_signals_hours: number;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
};
