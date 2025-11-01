# AI-Powered Prop Trading Signals Platform

A sophisticated React + TypeScript application that leverages Claude AI to analyze financial markets using three distinct prop firm trading strategies, delivering real-time trading signals via SMS and web dashboard.

## Features

### Three Professional Trading Strategies

1. **Equilibrium Analysis (Fibonacci 0.5)**
   - Identifies premium/discount zones using Fibonacci retracement
   - Targets equilibrium level for take profit
   - Multi-timeframe confirmation (H4, D1 primary analysis)
   - Minimum 1:2 risk/reward ratio

2. **Asian Session Range Trading**
   - 80% win rate liquidity sweep strategy
   - Identifies Asian Session High (ASH) and Low (ASL)
   - Trades reversals after liquidity grabs
   - Minimum 1:3 risk/reward ratio

3. **Prop Firm Ultra-Structured**
   - 6-point mandatory checklist system
   - Killzone-based entries (London/New York sessions)
   - Maximum discipline for prop firm challenges
   - Strict risk management (0.25%-1% per trade)

### Core Capabilities

- **Real-Time Market Analysis**: Automated analysis every 15 minutes using Polygon.io market data
- **AI-Powered Signals**: Claude AI analyzes price action and generates BUY/SELL/HOLD signals
- **SMS Alerts**: Instant notifications for high-probability setups via Twilio
- **Performance Tracking**: Win rate, profit/loss, and trade statistics
- **Multi-Timeframe Analysis**: 15M, H1, H4, D1, W1 timeframe support
- **Subscription Tiers**: BASIC, INTERMEDIATE, PREMIUM with feature differentiation
- **Secure Authentication**: Supabase Auth with email/password
- **Real-Time Updates**: Live dashboard with WebSocket-style updates

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase (Database, Auth, Edge Functions)
- **AI**: Claude 3.5 Haiku via Anthropic API
- **Market Data**: Polygon.io API
- **SMS**: Twilio API
- **Deployment**: Supabase hosting with Edge Functions

## Architecture

### Database Schema

```
profiles           - User profiles with subscription tier and account stats
strategies         - Three trading strategies with metadata
markets            - Tradeable instruments (EUR/USD, NAS100, etc.)
user_strategies    - User's active strategy selections
user_markets       - User's watched markets
signals            - Generated trading signals with TP/SL/reasoning
user_preferences   - Notification settings and risk preferences
daily_reports      - End-of-day analysis and performance summaries
signal_outcomes    - User-reported trade results for performance tracking
```

### Edge Functions

**analyze-signals**: Automated signal generation
- Fetches market data from Polygon.io
- Formats strategy-specific prompts for Claude AI
- Parses AI responses into structured signals
- Stores signals in database
- Triggers SMS alerts for high-confidence setups

### Prompt Engineering System

The application uses sophisticated prompt templates based on professional prop trading methodologies:

- **Base System Prompt**: Sets conservative, objective analysis standards
- **Strategy-Specific Prompts**: Detailed entry/exit rules for each strategy
- **Multi-Timeframe Data**: Provides comprehensive market context
- **JSON Output Format**: Structured responses for reliable parsing

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

For Edge Function deployment, configure these secrets in Supabase:

```
POLYGON_API_KEY=your_polygon_api_key
CLAUDE_API_KEY=your_claude_api_key
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
```

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Usage

### For Users

1. **Sign Up**: Create an account with email/password
2. **Select Tier**: Choose BASIC, INTERMEDIATE, or PREMIUM subscription
3. **Configure Strategies**: Activate desired trading strategies
4. **Add Markets**: Select instruments to monitor (EUR/USD, NAS100, etc.)
5. **Set Preferences**: Configure SMS alerts, risk tolerance, killzone preferences
6. **Monitor Dashboard**: View real-time signals with entry, TP, SL levels
7. **Track Performance**: Log trade outcomes and monitor win rate

### For Developers

#### Trigger Manual Analysis

```typescript
import { triggerSignalAnalysis } from './utils/signalAnalyzer';

await triggerSignalAnalysis(userId, 'EUR/USD', 'EQUILIBRIUM');
```

#### Fetch Active Signals

```typescript
import { fetchActiveSignals } from './utils/signalAnalyzer';

const signals = await fetchActiveSignals(userId);
```

#### Record Trade Outcome

```typescript
import { recordSignalOutcome } from './utils/signalAnalyzer';

await recordSignalOutcome(signalId, userId, {
  was_taken: true,
  outcome: 'WIN',
  pnl_percent: 2.5,
  exit_price: 1.0920,
  notes: 'Took profit at equilibrium as planned',
});
```

## API Endpoints

### Supabase Edge Functions

**POST /functions/v1/analyze-signals**

Request body:
```json
{
  "userId": "uuid",
  "marketSymbol": "EUR/USD",
  "strategyType": "EQUILIBRIUM"
}
```

Response:
```json
{
  "success": true,
  "signal": {
    "signal": "BUY",
    "confidence": 85,
    "entry_price": 1.0850,
    "take_profit": 1.0920,
    "stop_loss": 1.0810,
    "risk_reward_ratio": "1:2.75",
    "reasoning": "...",
    "criteria_met": ["..."]
  }
}
```

## Subscription Tiers

| Feature | BASIC | INTERMEDIATE | PREMIUM |
|---------|-------|--------------|---------|
| Equilibrium Strategy | ✅ | ✅ | ✅ |
| Asian Session Strategy | ❌ | ✅ | ✅ |
| Prop Firm Strategy | ❌ | ❌ | ✅ |
| Analysis Frequency | 1hr | 15min | 15min |
| SMS Alerts | ❌ | 5/day | Unlimited |
| Markets Monitored | 2 | 5 | Unlimited |
| Daily Reports | ❌ | ✅ | ✅ |

## Cost Estimates

### Per User Per Month (PREMIUM tier)

- Polygon.io API: ~$0 (free tier sufficient for testing)
- Claude API: ~$22/month (96 calls/day × $0.0075/call)
- Twilio SMS: ~$15/month (5 SMS/day × $0.10/SMS)
- **Total: ~$37/month per premium user**

Pricing strategies should factor in these costs plus infrastructure and profit margin.

## Security

- Row Level Security (RLS) enabled on all database tables
- Users can only access their own data
- Service role used for backend operations
- Environment variables for API keys
- JWT-based authentication
- SMS verification for phone numbers

## Performance Optimizations

- Caching of identical market conditions (5-minute window)
- Batch API calls when possible
- Database indexes on frequently queried columns
- Lazy loading of historical data
- Debounced real-time updates

## Testing Strategy

1. **Unit Tests**: Test prompt generation, signal parsing, risk calculations
2. **Integration Tests**: Test database operations, auth flows
3. **E2E Tests**: Test complete user journeys
4. **Strategy Validation**: Backtest signals against historical data
5. **Load Testing**: Simulate multiple concurrent users

## Future Enhancements

- [ ] Mobile app (React Native)
- [ ] TradingView integration for charting
- [ ] Automated position sizing calculator
- [ ] Trade journaling with screenshots
- [ ] Strategy backtesting interface
- [ ] Social trading features (copy trading)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Customizable alerts and notifications

## License

Proprietary - All rights reserved

## Support

For technical support or feature requests, contact your development team.

---

**Disclaimer**: This platform provides educational trading signals based on AI analysis. Trading involves substantial risk of loss. Users should conduct their own due diligence and consider their risk tolerance before trading. Past performance does not guarantee future results.
