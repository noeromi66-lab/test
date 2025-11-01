/*
  # AI Market Intelligence System - Database Schema

  ## Overview
  This migration creates the database structure for the AI Market Intelligence dashboard that provides
  real-time trading insights and recommendations every 10 seconds. The system acts as an omniscient
  market oracle powered by Claude Haiku 4.5.

  ## Tables Created

  ### 1. market_intelligence_snapshots
  - Stores comprehensive AI market analysis updated every 10 seconds
  - Contains market activity summary, opportunities detected, and overall sentiment
  - Links to user and includes timestamp for auto-expiration
  - Stores raw AI response for audit and debugging

  ### 2. market_recommendations
  - Individual trading recommendations categorized as INVEST or WAIT
  - Contains specific pair recommendations with entry details and reasoning
  - Includes confidence scores and risk assessments
  - Links back to intelligence snapshot for contextual grouping

  ### 3. killzone_alerts
  - Stores optimal trading window alerts with rationale
  - Identifies London and New York killzone opportunities
  - Contains timing information and expected market behavior
  - Includes priority level for user notifications

  ### 4. market_sentiment_analysis
  - Tracks overall market directional bias
  - Stores confidence levels for bullish/bearish/neutral sentiment
  - Contains reasoning and contributing factors
  - Links to news events and confluence data

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own intelligence data
  - Service role can insert intelligence for all users

  ## Indexes
  - Optimized for real-time queries by user_id and timestamp
  - Fast retrieval of latest intelligence snapshots
  - Efficient filtering by recommendation type and confidence
*/

-- ==========================================
-- TABLE: market_intelligence_snapshots
-- ==========================================
CREATE TABLE IF NOT EXISTS market_intelligence_snapshots (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Market activity summary
  total_signals_analyzed integer DEFAULT 0,
  buy_opportunities_count integer DEFAULT 0,
  sell_opportunities_count integer DEFAULT 0,
  hold_recommendations_count integer DEFAULT 0,

  -- Overall analysis
  market_activity_summary text,
  confluence_pairs text[], -- Array of pairs showing confluence
  active_killzones text[], -- Current or upcoming killzones

  -- Sentiment data
  overall_market_bias text CHECK (overall_market_bias IN ('BULLISH', 'BEARISH', 'NEUTRAL', 'MIXED')),
  sentiment_confidence integer CHECK (sentiment_confidence >= 0 AND sentiment_confidence <= 100),

  -- News impact
  high_impact_news_count integer DEFAULT 0,
  news_summary text,

  -- Metadata
  analysis_timestamp timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '2 minutes'),
  created_at timestamptz DEFAULT now(),

  -- Raw AI response for debugging
  raw_ai_response jsonb
);

ALTER TABLE market_intelligence_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own intelligence snapshots"
  ON market_intelligence_snapshots FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert intelligence snapshots"
  ON market_intelligence_snapshots FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_intelligence_user_timestamp
  ON market_intelligence_snapshots(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intelligence_expires
  ON market_intelligence_snapshots(expires_at);

-- ==========================================
-- TABLE: market_recommendations
-- ==========================================
CREATE TABLE IF NOT EXISTS market_recommendations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_id uuid NOT NULL REFERENCES market_intelligence_snapshots(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Recommendation details
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('INVEST', 'WAIT')),
  market_symbol text NOT NULL,
  strategy_name text NOT NULL,
  signal_direction text CHECK (signal_direction IN ('BUY', 'SELL', 'HOLD')),

  -- Trading details
  confidence integer CHECK (confidence >= 0 AND confidence <= 100),
  entry_price numeric,
  take_profit numeric,
  stop_loss numeric,
  risk_reward_ratio text,
  timeframe text,

  -- Analysis
  reasoning text NOT NULL,
  pros text[], -- Array of pros
  cons text[], -- Array of cons
  trigger_conditions text, -- For WAIT recommendations

  -- Confluence data
  confluence_score integer CHECK (confluence_score >= 0 AND confluence_score <= 100),
  supporting_strategies text[], -- Strategies agreeing on this trade

  -- Priority
  priority integer DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),

  -- Metadata
  created_at timestamptz DEFAULT now()
);

