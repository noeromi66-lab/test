import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const CLAUDE_API_KEY = Deno.env.get("CLAUDE_API_KEY") || "";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!CLAUDE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Claude API key not configured" }),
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

    console.log(`Analyzing market intelligence for user ${userId}`);

    const { data: recentSignals } = await supabase
      .from("signals")
      .select(`
        *,
        strategies:strategy_id (name, strategy_type),
        markets:market_id (symbol, name)
      `)
      .eq("user_id", userId)
      .eq("status", "ACTIVE")
      .gte("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false });

    console.log(`Found ${recentSignals?.length || 0} recent signals`);

    const currentTime = new Date();
    const currentHourUTC = currentTime.getUTCHours();

    const intelligence = await analyzeMarketIntelligence(
      recentSignals || [],
      currentTime,
      currentHourUTC
    );

    const { data: snapshot, error: snapshotError } = await supabase
      .from("market_intelligence_snapshots")
      .insert({
        user_id: userId,
        total_signals_analyzed: intelligence.total_signals_analyzed,
        buy_opportunities_count: intelligence.buy_opportunities_count,
        sell_opportunities_count: intelligence.sell_opportunities_count,
        hold_recommendations_count: intelligence.hold_recommendations_count,
        market_activity_summary: intelligence.market_activity_summary,
        confluence_pairs: intelligence.confluence_pairs,
        active_killzones: intelligence.active_killzones,
        overall_market_bias: intelligence.overall_market_bias,
        sentiment_confidence: intelligence.sentiment_confidence,
        high_impact_news_count: intelligence.high_impact_news_count || 0,
        news_summary: intelligence.news_summary || null,
        raw_ai_response: intelligence,
      })
      .select()
      .single();

    if (snapshotError || !snapshot) {
      throw new Error(`Failed to create intelligence snapshot: ${snapshotError?.message}`);
    }

    console.log(`Created snapshot ${snapshot.id}`);

    if (intelligence.recommendations && intelligence.recommendations.length > 0) {
      const recommendationsToInsert = intelligence.recommendations.map((rec: any) => ({
        snapshot_id: snapshot.id,
        user_id: userId,
        recommendation_type: rec.type,
        market_symbol: rec.market_symbol,
        strategy_name: rec.strategy_name,
        signal_direction: rec.signal_direction,
        confidence: rec.confidence,
        entry_price: rec.entry_price,
        take_profit: rec.take_profit,
        stop_loss: rec.stop_loss,
        risk_reward_ratio: rec.risk_reward_ratio,
        timeframe: rec.timeframe,
        reasoning: rec.reasoning,
        pros: rec.pros || [],
        cons: rec.cons || [],
        trigger_conditions: rec.trigger_conditions || null,
        confluence_score: rec.confluence_score || null,
        supporting_strategies: rec.supporting_strategies || [],
        priority: rec.priority || 5,
      }));

      await supabase.from("market_recommendations").insert(recommendationsToInsert);
      console.log(`Inserted ${recommendationsToInsert.length} recommendations`);
    }

    if (intelligence.killzone_alerts && intelligence.killzone_alerts.length > 0) {
      const killzoneAlertsToInsert = intelligence.killzone_alerts.map((alert: any) => ({
        snapshot_id: snapshot.id,
        user_id: userId,
        killzone_type: alert.killzone_type,
        status: alert.status,
        start_time: alert.start_time,
        end_time: alert.end_time,
        expected_volatility: alert.expected_volatility,
        recommended_pairs: alert.recommended_pairs || [],
        reasoning: alert.reasoning,
        setup_quality: alert.setup_quality,
        priority: alert.priority || 5,
      }));

      await supabase.from("killzone_alerts").insert(killzoneAlertsToInsert);
      console.log(`Inserted ${killzoneAlertsToInsert.length} killzone alerts`);
    }

    if (intelligence.sentiment_analysis) {
      await supabase.from("market_sentiment_analysis").insert({
        snapshot_id: snapshot.id,
        user_id: userId,
        sentiment_type: intelligence.sentiment_analysis.sentiment_type,
        confidence: intelligence.sentiment_analysis.confidence,
        pair_sentiments: intelligence.sentiment_analysis.pair_sentiments || {},
        technical_factors: intelligence.sentiment_analysis.technical_factors || [],
        fundamental_factors: intelligence.sentiment_analysis.fundamental_factors || [],
        news_impact_factors: intelligence.sentiment_analysis.news_impact_factors || [],
        reasoning: intelligence.sentiment_analysis.reasoning,
        risk_assessment: intelligence.sentiment_analysis.risk_assessment || null,
        time_horizon: intelligence.sentiment_analysis.time_horizon || 'SHORT_TERM',
      });
      console.log(`Inserted sentiment analysis`);
    }

    console.log(`Market intelligence analysis complete`);

    return new Response(
      JSON.stringify({
        success: true,
        snapshot_id: snapshot.id,
        intelligence,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in analyze-market-intelligence:", error);
    const errorMessage = error.message || "Unknown error";
    const errorDetails = error.toString();

    return new Response(
      JSON.stringify({
        error: errorMessage,
        details: errorDetails,
        hint: errorMessage.includes("Claude API key")
          ? "Please configure CLAUDE_API_KEY in Supabase Edge Function secrets"
          : errorMessage.includes("parse")
          ? "AI response parsing failed - this may be a temporary issue"
          : "An unexpected error occurred",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function analyzeMarketIntelligence(
  signals: any[],
  currentTime: Date,
  currentHourUTC: number
) {
  const prompt = buildIntelligencePrompt(signals, currentTime, currentHourUTC);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": CLAUDE_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Claude API error:", response.status, errorBody);
    throw new Error(`Claude API error: ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  const content = result.content[0].text;

  console.log("Raw Claude response:", content.substring(0, 500));

  // Try to extract JSON from the response - Claude might wrap it in markdown code blocks
  let jsonText = content;

  // Remove markdown code blocks if present
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    jsonText = codeBlockMatch[1].trim();
  } else {
    // Try to find JSON object
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }
  }

  try {
    const parsed = JSON.parse(jsonText);
    console.log("Successfully parsed intelligence data");
    return parsed;
  } catch (parseError) {
    console.error("JSON parse error:", parseError);
    console.error("Attempted to parse:", jsonText.substring(0, 500));
    throw new Error(`Could not parse Claude response as JSON: ${parseError.message}`);
  }
}

function buildIntelligencePrompt(
  signals: any[],
  currentTime: Date,
  currentHourUTC: number
) {
  const londonActive = currentHourUTC >= 6 && currentHourUTC < 10;
  const newYorkActive = currentHourUTC >= 13 && currentHourUTC < 16;
  const asianActive = (currentHourUTC >= 23 || currentHourUTC < 4);

  const killzoneStatus = londonActive ? "London ACTIVE" :
    newYorkActive ? "New York ACTIVE" :
    asianActive ? "Asian ACTIVE" :
    "No major killzone active";

  const signalSummary = signals.map((s) => ({
    market: s.markets?.symbol || "UNKNOWN",
    strategy: s.strategies?.name || "UNKNOWN",
    strategy_type: s.strategies?.strategy_type || "UNKNOWN",
    signal: s.signal,
    confidence: s.confidence,
    entry_price: s.entry_price,
    take_profit: s.take_profit,
    stop_loss: s.stop_loss,
    risk_reward_ratio: s.risk_reward_ratio,
    timeframe: s.timeframe,
    reasoning: s.reasoning,
    criteria_met: s.criteria_met,
    confluence_score: s.confluence_score,
  }));

  return `You are an omniscient AI Market Intelligence system powered by Claude Haiku 4.5. You are the all-seeing market oracle that provides real-time trading insights and recommendations.

**YOUR ROLE:**
Act as a professional market intelligence advisor that analyzes comprehensive market data and delivers actionable intelligence. Synthesize all available trading signals, identify opportunities, and provide clear recommendations.

**CURRENT MARKET CONDITIONS:**
- Current Time (UTC): ${currentTime.toISOString()}
- Current Hour: ${currentHourUTC}:00 UTC
- Killzone Status: ${killzoneStatus}
- Total Signals Available: ${signals.length}

**RECENT SIGNALS DATA:**
${JSON.stringify(signalSummary, null, 2)}

**YOUR ANALYSIS TASKS:**

1. **Market Activity Summary**: Create a concise 2-3 sentence summary of current market conditions
2. **Opportunity Identification**: Categorize signals into INVEST (high confidence, ready to trade) and WAIT (setup forming, needs patience)
3. **Confluence Detection**: Identify pairs where multiple strategies agree
4. **Killzone Analysis**: Assess current or upcoming optimal trading windows
5. **Market Sentiment**: Determine overall directional bias (BULLISH, BEARISH, NEUTRAL, MIXED)
6. **Risk Assessment**: Provide pros and cons for each recommendation

**OUTPUT FORMAT (JSON):**
{
  "total_signals_analyzed": ${signals.length},
  "buy_opportunities_count": number,
  "sell_opportunities_count": number,
  "hold_recommendations_count": number,
  "market_activity_summary": "2-3 sentence summary of market conditions",
  "confluence_pairs": ["EUR/USD", ...], // Pairs where multiple strategies agree
  "active_killzones": ["LONDON", "NEW_YORK", "ASIAN"],
  "overall_market_bias": "BULLISH" | "BEARISH" | "NEUTRAL" | "MIXED",
  "sentiment_confidence": 0-100,
  "recommendations": [
    {
      "type": "INVEST" | "WAIT",
      "market_symbol": "EUR/USD",
      "strategy_name": "Strategy name",
      "signal_direction": "BUY" | "SELL",
      "confidence": 0-100,
      "entry_price": number,
      "take_profit": number,
      "stop_loss": number,
      "risk_reward_ratio": "1:X",
      "timeframe": "H4|H1|M15",
      "reasoning": "Clear explanation with confluence analysis",
      "pros": ["Pro 1", "Pro 2", "Pro 3"],
      "cons": ["Con 1", "Con 2"],
      "trigger_conditions": "For WAIT: what needs to happen",
      "confluence_score": 85,
      "supporting_strategies": ["Strategy 1", "Strategy 2"],
      "priority": 1-10
    }
  ],
  "killzone_alerts": [
    {
      "killzone_type": "LONDON" | "NEW_YORK" | "ASIAN",
      "status": "ACTIVE" | "UPCOMING" | "ENDED",
      "start_time": "ISO timestamp",
      "end_time": "ISO timestamp",
      "expected_volatility": "HIGH" | "MEDIUM" | "LOW",
      "recommended_pairs": ["EUR/USD", "GBP/USD"],
      "reasoning": "Why this killzone is important now",
      "setup_quality": "EXCELLENT" | "GOOD" | "FAIR" | "POOR",
      "priority": 1-10
    }
  ],
  "sentiment_analysis": {
    "sentiment_type": "BULLISH" | "BEARISH" | "NEUTRAL" | "MIXED",
    "confidence": 0-100,
    "pair_sentiments": {
      "EUR/USD": "BULLISH",
      "GBP/USD": "BEARISH"
    },
    "technical_factors": ["Factor 1", "Factor 2"],
    "fundamental_factors": ["Factor 1"],
    "news_impact_factors": ["News 1"],
    "reasoning": "Overall market sentiment explanation",
    "risk_assessment": "Current risk environment",
    "time_horizon": "SHORT_TERM" | "MEDIUM_TERM" | "LONG_TERM"
  }
}

**CRITICAL RULES:**
1. INVEST recommendations must have confidence >= 70% and clear entry/TP/SL
2. WAIT recommendations should have trigger conditions explained
3. Identify confluence when 2+ strategies agree on same pair/direction
4. Prioritize recommendations by confidence and confluence score
5. Be honest about market conditions - if no good setups exist, say so
6. Killzone alerts should reflect actual trading windows (London: 06:00-09:30, NY: 13:00-16:00 UTC)
7. Sentiment should synthesize all signals into coherent market view

**IMPORTANT:** Return ONLY valid JSON. Do not include any explanatory text before or after the JSON. Start your response with { and end with }. Be the omniscient oracle that sees all opportunities and risks.`;
}
