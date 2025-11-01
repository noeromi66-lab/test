-- Add Backtest Results Table
--
-- 1. New Tables
--    - backtest_results table for tracking signal performance
--
-- 2. Security
--    - Enable RLS on backtest_results table
--    - Add policies for authenticated users
--
-- 3. Indexes
--    - Add indexes for performance optimization

-- Create backtest_results table
CREATE TABLE IF NOT EXISTS backtest_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  actual_outcome text NOT NULL CHECK (actual_outcome IN ('WIN', 'LOSS', 'BREAKEVEN', 'PENDING')),
  actual_exit_price numeric,
  actual_pips_gained numeric,
  backtested_at timestamptz DEFAULT now(),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE backtest_results ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own backtest results"
  ON backtest_results FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own backtest results"
  ON backtest_results FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own backtest results"
  ON backtest_results FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own backtest results"
  ON backtest_results FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_backtest_results_user_id ON backtest_results(user_id);
CREATE INDEX IF NOT EXISTS idx_backtest_results_signal_id ON backtest_results(signal_id);
CREATE INDEX IF NOT EXISTS idx_backtest_results_backtested_at ON backtest_results(backtested_at);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_backtest_results_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_backtest_results_updated_at
  BEFORE UPDATE ON backtest_results
  FOR EACH ROW
  EXECUTE FUNCTION update_backtest_results_updated_at();