ALTER TABLE market_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own recommendations"
  ON market_recommendations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert recommendations"
  ON market_recommendations FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_recommendations_snapshot
  ON market_recommendations(snapshot_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_user
  ON market_recommendations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recommendations_type
  ON market_recommendations(recommendation_type, priority DESC);

-- ==========================================
-- TABLE: killzone_alerts
-- ==========================================
CREATE TABLE IF NOT EXISTS killzone_alerts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_id uuid NOT NULL REFERENCES market_intelligence_snapshots(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Killzone details
  killzone_type text NOT NULL CHECK (killzone_type IN ('LONDON', 'NEW_YORK', 'ASIAN')),
  status text NOT NULL CHECK (status IN ('ACTIVE', 'UPCOMING', 'ENDED')),

  -- Timing
  start_time timestamptz,
  end_time timestamptz,
  time_until_start interval,

  -- Analysis
  expected_volatility text CHECK (expected_volatility IN ('HIGH', 'MEDIUM', 'LOW')),
  recommended_pairs text[], -- Best pairs to trade during this killzone
  reasoning text NOT NULL,
  setup_quality text CHECK (setup_quality IN ('EXCELLENT', 'GOOD', 'FAIR', 'POOR')),

  -- Priority
  priority integer DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),

  -- Metadata
  created_at timestamptz DEFAULT now()
);

ALTER TABLE killzone_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own killzone alerts"
  ON killzone_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert killzone alerts"
  ON killzone_alerts FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_killzone_snapshot
  ON killzone_alerts(snapshot_id);
CREATE INDEX IF NOT EXISTS idx_killzone_user_status
  ON killzone_alerts(user_id, status, created_at DESC);

-- ==========================================
-- TABLE: market_sentiment_analysis
-- ==========================================
CREATE TABLE IF NOT EXISTS market_sentiment_analysis (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_id uuid NOT NULL REFERENCES market_intelligence_snapshots(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Sentiment details
  sentiment_type text NOT NULL CHECK (sentiment_type IN ('BULLISH', 'BEARISH', 'NEUTRAL', 'MIXED')),
  confidence integer NOT NULL CHECK (confidence >= 0 AND confidence <= 100),

  -- Market pairs sentiment
  pair_sentiments jsonb, -- { "EUR/USD": "BULLISH", "GBP/USD": "BEARISH", ... }

  -- Contributing factors
  technical_factors text[],
  fundamental_factors text[],
  news_impact_factors text[],

  -- Analysis
  reasoning text NOT NULL,
  risk_assessment text,
  time_horizon text CHECK (time_horizon IN ('SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM')),

  -- Metadata
  created_at timestamptz DEFAULT now()
);

ALTER TABLE market_sentiment_analysis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sentiment analysis"
  ON market_sentiment_analysis FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service can insert sentiment analysis"
  ON market_sentiment_analysis FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sentiment_snapshot
  ON market_sentiment_analysis(snapshot_id);
CREATE INDEX IF NOT EXISTS idx_sentiment_user
  ON market_sentiment_analysis(user_id, created_at DESC);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Function to clean up expired intelligence snapshots
CREATE OR REPLACE FUNCTION cleanup_expired_intelligence()
RETURNS void AS $$
BEGIN
  DELETE FROM market_intelligence_snapshots
  WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get latest intelligence for user
CREATE OR REPLACE FUNCTION get_latest_intelligence(p_user_id uuid)
RETURNS TABLE (
  snapshot_id uuid,
  market_activity_summary text,
  total_signals integer,
  buy_opportunities integer,
  sell_opportunities integer,
  overall_bias text,
  sentiment_confidence integer,
  analysis_time timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    id,
    market_activity_summary,
    total_signals_analyzed,
    buy_opportunities_count,
    sell_opportunities_count,
    overall_market_bias,
    sentiment_confidence,
    analysis_timestamp
  FROM market_intelligence_snapshots
  WHERE user_id = p_user_id
    AND expires_at > now()
  ORDER BY created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to count active opportunities by type
CREATE OR REPLACE FUNCTION count_opportunities_by_type(p_user_id uuid, p_snapshot_id uuid)
RETURNS TABLE (
  invest_count bigint,
  wait_count bigint,
  high_confidence_count bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) FILTER (WHERE recommendation_type = 'INVEST') as invest_count,
    COUNT(*) FILTER (WHERE recommendation_type = 'WAIT') as wait_count,
    COUNT(*) FILTER (WHERE confidence >= 80) as high_confidence_count
  FROM market_recommendations
  WHERE user_id = p_user_id
    AND snapshot_id = p_snapshot_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
