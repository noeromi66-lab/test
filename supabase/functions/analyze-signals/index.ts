import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const POLYGON_API_KEY = Deno.env.get("POLYGON_API_KEY") || "";
const CLAUDE_API_KEY = Deno.env.get("CLAUDE_API_KEY") || "";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!POLYGON_API_KEY) {
      console.error("POLYGON_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Polygon API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    if (!CLAUDE_API_KEY) {
      console.error("CLAUDE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Claude API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId, marketSymbol, strategyType } = await req.json();

    if (!userId || !marketSymbol || !strategyType) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters: userId, marketSymbol, strategyType" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Analyzing ${marketSymbol} with ${strategyType} strategy for user ${userId}`);

    const { data: market, error: marketError } = await supabase
      .from("markets")
      .select("*")
      .eq("symbol", marketSymbol)
      .maybeSingle();

    if (marketError) {
      console.error("Market query error:", marketError);
      return new Response(
        JSON.stringify({ error: `Database error: ${marketError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!market) {
      return new Response(
        JSON.stringify({ error: `Market not found: ${marketSymbol}` }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: confluencePairs } = await supabase
      .from("market_confluence_pairs")
      .select("*")
      .eq("market_id", market.id)
      .order("priority");

    console.log(`Fetching market data for ${market.polygon_ticker} with ${confluencePairs?.length || 0} confluence pairs`);
    
    const marketData = await fetchPolygonData(market.polygon_ticker);
    
    const confluenceData: any = {};
    if (confluencePairs && confluencePairs.length > 0) {
      for (const pair of confluencePairs) {
        try {
          confluenceData[pair.confluence_symbol] = await fetchPolygonData(pair.confluence_polygon_ticker);
        } catch (error) {
          console.error(`Error fetching confluence data for ${pair.confluence_symbol}:`, error);
        }
      }
    }

    console.log(`Fetching news for ${marketSymbol}...`);
    const news = await fetchPolygonNews(marketSymbol);

    console.log(`Analyzing with Claude AI...`);
    const signal = await analyzeWithClaude(
      strategyType,
      marketData,
      confluenceData,
      news,
      marketSymbol
    );

    const { data: strategy, error: strategyError } = await supabase
      .from("strategies")
      .select("id")
      .eq("strategy_type", strategyType)
      .maybeSingle();

    if (strategyError) {
      console.error("Strategy query error:", strategyError);
    }

    if (strategy) {
      const { error: insertError } = await supabase.from("signals").insert({
        user_id: userId,
        strategy_id: strategy.id,
        market_id: market.id,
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
        alert_worthy: signal.alert_worthy,
        status: "ACTIVE",
        raw_response: signal,
      });

      if (insertError) {
        console.error("Signal insert error:", insertError);
      }
    }

    console.log(`Analysis complete: ${signal.signal} signal with ${signal.confidence}% confidence`);

    return new Response(
      JSON.stringify({ success: true, signal }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in analyze-signals:", error);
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
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/15/minute/${formatDate(oneDayAgo)}/${formatDate(now)}?apiKey=${POLYGON_API_KEY}`;
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Polygon API error: ${response.status} ${response.statusText}`, errorText);
    throw new Error(`Polygon API error: ${response.statusText}`);
  }

  const data = await response.json();
  
  if (!data.results || data.results.length === 0) {
    console.error("No market data available from Polygon");
    throw new Error("No market data available");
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
        candles: candles.map((c: any) => ({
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

async function fetchPolygonNews(marketSymbol: string) {
  try {
    const ticker = marketSymbol.replace('/', '');
    const url = `https://api.polygon.io/v2/reference/news?ticker=${ticker}&limit=5&apiKey=${POLYGON_API_KEY}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error(`Polygon News API error: ${response.status}`);
      return [];
    }

    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      return [];
    }

    return data.results.map((item: any) => ({
      title: item.title,
      published: item.published_utc,
      url: item.article_url,
      publisher: item.publisher?.name || 'Unknown',
    }));
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}

async function analyzeWithClaude(
  strategyType: string,
  marketData: any,
  confluenceData: any,
  news: any[],
  marketSymbol: string
) {
  const prompt = buildPrompt(strategyType, marketData, confluenceData, news, marketSymbol);

  console.log(`Calling Claude API with ${strategyType} strategy`);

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
    const errorText = await response.text();
    console.error(`Claude API error: ${response.status} ${response.statusText}`, errorText);
    throw new Error(`Claude API error: ${response.statusText}`);
  }

  const result = await response.json();
  const content = result.content[0].text;
  
  console.log("Claude response received, parsing JSON...");
  
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error("Could not parse Claude response:", content);
    throw new Error("Could not parse Claude response as JSON");
  }

  return JSON.parse(jsonMatch[0]);
}

function buildPrompt(
  strategyType: string,
  marketData: any,
  confluenceData: any,
  news: any[],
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
  "confluence_score": "X/Y pairs confirming"
}`;

  let strategyPrompt = "";
  
  if (strategyType === "EQUILIBRIUM") {
    strategyPrompt = "Strategy: Identify equilibrium (0.5 Fibonacci). Premium zone = SELL bias. Discount zone = BUY bias. Check if confluence pairs also show same zone bias. Target equilibrium for TP. Minimum RR 1:2.";
  } else if (strategyType === "ASIAN_SESSION") {
    strategyPrompt = "Strategy: Identify Asian Session High/Low. If ASL swept, target ASH (BUY). If ASH swept, target ASL (SELL). Verify confluence pairs show similar sweep patterns. Minimum RR 1:3.";
  } else if (strategyType === "PROP_FIRM") {
    strategyPrompt = "Strategy: 6-point checklist. 1) Liquidity swept 2) Break of structure 3) FVG/OB formed 4) In killzone 5) RR >= 1:2 6) Confluence confirmation. Need 5/6 minimum. Confluence pairs must align with signal.";
  }

  const newsSection = news && news.length > 0
    ? `\n\nRECENT NEWS (consider impact on sentiment):\n${news.map(n => `- ${n.title} (${n.publisher})`).join('\n')}`
    : '';

  const confluenceSection = Object.keys(confluenceData).length > 0
    ? `\n\nCONFLUENCE PAIRS DATA:\n${JSON.stringify(confluenceData, null, 2)}`
    : '';

  return `${basePrompt}\n\n${strategyPrompt}\n\nMain Market: ${marketSymbol}\nMain Data: ${JSON.stringify(marketData)}${confluenceSection}${newsSection}\n\nAnalyze and provide JSON response. INCREASE confidence if confluence pairs confirm the signal direction.`;
}
