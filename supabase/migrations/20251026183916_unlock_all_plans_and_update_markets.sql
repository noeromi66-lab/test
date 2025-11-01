/*
  # Unlock all plans and update to forex-only markets
  
  ## Changes
  1. Update all existing users to PREMIUM tier
  2. Set default new users to PREMIUM tier
  3. Remove indices markets (NAS100, US30)
  4. Update markets to only include forex pairs
  5. Add confluence pairs mapping table
  6. Seed 5 main forex pairs with their confluence relationships
  
  ## New Markets (Forex Only)
  - EUR/USD (with confluence: EUR/JPY, EUR/GBP, USD/JPY, GBP/USD, USD/CHF)
  - GBP/USD (with confluence: EUR/GBP, GBP/JPY, EUR/USD, USD/JPY, USD/CHF)
  - USD/JPY (with confluence: EUR/JPY, GBP/JPY, AUD/JPY, NZD/JPY, USD/CHF)
  - AUD/USD (with confluence: AUD/JPY, NZD/USD, USD/JPY, EUR/USD, AUD/NZD)
  - USD/CHF (with confluence: EUR/CHF, USD/JPY, GBP/CHF, EUR/USD, CHF/JPY)
*/

-- Update all existing users to PREMIUM tier
UPDATE profiles 
SET subscription_tier = 'PREMIUM'
WHERE subscription_tier IN ('BASIC', 'INTERMEDIATE');

-- Change default subscription tier to PREMIUM for new users
ALTER TABLE profiles 
ALTER COLUMN subscription_tier SET DEFAULT 'PREMIUM';

-- Update strategies to all require BASIC (since everyone is PREMIUM now)
UPDATE strategies 
SET min_plan_required = 'BASIC';

-- Delete indices and commodities markets
DELETE FROM user_markets WHERE market_id IN (
  SELECT id FROM markets WHERE market_type IN ('INDICES', 'COMMODITIES')
);

DELETE FROM signals WHERE market_id IN (
  SELECT id FROM markets WHERE market_type IN ('INDICES', 'COMMODITIES')
);

DELETE FROM markets WHERE market_type IN ('INDICES', 'COMMODITIES');

-- Create confluence pairs table
CREATE TABLE IF NOT EXISTS market_confluence_pairs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  market_id uuid NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
  confluence_symbol text NOT NULL,
  confluence_polygon_ticker text NOT NULL,
  priority integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  UNIQUE(market_id, confluence_symbol)
);

ALTER TABLE market_confluence_pairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read confluence pairs"
  ON market_confluence_pairs FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_market_confluence_market_id ON market_confluence_pairs(market_id);

-- Update existing markets or insert new ones
INSERT INTO markets (symbol, name, market_type, polygon_ticker, typical_spread, pip_value) VALUES
  ('EUR/USD', 'Euro/US Dollar', 'FOREX', 'C:EURUSD', 0.00010, 0.0001),
  ('GBP/USD', 'British Pound/US Dollar', 'FOREX', 'C:GBPUSD', 0.00015, 0.0001),
  ('USD/JPY', 'US Dollar/Japanese Yen', 'FOREX', 'C:USDJPY', 0.010, 0.01),
  ('AUD/USD', 'Australian Dollar/US Dollar', 'FOREX', 'C:AUDUSD', 0.00012, 0.0001),
  ('USD/CHF', 'US Dollar/Swiss Franc', 'FOREX', 'C:USDCHF', 0.00012, 0.0001),
  ('EUR/JPY', 'Euro/Japanese Yen', 'FOREX', 'C:EURJPY', 0.015, 0.01),
  ('EUR/GBP', 'Euro/British Pound', 'FOREX', 'C:EURGBP', 0.00012, 0.0001),
  ('GBP/JPY', 'British Pound/Japanese Yen', 'FOREX', 'C:GBPJPY', 0.020, 0.01),
  ('AUD/JPY', 'Australian Dollar/Japanese Yen', 'FOREX', 'C:AUDJPY', 0.015, 0.01),
  ('NZD/USD', 'New Zealand Dollar/US Dollar', 'FOREX', 'C:NZDUSD', 0.00015, 0.0001),
  ('NZD/JPY', 'New Zealand Dollar/Japanese Yen', 'FOREX', 'C:NZDJPY', 0.015, 0.01),
  ('EUR/CHF', 'Euro/Swiss Franc', 'FOREX', 'C:EURCHF', 0.00015, 0.0001),
  ('GBP/CHF', 'British Pound/Swiss Franc', 'FOREX', 'C:GBPCHF', 0.00020, 0.0001),
  ('CHF/JPY', 'Swiss Franc/Japanese Yen', 'FOREX', 'C:CHFJPY', 0.015, 0.01),
  ('AUD/NZD', 'Australian Dollar/New Zealand Dollar', 'FOREX', 'C:AUDNZD', 0.00015, 0.0001)
