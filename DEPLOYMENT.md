# Deployment Guide - AI Trading Signals Platform

## Prerequisites

1. **Supabase Project**: Already configured with database schema
2. **API Keys**: Polygon.io, Claude (Anthropic), Twilio
3. **Environment Variables**: Set in `.env` file

## Step 1: Configure Environment Variables

Ensure your `.env` file contains:

```env
VITE_SUPABASE_URL=https://downfhwixmkkvtjidmag.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Step 2: Configure Supabase Edge Function Secrets

In your Supabase project dashboard, go to **Settings > Edge Functions** and add these secrets:

```
POLYGON_API_KEY=_OSxpOFyFmoejpLLo1qnJ7r4e4Ajie9F
CLAUDE_API_KEY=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
TWILIO_ACCOUNT_SID=AC9813d64e553c79ba1dbf5338a4662a8f
TWILIO_AUTH_TOKEN=35b838cb1fac3a50ae1f9a29cf7579ad
```

## Step 3: Verify Database Migration

Your database schema should already be deployed. Verify by checking these tables exist:

- `profiles`
- `strategies`
- `markets`
- `user_strategies`
- `user_markets`
- `signals`
- `user_preferences`
- `daily_reports`
- `signal_outcomes`

Default data should be seeded:
- 3 strategies (Equilibrium, Asian Session, Prop Firm)
- 5 markets (EUR/USD, GBP/USD, XAU/USD, NAS100, US30)

## Step 4: Deploy Edge Function

The `analyze-signals` Edge Function has been deployed. Verify by running:

```bash
curl https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"userId":"test-user-id","marketSymbol":"EUR/USD","strategyType":"EQUILIBRIUM"}'
```

Expected response:
```json
{
  "success": true,
  "signal": {
    "signal": "BUY|SELL|HOLD",
    "confidence": 0-100,
    "entry_price": number,
    ...
  }
}
```

## Step 5: Build and Deploy Frontend

```bash
# Install dependencies
npm install

# Build for production
npm run build

# The dist/ folder is ready for deployment
```

Deploy the `dist/` folder to:
- **Vercel**: `vercel --prod`
- **Netlify**: `netlify deploy --prod`
- **Supabase Hosting**: Follow their static site hosting guide

## Step 6: Set Up Cron Jobs (Optional)

For automated signal generation every 15 minutes, set up a cron job service like:

### Option A: GitHub Actions

Create `.github/workflows/signal-cron.yml`:

```yaml
name: Generate Trading Signals
on:
  schedule:
    - cron: '*/15 * * * *'  # Every 15 minutes

jobs:
  generate-signals:
    runs-on: ubuntu-latest
    steps:
      - name: Call Edge Function
        run: |
          curl -X POST https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_ANON_KEY }}" \
            -H "Content-Type: application/json" \
            -d '{"userId":"${{ secrets.USER_ID }}","marketSymbol":"EUR/USD","strategyType":"EQUILIBRIUM"}'
```

### Option B: Supabase Scheduled Functions

Create a database cron job using `pg_cron`:

```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule signal analysis every 15 minutes
SELECT cron.schedule(
  'analyze-signals-cron',
  '*/15 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals',
    headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY", "Content-Type": "application/json"}',
    body := '{"userId": "USER_ID", "marketSymbol": "EUR/USD", "strategyType": "EQUILIBRIUM"}'
  );
  $$
);
```

### Option C: External Cron Service (EasyCron, cron-job.org)

Set up a scheduled HTTP POST request to:
- URL: `https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals`
- Method: `POST`
- Headers: `Authorization: Bearer YOUR_ANON_KEY`
- Body: `{"userId":"USER_ID","marketSymbol":"EUR/USD","strategyType":"EQUILIBRIUM"}`
- Frequency: Every 15 minutes

## Step 7: Testing

### Test Authentication
1. Go to your deployed URL
2. Click "Sign Up"
3. Create a test account
4. Verify you can log in

### Test Signal Generation
1. Log in to the dashboard
2. Go to Settings
3. Enable at least one strategy
4. Select at least one market
5. Save settings
6. Manually trigger analysis by calling the Edge Function
7. Refresh dashboard to see new signal

### Test SMS Alerts (Optional)
1. Add your phone number in Settings
2. Enable SMS alerts
3. Set confidence threshold to 50%
4. Trigger a high-confidence signal
5. Verify SMS is received

## Step 8: Monitoring

### Database Queries
Monitor signal generation:
```sql
SELECT * FROM signals
WHERE created_at > NOW() - INTERVAL '1 hour'
ORDER BY created_at DESC;
```

Check user activity:
```sql
SELECT u.email, COUNT(s.id) as signal_count
FROM profiles u
LEFT JOIN signals s ON u.id = s.user_id
GROUP BY u.email;
```

### Edge Function Logs
Check Supabase Dashboard > Edge Functions > Logs for:
- Successful analyses
- API errors (Polygon, Claude)
- Parsing errors

### Cost Tracking
Monitor API usage:
- **Polygon.io**: Check usage dashboard
- **Claude API**: Monitor Anthropic console
- **Twilio**: Check SMS send logs

## Production Checklist

- [ ] Environment variables configured
- [ ] Database schema deployed
- [ ] Edge Function deployed and tested
- [ ] Frontend built and deployed
- [ ] Cron job scheduled (if using)
- [ ] SMS alerts tested
- [ ] Authentication flow verified
- [ ] Signal generation tested
- [ ] Error logging configured
- [ ] Cost monitoring set up
- [ ] Backup strategy implemented
- [ ] Rate limiting reviewed
- [ ] Security audit completed

## Troubleshooting

### No signals appearing
- Check Edge Function logs for errors
- Verify cron job is running
- Ensure user has strategies and markets enabled
- Check Polygon API key validity

### SMS not sending
- Verify Twilio credentials
- Check phone number format (+1234567890)
- Ensure SMS alerts enabled in preferences
- Verify signal confidence exceeds threshold

### Claude API errors
- Check API key validity
- Monitor rate limits (haiku: 10K RPM)
- Verify prompt length < 200K tokens
- Check JSON parsing in Edge Function

### Database connection issues
- Verify Supabase URL and keys
- Check RLS policies
- Ensure user is authenticated
- Review database logs

## Support & Maintenance

### Weekly Tasks
- Review signal accuracy
- Monitor API costs
- Check error logs
- Backup database

### Monthly Tasks
- Analyze strategy performance
- Update prompt templates if needed
- Review and optimize queries
- Security audit

### Quarterly Tasks
- User feedback analysis
- Feature planning
- Cost optimization review
- Scale infrastructure if needed

---

**Last Updated**: 2025-10-26
**Status**: Production Ready
