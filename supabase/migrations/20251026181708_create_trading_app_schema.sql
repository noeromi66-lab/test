/*
  # AI Trading App - Complete Database Schema

  ## Overview
  This migration creates the complete database structure for an AI-powered prop trading signals platform
  with three distinct strategies: Equilibrium/Fibonacci Analysis, Asian Session Range Trading, and 
  Prop Firm Ultra-Structured Trading.

  ## Tables Created

  ### 1. profiles
  - Extends auth.users with trading-specific profile data
  - Stores subscription tier (BASIC/INTERMEDIATE/PREMIUM)
  - Tracks phone number for SMS alerts
  - Stores timezone for killzone calculations
  - Maintains account statistics (profit%, drawdown, trade counts)

  ### 2. strategies
  - Defines the three trading strategies available in the app
  - Stores strategy metadata (name, description, type, plan requirement)
  - Tracks which strategies are active per user

  ### 3. markets
  - Stores tradeable instruments (EUR/USD, NAS100, XAU/USD, etc.)
  - Maintains market metadata (symbol, name, type, spread, pip_value)
  - Tracks which markets user wants to monitor

  ### 4. user_strategies
  - Junction table linking users to their active strategies
  - Allows users to enable/disable specific strategies
  - Stores strategy-specific configuration

  ### 5. user_markets
  - Junction table linking users to their watched markets
  - Tracks which markets user wants signals for

  ### 6. signals
  - Stores all generated trading signals from AI analysis
  - Contains entry, TP, SL, reasoning, confidence scores
  - Tracks alert status and outcomes
  - Links to strategy and market

  ### 7. user_preferences
  - Stores user notification settings
  - SMS alerts ON/OFF, email preferences
  - Risk tolerance and killzone preferences
  - Custom thresholds for alerts

  ### 8. daily_reports
  - Stores end-of-day comprehensive analysis
  - Multi-strategy performance summaries
  - Tomorrow's watchlist and key levels
  - Educational insights and discipline scores

  ### 9. signal_outcomes
  - Tracks user-reported outcomes for signals
  - Records if signal was taken, PnL achieved
  - Enables performance tracking and win rate calculation

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies restrict users to their own data only
  - Service role access for backend operations

  ## Indexes
  - Optimized for common queries (user_id, timestamp, market, signal type)
  - Composite indexes for complex filtering scenarios
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- TABLE: profiles
-- ==========================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  phone_number text,
  phone_verified boolean DEFAULT false,
  timezone text DEFAULT 'UTC',
  subscription_tier text DEFAULT 'BASIC' CHECK (subscription_tier IN ('BASIC', 'INTERMEDIATE', 'PREMIUM')),
  
  -- Account statistics
  current_profit_percent numeric DEFAULT 0,
  daily_drawdown_used numeric DEFAULT 0,
  max_daily_drawdown numeric DEFAULT 5.0,
  total_drawdown_used numeric DEFAULT 0,
  max_total_drawdown numeric DEFAULT 10.0,
  trades_today integer DEFAULT 0,
  total_trades integer DEFAULT 0,
  winning_trades integer DEFAULT 0,
  
  -- Metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ==========================================
-- TABLE: strategies
-- ==========================================
CREATE TABLE IF NOT EXISTS strategies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  description text,
  strategy_type text NOT NULL CHECK (strategy_type IN ('EQUILIBRIUM', 'ASIAN_SESSION', 'PROP_FIRM')),
  min_plan_required text DEFAULT 'BASIC' CHECK (min_plan_required IN ('BASIC', 'INTERMEDIATE', 'PREMIUM')),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read strategies"
  ON strategies FOR SELECT
  TO authenticated
  USING (true);

-- Insert default strategies
INSERT INTO strategies (name, description, strategy_type, min_plan_required) VALUES
  ('Equilibrium Analysis', 'Fibonacci 0.5 retracement with premium/discount zone identification', 'EQUILIBRIUM', 'BASIC'),
  ('Asian Session Range', '80% liquidity sweep rule targeting session high/low reversals', 'ASIAN_SESSION', 'INTERMEDIATE'),
  ('Prop Firm Structured', 'Ultra-disciplined 6-point checklist for maximum win rate', 'PROP_FIRM', 'PREMIUM')
ON CONFLICT (name) DO NOTHING;

-- ==========================================
-- TABLE: markets
-- ==========================================
CREATE TABLE IF NOT EXISTS markets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  symbol text NOT NULL UNIQUE,
  name text NOT NULL,
  market_type text NOT NULL CHECK (market_type IN ('FOREX', 'INDICES', 'COMMODITIES', 'CRYPTO')),
  polygon_ticker text NOT NULL,
  typical_spread numeric DEFAULT 0,
  pip_value numeric DEFAULT 0.0001,
  is_active boolean DEFAULT true,
  trading_hours jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE markets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read markets"
  ON markets FOR SELECT
  TO authenticated
  USING (true);

-- Insert default markets
INSERT INTO markets (symbol, name, market_type, polygon_ticker, typical_spread, pip_value) VALUES
  ('EUR/USD', 'Euro/US Dollar', 'FOREX', 'C:EURUSD', 0.00010, 0.0001),
  ('GBP/USD', 'British Pound/US Dollar', 'FOREX', 'C:GBPUSD', 0.00015, 0.0001),
  ('XAU/USD', 'Gold/US Dollar', 'COMMODITIES', 'C:XAUUSD', 0.30, 0.01),
  ('NAS100', 'Nasdaq 100 Index', 'INDICES', 'I:NDX', 2.0, 1.0),
  ('US30', 'Dow Jones Industrial Average', 'INDICES', 'I:DJI', 3.0, 1.0)
ON CONFLICT (symbol) DO NOTHING;

-- ==========================================
-- TABLE: user_strategies
-- ==========================================
CREATE TABLE IF NOT EXISTS user_strategies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  is_active boolean DEFAULT true,
  config jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, strategy_id)
);

ALTER TABLE user_strategies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own strategy subscriptions"
  ON user_strategies FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- TABLE: user_markets
-- ==========================================
CREATE TABLE IF NOT EXISTS user_markets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  market_id uuid NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, market_id)
);

ALTER TABLE user_markets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own market subscriptions"
  ON user_markets FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- TABLE: signals
-- ==========================================
CREATE TABLE IF NOT EXISTS signals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  market_id uuid NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
  
  -- Signal data
  signal text NOT NULL CHECK (signal IN ('BUY', 'SELL', 'HOLD')),
  confidence integer CHECK (confidence >= 0 AND confidence <= 100),
  entry_price numeric,
  take_profit numeric,
  stop_loss numeric,
  risk_reward_ratio text,
  timeframe text,
  reasoning text,
  criteria_met jsonb DEFAULT '[]',
  checklist_score text,
  
  -- Alert tracking
  alert_worthy boolean DEFAULT false,
  alert_sent boolean DEFAULT false,
  alert_sent_at timestamptz,
  
  -- Status
  status text DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CLOSED')),
  
  -- Metadata
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  
  -- Raw AI response
  raw_response jsonb
);

ALTER TABLE signals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own signals"
  ON signals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert signals"
  ON signals FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own signals"
  ON signals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Indexes for signals table
CREATE INDEX IF NOT EXISTS idx_signals_user_id ON signals(user_id);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON signals(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_signals_strategy_market ON signals(strategy_id, market_id);
CREATE INDEX IF NOT EXISTS idx_signals_status ON signals(status);
CREATE INDEX IF NOT EXISTS idx_signals_alert_worthy ON signals(alert_worthy, alert_sent);

-- ==========================================
-- TABLE: user_preferences
-- ==========================================
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Notifications
  sms_alerts_enabled boolean DEFAULT false,
  email_alerts_enabled boolean DEFAULT true,
  push_notifications_enabled boolean DEFAULT false,
  max_sms_per_day integer DEFAULT 5,
  
  -- Trading preferences
  risk_per_trade numeric DEFAULT 1.0 CHECK (risk_per_trade >= 0.25 AND risk_per_trade <= 5.0),
  min_confidence_for_alert integer DEFAULT 70 CHECK (min_confidence_for_alert >= 0 AND min_confidence_for_alert <= 100),
  min_risk_reward_ratio numeric DEFAULT 2.0,
  
  -- Killzone preferences
  london_killzone_enabled boolean DEFAULT true,
  newyork_killzone_enabled boolean DEFAULT true,
  
  -- Advanced settings
  auto_expire_signals_hours integer DEFAULT 24,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own preferences"
  ON user_preferences FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- TABLE: daily_reports
-- ==========================================
CREATE TABLE IF NOT EXISTS daily_reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  report_date date NOT NULL,
  
  -- Report content (markdown formatted)
  performance_summary text,
  strategy_analysis text,
  tomorrows_watchlist text,
  trader_notes text,
  discipline_score integer CHECK (discipline_score >= 0 AND discipline_score <= 10),
  
  -- Statistics
  signals_sent integer DEFAULT 0,
  win_rate numeric,
  best_strategy text,
  
  -- Metadata
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(user_id, report_date)
);

ALTER TABLE daily_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own daily reports"
  ON daily_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert daily reports"
  ON daily_reports FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_daily_reports_user_date ON daily_reports(user_id, report_date DESC);

-- ==========================================
-- TABLE: signal_outcomes
-- ==========================================
CREATE TABLE IF NOT EXISTS signal_outcomes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Outcome data
  was_taken boolean NOT NULL,
  outcome text CHECK (outcome IN ('WIN', 'LOSS', 'BREAKEVEN', 'PENDING')),
  pnl_amount numeric,
  pnl_percent numeric,
  exit_price numeric,
  exit_time timestamptz,
  notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(signal_id)
);

ALTER TABLE signal_outcomes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage outcomes for own signals"
  ON signal_outcomes FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_signal_outcomes_updated_at
  BEFORE UPDATE ON signal_outcomes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  INSERT INTO user_preferences (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Function to calculate win rate
CREATE OR REPLACE FUNCTION calculate_win_rate(p_user_id uuid)
RETURNS numeric AS $$
DECLARE
  total_closed integer;
  total_wins integer;
BEGIN
  SELECT COUNT(*) INTO total_closed
  FROM signal_outcomes
  WHERE user_id = p_user_id
    AND outcome IN ('WIN', 'LOSS');
  
  IF total_closed = 0 THEN
    RETURN 0;
  END IF;
  
  SELECT COUNT(*) INTO total_wins
  FROM signal_outcomes
  WHERE user_id = p_user_id
    AND outcome = 'WIN';
  
  RETURN ROUND((total_wins::numeric / total_closed::numeric) * 100, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