ON CONFLICT (symbol) DO UPDATE SET
  market_type = EXCLUDED.market_type,
  polygon_ticker = EXCLUDED.polygon_ticker,
  typical_spread = EXCLUDED.typical_spread,
  pip_value = EXCLUDED.pip_value,
  is_active = true;

-- Insert confluence pairs for EUR/USD
INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/JPY', 'C:EURJPY', 1
FROM markets m WHERE m.symbol = 'EUR/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/GBP', 'C:EURGBP', 2
FROM markets m WHERE m.symbol = 'EUR/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/JPY', 'C:USDJPY', 3
FROM markets m WHERE m.symbol = 'EUR/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'GBP/USD', 'C:GBPUSD', 4
FROM markets m WHERE m.symbol = 'EUR/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/CHF', 'C:USDCHF', 5
FROM markets m WHERE m.symbol = 'EUR/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

-- Insert confluence pairs for GBP/USD
INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/GBP', 'C:EURGBP', 1
FROM markets m WHERE m.symbol = 'GBP/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'GBP/JPY', 'C:GBPJPY', 2
FROM markets m WHERE m.symbol = 'GBP/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/USD', 'C:EURUSD', 3
FROM markets m WHERE m.symbol = 'GBP/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/JPY', 'C:USDJPY', 4
FROM markets m WHERE m.symbol = 'GBP/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/CHF', 'C:USDCHF', 5
FROM markets m WHERE m.symbol = 'GBP/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

-- Insert confluence pairs for USD/JPY
INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/JPY', 'C:EURJPY', 1
FROM markets m WHERE m.symbol = 'USD/JPY'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'GBP/JPY', 'C:GBPJPY', 2
FROM markets m WHERE m.symbol = 'USD/JPY'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'AUD/JPY', 'C:AUDJPY', 3
FROM markets m WHERE m.symbol = 'USD/JPY'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'NZD/JPY', 'C:NZDJPY', 4
FROM markets m WHERE m.symbol = 'USD/JPY'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/CHF', 'C:USDCHF', 5
FROM markets m WHERE m.symbol = 'USD/JPY'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

-- Insert confluence pairs for AUD/USD
INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'AUD/JPY', 'C:AUDJPY', 1
FROM markets m WHERE m.symbol = 'AUD/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'NZD/USD', 'C:NZDUSD', 2
FROM markets m WHERE m.symbol = 'AUD/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/JPY', 'C:USDJPY', 3
FROM markets m WHERE m.symbol = 'AUD/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/USD', 'C:EURUSD', 4
FROM markets m WHERE m.symbol = 'AUD/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'AUD/NZD', 'C:AUDNZD', 5
FROM markets m WHERE m.symbol = 'AUD/USD'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

-- Insert confluence pairs for USD/CHF
INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/CHF', 'C:EURCHF', 1
FROM markets m WHERE m.symbol = 'USD/CHF'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'USD/JPY', 'C:USDJPY', 2
FROM markets m WHERE m.symbol = 'USD/CHF'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'GBP/CHF', 'C:GBPCHF', 3
FROM markets m WHERE m.symbol = 'USD/CHF'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'EUR/USD', 'C:EURUSD', 4
FROM markets m WHERE m.symbol = 'USD/CHF'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

INSERT INTO market_confluence_pairs (market_id, confluence_symbol, confluence_polygon_ticker, priority)
SELECT m.id, 'CHF/JPY', 'C:CHFJPY', 5
FROM markets m WHERE m.symbol = 'USD/CHF'
ON CONFLICT (market_id, confluence_symbol) DO NOTHING;

-- Update TypeScript types comment for reference
COMMENT ON TABLE market_confluence_pairs IS 'Stores confluence pairs for each main forex pair to improve signal confidence through correlation analysis';
