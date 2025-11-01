import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { userId, limit = 30 } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Missing userId parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Calculating winrate for user ${userId} with last ${limit} signals`);

    // Fetch last N signals with their backtest results
    const { data: signals, error: signalsError } = await supabase
      .from('signals')
      .select(`
        id,
        signal,
        confidence,
        created_at,
        markets(symbol),
        strategies(name, strategy_type),
        backtest_results(actual_outcome, actual_pips_gained)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (signalsError) {
      console.error('Error fetching signals:', signalsError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch signals" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!signals || signals.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          totalSignals: 0,
          backtestedSignals: 0,
          wins: 0,
          losses: 0,
          pending: 0,
          winrate: 0,
          totalPips: 0,
          message: "No signals found"
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate statistics
    let wins = 0;
    let losses = 0;
    let pending = 0;
    let totalPips = 0;
    let backtestedCount = 0;

    const signalStats = signals.map((signal: any) => {
      const hasBacktest = signal.backtest_results && signal.backtest_results.length > 0;
      
      if (hasBacktest) {
        backtestedCount++;
        const backtest = signal.backtest_results[0];
        const outcome = backtest.actual_outcome;
        const pips = backtest.actual_pips_gained || 0;

        if (outcome === 'WIN') {
          wins++;
          totalPips += pips;
        } else if (outcome === 'LOSS') {
          losses++;
          totalPips += pips;
        } else {
          pending++;
        }

        return {
          id: signal.id,
          market: signal.markets?.symbol || 'UNKNOWN',
          strategy: signal.strategies?.name || 'UNKNOWN',
          signal: signal.signal,
          confidence: signal.confidence,
          outcome,
          pips,
          createdAt: signal.created_at,
        };
      } else {
        pending++;
        return {
          id: signal.id,
          market: signal.markets?.symbol || 'UNKNOWN',
          strategy: signal.strategies?.name || 'UNKNOWN',
          signal: signal.signal,
          confidence: signal.confidence,
          outcome: 'PENDING',
          pips: 0,
          createdAt: signal.created_at,
        };
      }
    });

    const totalClosed = wins + losses;
    const winrate = totalClosed > 0 ? (wins / totalClosed) * 100 : 0;

    // Calculate by strategy
    const byStrategy: { [key: string]: { wins: number; losses: number; pending: number; winrate: number } } = {};
    
    signals.forEach((signal: any) => {
      const strategyName = signal.strategies?.name || 'UNKNOWN';
      if (!byStrategy[strategyName]) {
        byStrategy[strategyName] = { wins: 0, losses: 0, pending: 0, winrate: 0 };
      }

      if (signal.backtest_results && signal.backtest_results.length > 0) {
        const outcome = signal.backtest_results[0].actual_outcome;
        if (outcome === 'WIN') byStrategy[strategyName].wins++;
        else if (outcome === 'LOSS') byStrategy[strategyName].losses++;
        else byStrategy[strategyName].pending++;
      } else {
        byStrategy[strategyName].pending++;
      }
    });

    // Calculate winrate for each strategy
    Object.keys(byStrategy).forEach((strategyName) => {
      const strategy = byStrategy[strategyName];
      const totalClosed = strategy.wins + strategy.losses;
      strategy.winrate = totalClosed > 0 ? (strategy.wins / totalClosed) * 100 : 0;
    });

    return new Response(
      JSON.stringify({
        success: true,
        totalSignals: signals.length,
        backtestedSignals: backtestedCount,
        wins,
        losses,
        pending,
        winrate: Math.round(winrate * 10) / 10,
        totalPips: Math.round(totalPips * 10) / 10,
        byStrategy,
        signals: signalStats,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in calculate-winrate:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Unknown error",
        details: error.toString()
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});