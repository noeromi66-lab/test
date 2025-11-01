# API Keys Configuration Guide

## Overview

Your AI Trading Signals Platform requires three API integrations:
1. **Polygon.io** - Real-time and historical market data
2. **Claude AI (Anthropic)** - AI-powered signal analysis
3. **Twilio** - SMS alerts for high-confidence signals

## Current Configuration Status

✅ **Polygon.io API Key**: Configured
```
Key: _OSxpOFyFmoejpLLo1qnJ7r4e4Ajie9F
```

✅ **Claude API Key**: Configured
```
Key: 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
```

✅ **Twilio Credentials**: Configured
```
Account SID: AC9813d64e553c79ba1dbf5338a4662a8f
Auth Token: 35b838cb1fac3a50ae1f9a29cf7579ad
```

## Where Keys Are Used

### Supabase Edge Function Environment Variables

The Edge Function `analyze-signals` reads these environment variables:

```typescript
const POLYGON_API_KEY = Deno.env.get("POLYGON_API_KEY");
const CLAUDE_API_KEY = Deno.env.get("CLAUDE_API_KEY");
const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
```

### How to Configure in Supabase

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to your project: **downfhwixmkkvtjidmag**
3. Go to **Project Settings** → **Edge Functions** → **Secrets**
4. Add the following secrets:

| Secret Name | Value |
|-------------|-------|
| `POLYGON_API_KEY` | `_OSxpOFyFmoejpLLo1qnJ7r4e4Ajie9F` |
| `CLAUDE_API_KEY` | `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` |
| `TWILIO_ACCOUNT_SID` | `AC9813d64e553c79ba1dbf5338a4662a8f` |
| `TWILIO_AUTH_TOKEN` | `35b838cb1fac3a50ae1f9a29cf7579ad` |

## Testing API Keys

### Test Polygon.io API

```bash
curl "https://api.polygon.io/v2/aggs/ticker/C:EURUSD/range/15/minute/2025-10-25/2025-10-26?apiKey=_OSxpOFyFmoejpLLo1qnJ7r4e4Ajie9F"
```

Expected: JSON response with market data candles

### Test Claude API

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: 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" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-3-5-haiku-20241022",
    "max_tokens": 100,
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

Expected: JSON response with Claude's message

### Test Twilio SMS (Optional - will send real SMS)

```bash
curl -X POST "https://api.twilio.com/2010-04-01/Accounts/AC9813d64e553c79ba1dbf5338a4662a8f/Messages.json" \
  --data-urlencode "To=+1234567890" \
  --data-urlencode "From=+YourTwilioNumber" \
  --data-urlencode "Body=Test from Trading App" \
  -u AC9813d64e553c79ba1dbf5338a4662a8f:35b838cb1fac3a50ae1f9a29cf7579ad
```

Expected: JSON response with SMS SID

## Testing the Edge Function

Once secrets are configured in Supabase, test the complete flow:

```bash
curl -X POST https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-id",
    "marketSymbol": "EUR/USD",
    "strategyType": "EQUILIBRIUM"
  }'
```

Expected response:
```json
{
  "success": true,
  "signal": {
    "signal": "BUY|SELL|HOLD",
    "confidence": 85,
    "entry_price": 1.0850,
    "take_profit": 1.0920,
    "stop_loss": 1.0810,
    "risk_reward_ratio": "1:2.5",
    "timeframe": "15M",
    "reasoning": "...",
    "criteria_met": ["..."],
    "alert_worthy": true
  }
}
```

## Error Messages and Solutions

### "Polygon API key not configured"
- **Cause**: `POLYGON_API_KEY` secret not set in Supabase
- **Solution**: Add the secret in Supabase Dashboard → Edge Functions → Secrets

### "Claude API key not configured"
- **Cause**: `CLAUDE_API_KEY` secret not set in Supabase
- **Solution**: Add the secret in Supabase Dashboard → Edge Functions → Secrets

### "Polygon API error: 401 Unauthorized"
- **Cause**: Invalid Polygon API key
- **Solution**: Verify the API key is correct at https://polygon.io/dashboard

### "Claude API error: 401 Unauthorized"
- **Cause**: Invalid Claude API key
- **Solution**: Verify the API key is correct at https://console.anthropic.com/

### "No market data available"
- **Cause**: Market is closed or no recent data
- **Solution**: Test during market hours or use a different market

## API Costs Monitoring

### Polygon.io
- **Free Tier**: 5 API calls per minute
- **Basic Plan**: $49/month for 100 calls/minute
- Monitor usage: https://polygon.io/dashboard

### Claude AI (Anthropic)
- **Model**: Claude 3.5 Haiku
- **Cost**: ~$0.008 per analysis (input + output tokens)
- **Monthly estimate**: ~$22/month for 96 analyses/day
- Monitor usage: https://console.anthropic.com/

### Twilio SMS
- **Cost**: ~$0.10 per SMS (varies by country)
- **Monthly estimate**: ~$15/month for 5 SMS/day
- Monitor usage: https://console.twilio.com/

## Security Best Practices

1. ✅ **Never commit API keys to git repositories**
2. ✅ **Use environment variables for all sensitive data**
3. ✅ **Rotate API keys periodically (every 90 days)**
4. ✅ **Monitor API usage for anomalies**
5. ✅ **Set up billing alerts to prevent overages**
6. ✅ **Use least-privilege access (read-only where possible)**

## Quick Verification Checklist

Before going live, verify:

- [ ] All four secrets configured in Supabase Edge Functions
- [ ] Polygon.io API key tested successfully
- [ ] Claude API key tested successfully
- [ ] Twilio credentials tested (optional)
- [ ] Edge Function deploys without errors
- [ ] Edge Function logs show API calls working
- [ ] User signup creates profile successfully
- [ ] Signal generation works end-to-end
- [ ] SMS alerts send correctly (if enabled)

---

**Last Updated**: 2025-10-26
**Status**: Keys configured and ready for testing
