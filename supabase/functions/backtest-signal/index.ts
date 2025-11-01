import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const POLYGON_API_KEY = Deno.env.get("POLYGON_API_KEY") || "";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (!POLYGON_API_KEY) {
      return new Response(
        JSON.stringify({ error: "API keys not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { signalId, userId } = await req.json();

    if (!signalId || !userId) {
      return new Response(
        JSON.stringify({ error: "Missing signalId or userId parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Backtesting signal ${signalId} for user ${userId}`);

    // Fetch the signal
    const { data: signal, error: signalError } = await supabase
      .from('signals')
      .select('*, markets(symbol, polygon_ticker)')
      .eq('id', signalId)
      .eq('user_id', userId)
      .single();

    if (signalError || !signal) {
      return new Response(
        JSON.stringify({ error: "Signal not found or access denied" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const entryPrice = signal.entry_price;
    const takeProfit = signal.take_profit;
    const stopLoss = signal.stop_loss;
    const signalDirection = signal.signal;
    const signalTime = new Date(signal.created_at);
    const ticker = signal.markets.polygon_ticker;

    if (!entryPrice || !takeProfit || !stopLoss) {
      return new Response(
        JSON.stringify({ error: "Signal missing required price data" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch market data after signal was created
    const now = new Date();
    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/range/15/minute/${formatDate(signalTime)}/${formatDate(now)}?adjusted=true&sort=asc&limit=200&apiKey=${POLYGON_API_KEY}`;

    console.log(`Fetching market data: ${url}`);

    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Polygon API error: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Polygon API error: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return new Response(
        JSON.stringify({ 
          error: "No market data available for backtesting",
          outcome: "PENDING",
          reason: "Market data not yet available"
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Analyze candles to determine if TP or SL was hit
    let outcome = "PENDING";
    let exitPrice = null;
    let pipsGained = 0;

    for (const candle of data.results) {
      const high = candle.h;
      const low = candle.l;

      if (signalDirection === 'BUY') {
        // For BUY: Check if high reached TP or low hit SL
        if (high >= takeProfit) {
          outcome = "WIN";
          exitPrice = takeProfit;
          pipsGained = (takeProfit - entryPrice) * 10000; // Convert to pips
          break;
        } else if (low <= stopLoss) {
          outcome = "LOSS";
          exitPrice = stopLoss;
          pipsGained = (stopLoss - entryPrice) * 10000; // Negative pips
          break;
        }
      } else if (signalDirection === 'SELL') {
        // For SELL: Check if low reached TP or high hit SL
        if (low <= takeProfit) {
          outcome = "WIN";
          exitPrice = takeProfit;
          pipsGained = (entryPrice - takeProfit) * 10000; // Convert to pips
          break;
        } else if (high >= stopLoss) {
          outcome = "LOSS";
          exitPrice = stopLoss;
          pipsGained = (entryPrice - stopLoss) * -10000; // Negative pips
          break;
        }
      }
    }

    // Save backtest result
    const { data: backtestResult, error: insertError } = await supabase
      .from('backtest_results')
      .insert({
        signal_id: signalId,
        user_id: userId,
        actual_outcome: outcome,
        actual_exit_price: exitPrice,
        actual_pips_gained: pipsGained,
        backtested_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error saving backtest result:', insertError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        outcome,
        exitPrice,
        pipsGained: Math.round(pipsGained * 10) / 10,
        signal: {
          direction: signalDirection,
          entry: entryPrice,
          takeProfit,
          stopLoss,
        },
        backtestResult,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in backtest-signal:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Unknown error",
        details: error.toString()
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});