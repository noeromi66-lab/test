/*
  # Add confluence_score field to signals table
  
  ## Changes
  - Add confluence_score column to signals table to store the confluence analysis result
  - This field shows how many confluence pairs confirmed the signal direction
*/

ALTER TABLE signals 
ADD COLUMN IF NOT EXISTS confluence_score text;

COMMENT ON COLUMN signals.confluence_score IS 'Shows how many confluence pairs confirmed the signal (e.g., "3/5 pairs confirming")';
