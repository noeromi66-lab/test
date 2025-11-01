# Scan Market Feature Guide

## Overview

The "Scan Market" button replaces the previous "Configure Strategies" button and provides on-demand market analysis across multiple forex pairs and strategies.

## What It Does

When you click **Scan Market**, the system:

1. **Fetches Real-Time Data** from Polygon.io for:
   - 5 major pairs: EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CHF
   - 5 confluence pairs for each major pair (25 additional pairs)
   - 15-minute candle data for the past 24 hours

2. **Analyzes with Claude AI Haiku 3.5** using:
   - All 3 professional trading strategies:
     - **Equilibrium** (Fibonacci 0.5 retracement)
     - **Asian Session** (Liquidity sweep strategy)
     - **Prop Firm** (6-point checklist system)
   - Confluence analysis to increase signal confidence
   - Real-time price action patterns

3. **Generates Ranked Signals**:
   - Only signals with 60%+ confidence are saved
   - HOLD signals are filtered out
   - Results sorted by confidence score (highest first)
   - Limited to top 20 signals for optimal UX

## Signal Card Features

Each signal card displays:

### Header Section
- **Strategy Name** (Equilibrium, Asian Session, or Prop Firm)
- **Market Symbol** (e.g., EUR/USD)
- **Signal Type** (BUY or SELL)
- **Grade Badge** (A+, A, B, C) based on confidence
- **Confidence Percentage** with visual indicator

### Signal Strength Bar
- Color-coded progress bar showing confidence level:
  - Green (90%+): A+ signal
  - Green (80-89%): A signal
  - Blue (70-79%): B signal
  - Yellow (60-69%): C signal

### Trading Details
- **Entry Price**: Recommended entry point
- **Take Profit**: Target price for profit
- **Stop Loss**: Risk management exit point
- **Timeframe**: Recommended trading timeframe
- **Risk/Reward Ratio**: Expected risk vs. reward

### Strategy Information
- **Checklist Score**: For Prop Firm strategy (e.g., "5/6" or "6/6")
- **Confluence Score**: Number of confluence pairs confirming the signal (e.g., "4/5 pairs confirming")
- **Criteria Met**: List of specific criteria satisfied by this signal
- **AI Reasoning**: Brief explanation from Claude AI about why this signal was generated

## How Confidence Scoring Works

The confidence score (0-100%) is calculated by Claude AI based on:

1. **Technical Setup Quality**: How well the price action meets strategy criteria
2. **Confluence Confirmation**: Number of related pairs showing the same direction
3. **Risk/Reward Ratio**: Quality of the TP/SL setup
4. **Multi-Timeframe Alignment**: Consistency across different timeframes
5. **Market Structure**: Clean breaks, liquidity sweeps, and structural patterns

### Grade Conversion
- **A+ (90-100%)**: Exceptional setup with strong confluence
- **A (80-89%)**: High-quality setup, most criteria met
- **B (70-79%)**: Good setup, acceptable entry
- **C (60-69%)**: Marginal setup, trade with caution
- **Below 60%**: Filtered out, not displayed

## Usage Tips

### Best Practices
1. **Scan During Active Sessions**: London (06:00-09:30 UTC) or New York (13:00-16:00 UTC)
2. **Look for A+ and A Grades**: These have the highest probability of success
3. **Check Confluence Score**: Higher confluence (4/5 or 5/5) means stronger confirmation
4. **Review Criteria Met**: Ensure the signal meets your personal trading rules
5. **Read AI Reasoning**: Understand WHY the signal was generated

### When to Scan
- At the start of London or New York sessions
- After major economic news releases (wait 15-30 minutes)
- When you want a fresh market overview
- Before making trading decisions

### What to Avoid
- Don't scan during low-volatility periods (Asian session quiet times)
- Don't overtrade - quality over quantity
- Don't ignore risk management (SL is mandatory)
- Don't chase signals - wait for your confirmation

## Technical Details

### API Calls Per Scan
- **Polygon.io**: 30 API calls (5 main pairs + 25 confluence pairs)
- **Claude AI**: 15 API calls (5 pairs × 3 strategies)
- **Total Time**: Approximately 20-30 seconds for complete scan

### Cost Estimate Per Scan
- Polygon.io: Free tier (sufficient for testing)
- Claude AI Haiku 3.5: ~$0.12 per scan (15 analyses × ~$0.008)
- **Monthly Cost** (30 scans): ~$3.60

### Data Freshness
- Market data: Real-time (15-minute candles)
- Signals expire: After market conditions change significantly
- Recommended refresh: Every 15-30 minutes during active trading

## Troubleshooting

### "Failed to scan markets" Error
- **Cause**: API keys not configured or rate limit exceeded
- **Solution**: Check Supabase Edge Function logs, ensure POLYGON_API_KEY and CLAUDE_API_KEY are set

### No Signals Generated
- **Cause**: No setups met the 60% confidence threshold
- **Solution**: This is normal - wait for better market conditions and try again in 15-30 minutes

### Scan Takes Too Long
- **Cause**: Network latency or API slow response
- **Solution**: Normal range is 20-40 seconds. If longer than 60 seconds, check your internet connection

### Signals Not Sorted Correctly
- **Cause**: Database query issue
- **Solution**: Refresh the page - signals are ordered by confidence DESC in the query

## Architecture

### Frontend Components
- **Dashboard.tsx**: Main UI with Scan Market button
- **SignalCard.tsx**: Individual signal display with grades and confidence bars
- **marketScanner.ts**: Service layer for API communication

### Backend (Edge Function)
- **scan-markets/index.ts**:
  - Iterates through 5 major pairs
  - Fetches confluence pairs from database
  - Calls Polygon.io for market data
  - Analyzes with Claude AI (3 strategies per pair)
  - Saves signals with confidence ≥ 60%
  - Returns ranked results

### Database Schema
- **signals**: Stores all generated signals with metadata
- **markets**: Contains forex pair definitions
- **market_confluence_pairs**: Maps main pairs to confluence pairs
- **strategies**: Defines the 3 trading strategies

## Future Enhancements

Potential improvements for the scanner:

- [ ] Add progress indicator showing which pair is being analyzed
- [ ] Allow users to select specific pairs to scan (not all 5)
- [ ] Add strategy filter (scan with only 1 or 2 strategies)
- [ ] Implement caching to speed up repeated scans
- [ ] Add historical performance tracking for scanned signals
- [ ] Show estimated scan time before starting
- [ ] Add "Quick Scan" option (1 strategy only, faster results)
- [ ] Send notifications when high-confidence signals are found

## Support

For issues or questions about the Scan Market feature:
1. Check Edge Function logs in Supabase dashboard
2. Verify API keys are configured correctly
3. Review the console for detailed error messages
4. Ensure you're scanning during market hours (forex 24/5)

---

**Last Updated**: 2025-10-26
**Feature Version**: 1.0
**Status**: Production Ready
