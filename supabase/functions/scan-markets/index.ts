import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const POLYGON_API_KEY = Deno.env.get("POLYGON_API_KEY") || "";
const CLAUDE_API_KEY = Deno.env.get("CLAUDE_API_KEY") || "";

const MAJOR_PAIRS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CHF'];
const STRATEGIES = ['EQUILIBRIUM', 'ASIAN_SESSION', 'PROP_FIRM'];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!POLYGON_API_KEY || !CLAUDE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "API keys not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Missing userId parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Scanning markets for user ${userId}`);

    // STEP 1: Expire all old ACTIVE signals for this user
    console.log('Expiring old ACTIVE signals...');
    const { error: expireError } = await supabase
      .from('signals')
      .update({
        status: 'EXPIRED',
        expires_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('status', 'ACTIVE');

    if (expireError) {
      console.error('Error expiring old signals:', expireError);
    } else {
      console.log('✓ Old signals expired successfully');
    }

    const allSignals = [];

    // STEP 2: Fetch all market data first (parallel)
    console.log('Fetching market data for all pairs...');
    const marketDataPromises = MAJOR_PAIRS.map(async (marketSymbol) => {
      const { data: market } = await supabase
        .from("markets")
        .select("*")
        .eq("symbol", marketSymbol)
        .maybeSingle();

      if (!market) return null;

      const { data: confluencePairs } = await supabase
        .from("market_confluence_pairs")
        .select("*")
        .eq("market_id", market.id)
        .order("priority");

      const marketData = await fetchPolygonData(market.polygon_ticker);

      const confluenceData: any = {};
      if (confluencePairs && confluencePairs.length > 0) {
        const confluencePromises = confluencePairs.map(async (pair) => {
          try {
            const data = await fetchPolygonData(pair.confluence_polygon_ticker);
            return { symbol: pair.confluence_symbol, data };
          } catch (error) {
            console.error(`Error fetching ${pair.confluence_symbol}:`, error);
            return null;
          }
        });

        const confluenceResults = await Promise.all(confluencePromises);
        confluenceResults.forEach((result) => {
          if (result) {
            confluenceData[result.symbol] = result.data;
          }
        });
      }

      return {
        marketSymbol,
        market,
        marketData,
        confluenceData
      };
    });

    const allMarketData = (await Promise.all(marketDataPromises)).filter(Boolean);
    console.log(`✓ Fetched data for ${allMarketData.length} markets`);

    // STEP 3: Run all AI analyses in parallel
    console.log('Running AI analysis for all market-strategy combinations...');
    const analysisPromises = [];

    for (const marketInfo of allMarketData) {
      if (!marketInfo) continue;

      for (const strategyType of STRATEGIES) {
        analysisPromises.push(
          (async () => {
            try {
              const { data: strategy } = await supabase
                .from("strategies")
                .select("id")
                .eq("strategy_type", strategyType)
                .maybeSingle();

              if (!strategy) return null;

              console.log(`Analyzing ${marketInfo.marketSymbol} with ${strategyType}...`);

              const signal = await analyzeWithClaude(
                strategyType,
                marketInfo.marketData,
                marketInfo.confluenceData,
                marketInfo.marketSymbol
              );

              if (signal.signal !== 'HOLD' && signal.confidence && signal.confidence >= 60) {
                const expiresAt = new Date();
                expiresAt.setMinutes(expiresAt.getMinutes() + 30); // Expire in 30 minutes

                const { data: insertedSignal, error: insertError } = await supabase
                  .from("signals")
                  .insert({
                    user_id: userId,
                    strategy_id: strategy.id,
                    market_id: marketInfo.market.id,
                    signal: signal.signal,
                    confidence: signal.confidence,
                    entry_price: signal.entry_price,
                    take_profit: signal.take_profit,
                    stop_loss: signal.stop_loss,
                    risk_reward_ratio: signal.risk_reward_ratio,
                    timeframe: signal.timeframe,
                    reasoning: signal.reasoning,
                    criteria_met: signal.criteria_met || [],
                    checklist_score: signal.checklist_score || null,
                    confluence_score: signal.confluence_score || null,
                    alert_worthy: signal.alert_worthy || false,
                    status: "ACTIVE",
                    expires_at: expiresAt.toISOString(),
                    raw_response: signal,
                  })
                  .select()
                  .single();

                if (!insertError && insertedSignal) {
                  console.log(`✓ ${marketInfo.marketSymbol} ${strategyType}: ${signal.signal} (${signal.confidence}%)`);
                  return insertedSignal;
                } else {
                  console.error(`Error inserting signal:`, insertError);
                }
              } else {
                console.log(`✗ ${marketInfo.marketSymbol} ${strategyType}: ${signal.signal} - Low confidence or HOLD`);
              }
              return null;
            } catch (error) {
              console.error(`Error analyzing ${marketInfo.marketSymbol} with ${strategyType}:`, error);
              return null;
            }
          })()
        );
      }
    }

    const analysisResults = await Promise.all(analysisPromises);
    const successfulSignals = analysisResults.filter(Boolean);
    allSignals.push(...successfulSignals);

    console.log(`\nScan complete: ${allSignals.length} signals generated`);

    return new Response(
      JSON.stringify({
        success: true,
        signals: allSignals,
        count: allSignals.length
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in scan-markets:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Unknown error",
        details: error.toString()
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function fetchPolygonData(ticker: string) {
  const now = new Date();
  const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/15/minute/${formatDate(twoDaysAgo)}/${formatDate(now)}?adjusted=true&sort=desc&limit=120&apiKey=${POLYGON_API_KEY}`;

  console.log(`Fetching: ${url}`);

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Polygon API error for ${ticker}: ${response.status} ${response.statusText}`, errorText);
    throw new Error(`Polygon API error for ${ticker}: ${response.statusText}`);
  }

  const data = await response.json();

  console.log(`Polygon response for ${ticker}:`, {
    status: data.status,
    resultsCount: data.results?.length || 0,
    queryCount: data.queryCount,
    resultsCount_full: data.resultsCount
  });

  if (!data.results || data.results.length === 0) {
    const dayOfWeek = now.getUTCDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      throw new Error(`No market data available - Forex market is closed on weekends. Please try again Monday-Friday.`);
    }
    throw new Error(`No market data available for ${ticker}. The market may be closed or the pair may not have recent data.`);
  }

  const candles = data.results.slice(-100);
  const latest = candles[candles.length - 1];

  const highs = candles.map((c: any) => c.h);
  const lows = candles.map((c: any) => c.l);
  const swingHigh = Math.max(...highs);
  const swingLow = Math.min(...lows);

  return {
    timeframes: {
      "15M": {
        high: latest.h,
        low: latest.l,
        close: latest.c,
        open: latest.o,
        volume: latest.v,
        timestamp: new Date(latest.t).toISOString(),
        candles: candles.slice(-20).map((c: any) => ({
          open: c.o,
          high: c.h,
          low: c.l,
          close: c.c,
          volume: c.v,
          timestamp: new Date(c.t).toISOString(),
        })),
      },
    },
    current_price: latest.c,
    spread: 0.0001,
    swing_high: swingHigh,
    swing_low: swingLow,
  };
}

async function analyzeWithClaude(
  strategyType: string,
  marketData: any,
  confluenceData: any,
  marketSymbol: string
) {
  const prompt = buildPrompt(strategyType, marketData, confluenceData, marketSymbol);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": CLAUDE_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.statusText}`);
  }

  const result = await response.json();
  const content = result.content[0].text;

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not parse Claude response as JSON");
  }

  return JSON.parse(jsonMatch[0]);
}

