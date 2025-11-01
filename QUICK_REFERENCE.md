# Quick Reference - AI Trading Signals Platform

## 🔑 Important URLs

- **Live App**: Your deployed frontend URL
- **Supabase Dashboard**: https://supabase.com/dashboard/project/downfhwixmkkvtjidmag
- **Supabase URL**: https://downfhwixmkkvtjidmag.supabase.co
- **Edge Function**: https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals

## 🎯 Quick Test Commands

### Test Signup (Browser Console)
```javascript
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'TestPass123!'
});
console.log(data, error);
```

### Test Signal Generation (Browser Console)
```javascript
const response = await fetch('https://downfhwixmkkvtjidmag.supabase.co/functions/v1/analyze-signals', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRvd25maHdpeG1ra3Z0amlkbWFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0OTYwNDMsImV4cCI6MjA3NzA3MjA0M30.9dBQx40D_rc0oZCFliZrY4ZJ9mKL7nRomja9n7uiJi8',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    userId: 'YOUR_USER_ID',
    marketSymbol: 'EUR/USD',
    strategyType: 'EQUILIBRIUM'
  })
});
const data = await response.json();
console.log(data);
```

### Get User ID (Browser Console)
```javascript
const { data: { user } } = await supabase.auth.getUser();
console.log('User ID:', user.id);
```

## 📊 Useful Database Queries

### Check Your Profile
```sql
SELECT * FROM profiles WHERE email = 'YOUR_EMAIL';
```

### Check Your Signals
```sql
SELECT 
  s.signal,
  s.confidence,
  s.entry_price,
  s.created_at,
  st.name as strategy,
  m.symbol as market
FROM signals s
JOIN strategies st ON s.strategy_id = st.id
JOIN markets m ON s.market_id = m.id
WHERE s.user_id = 'YOUR_USER_ID'
ORDER BY s.created_at DESC
LIMIT 5;
```

### Check Active Strategies
```sql
SELECT s.name, us.is_active
FROM user_strategies us
JOIN strategies s ON us.strategy_id = s.id
WHERE us.user_id = 'YOUR_USER_ID';
```

### Check Selected Markets
```sql
SELECT m.symbol, m.name
FROM user_markets um
JOIN markets m ON um.market_id = m.id
WHERE um.user_id = 'YOUR_USER_ID' AND um.is_active = true;
```

## 🔧 Troubleshooting Quick Fixes

### Can't Sign Up?
1. Clear browser cache and cookies
2. Check browser console for errors
3. Verify `.env` has correct Supabase URL and keys
4. Check Supabase logs for trigger errors

### No Signals Showing?
1. Go to Settings → Enable at least one strategy
2. Go to Settings → Select at least one market
3. Manually trigger signal analysis via console
4. Check Edge Function logs in Supabase Dashboard

### API Key Errors?
1. Go to Supabase Dashboard → Edge Functions → Secrets
2. Verify all 4 secrets are added:
   - POLYGON_API_KEY
   - CLAUDE_API_KEY
   - TWILIO_ACCOUNT_SID
   - TWILIO_AUTH_TOKEN

## 📱 API Key References

**Polygon.io**
- Key: `_OSxpOFyFmoejpLLo1qnJ7r4e4Ajie9F`
- Dashboard: https://polygon.io/dashboard

**Claude AI (Anthropic)**
- Key: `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`
- Console: https://console.anthropic.com/

**Twilio**
- Account SID: `AC9813d64e553c79ba1dbf5338a4662a8f`
- Auth Token: `35b838cb1fac3a50ae1f9a29cf7579ad`
- Console: https://console.twilio.com/

## 🎨 Component Quick Reference

### Main Pages
- **LoginForm**: `src/components/Auth/LoginForm.tsx`
- **SignUpForm**: `src/components/Auth/SignUpForm.tsx`
- **Dashboard**: `src/components/Dashboard/Dashboard.tsx`
- **Settings**: `src/components/Settings/SettingsPage.tsx`
- **SignalCard**: `src/components/Dashboard/SignalCard.tsx`

### Services
- **Prompts**: `src/services/prompts.ts` (AI prompt templates)
- **Signal Analyzer**: `src/utils/signalAnalyzer.ts` (API calls)
- **Supabase Client**: `src/lib/supabase.ts`

### Edge Function
- **analyze-signals**: `supabase/functions/analyze-signals/index.ts`

## 🚀 Development Commands

```bash
# Install dependencies
npm install

# Run dev server (auto-starts)
npm run dev

# Build for production
npm run build

# Type check
npm run typecheck

# Lint code
npm run lint
```

## 🎯 Testing Workflow

1. **Sign Up** → Create test account
2. **Settings** → Enable strategies + markets
3. **Console** → Trigger signal analysis
4. **Dashboard** → Verify signal card appears
5. **Repeat** → Test different markets/strategies

## 📈 Three Trading Strategies

1. **Equilibrium (BASIC tier)**
   - Fibonacci 0.5 retracement
   - Premium/Discount zones
   - Min RR: 1:2

2. **Asian Session (INTERMEDIATE tier)**
   - Liquidity sweep trading
   - 80% win rate rule
   - Min RR: 1:3

3. **Prop Firm (PREMIUM tier)**
   - 6-point checklist
   - Killzone entries only
   - Ultra-disciplined

## 💡 Pro Tips

- **Markets**: EUR/USD most liquid, easiest to test
- **Strategy**: Start with Equilibrium (simplest)
- **Timing**: Test during market hours for real data
- **Console**: Keep browser DevTools open for debugging
- **Logs**: Check Supabase Edge Function logs frequently

---

**Quick Support**: Check TESTING_GUIDE.md for detailed troubleshooting