function buildPrompt(
  strategyType: string,
  marketData: any,
  confluenceData: any,
  marketSymbol: string
) {
  const basePrompt = `You are an expert prop firm trader analyzing ${marketSymbol}.

**CRITICAL**: Analyze CONFLUENCE pairs to increase confidence. When multiple confluence pairs show the same signal direction, confidence should be HIGHER.

Output format (JSON only):
{
  "signal": "BUY" | "SELL" | "HOLD",
  "confidence": 0-100,
  "entry_price": number,
  "take_profit": number,
  "stop_loss": number,
  "risk_reward_ratio": "1:X",
  "timeframe": "15M|H1|H4",
  "reasoning": "Brief explanation including confluence analysis",
  "criteria_met": ["criterion1", "criterion2"],
  "alert_worthy": boolean,
  "confluence_score": "X/Y pairs confirming",
  "checklist_score": "X/Y" (for PROP_FIRM only)
}`;

  let strategyPrompt = "";

  if (strategyType === "EQUILIBRIUM") {
    strategyPrompt = `**STRATEGY: EQUILIBRIUM (Fibonacci 0.5)**

Rules:
- Calculate equilibrium = (swing_high + swing_low) / 2
- Premium zone (price > equilibrium) = SELL bias
- Discount zone (price < equilibrium) = BUY bias
- TP at equilibrium, SL beyond recent swing
- Minimum RR 1:2
- Check confluence pairs for same zone bias

Criteria to meet:
- Clear premium/discount position
- Confluence pairs confirming (at least 3/5)
- Clean price action structure
- Proper RR ratio`;
  } else if (strategyType === "ASIAN_SESSION") {
    strategyPrompt = `**STRATEGY: ASIAN SESSION LIQUIDITY SWEEP**

Rules:
- Identify Asian Session High (ASH) and Low (ASL)
- If ASL swept + returned inside = BUY signal to ASH
- If ASH swept + returned inside = SELL signal to ASL
- Minimum RR 1:3
- Check confluence pairs for similar patterns

Criteria to meet:
- Clear liquidity sweep detected
- Price returned inside range
- Confluence pairs showing similar structure
- Strong momentum confirmation`;
  } else if (strategyType === "PROP_FIRM") {
    strategyPrompt = `**STRATEGY: PROP FIRM 6-POINT CHECKLIST**

Mandatory criteria:
1. Liquidity zone swept (equal highs/lows taken)
2. Break of Structure (BoS/ChoCH) on H4/H1
3. FVG or Order Block formed
4. Inside killzone (London 06:00-09:30 or NY 13:00-16:00 UTC)
5. Risk/Reward >= 1:2
6. Confluence pairs confirming direction

Scoring: 6/6 = A+ setup, 5/6 = acceptable, <5/6 = HOLD
Include \"checklist_score\" field like \"5/6\" or \"6/6\"`;
  }

  const confluenceSection = Object.keys(confluenceData).length > 0
    ? `\n\nCONFLUENCE PAIRS DATA:\n${JSON.stringify(confluenceData, null, 2)}\n\nAnalyze these pairs and count how many confirm your signal direction.`
    : '';

  return `${basePrompt}\n\n${strategyPrompt}\n\nMain Market: ${marketSymbol}\nMain Data: ${JSON.stringify(marketData)}${confluenceSection}\n\nProvide JSON response. INCREASE confidence if multiple confluence pairs align with your signal.`;
}