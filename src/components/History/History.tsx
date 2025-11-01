import { useState, useEffect } from 'react';
import { Clock, Activity, TrendingUp, XCircle, PlayCircle, Pin, X, ChevronDown, ChevronUp, BarChart3, Target, Award } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Signal {
  id: string;
  signal: string;
  confidence: number;
  entry_price: number;
  take_profit: number;
  stop_loss: number;
  created_at: string;
  markets: { symbol: string };
  strategies: { name: string; strategy_type: string };
  backtest_results?: { actual_outcome: string; actual_pips_gained: number }[];
}

interface WinrateData {
  totalSignals: number;
  backtestedSignals: number;
  wins: number;
  losses: number;
  pending: number;
  winrate: number;
  totalPips: number;
  byStrategy: { [key: string]: { wins: number; losses: number; pending: number; winrate: number } };
  signals: Signal[];
}

export function History() {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [topSignals, setTopSignals] = useState<Signal[]>([]);
  const [recentSignals, setRecentSignals] = useState<Signal[]>([]);
  const [winrateData, setWinrateData] = useState<WinrateData | null>(null);
  const [notificationsExpanded, setNotificationsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [backtesting, setBacktesting] = useState<string | null>(null);
  const [calculatingWinrate, setCalculatingWinrate] = useState(false);

  useEffect(() => {
    loadLogs();
    loadTopSignals();
    loadRecentSignals();
  }, [user]);

  async function loadLogs() {
    setLoading(true);
    const { data } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    setLogs(data || []);
    setLoading(false);
  }

  async function loadTopSignals() {
    if (!user) return;

    const { data } = await supabase
      .from('signals')
      .select(`
        id,
        signal,
        confidence,
        entry_price,
        take_profit,
        stop_loss,
        created_at,
        markets(symbol),
        strategies(name, strategy_type),
        backtest_results(actual_outcome, actual_pips_gained)
      `)
      .eq('user_id', user.id)
      .gte('confidence', 80)
      .order('confidence', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5);

    setTopSignals(data || []);
  }

  async function loadRecentSignals() {
    if (!user) return;

    const { data } = await supabase
      .from('signals')
      .select(`
        id,
        signal,
        confidence,
        entry_price,
        take_profit,
        stop_loss,
        created_at,
        markets(symbol),
        strategies(name, strategy_type),
        backtest_results(actual_outcome, actual_pips_gained)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    setRecentSignals(data || []);
  }

  async function backtestSignal(signalId: string) {
    if (!user || !profile) return;

    setBacktesting(signalId);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/backtest-signal`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ signalId, userId: profile.id }),
      });

      if (!response.ok) {
        throw new Error('Backtest failed');
      }

      const result = await response.json();
      alert(`Backtest Result: ${result.outcome}\nExit Price: ${result.exitPrice}\nPips: ${result.pipsGained}`);

      await loadRecentSignals();
      await loadTopSignals();
    } catch (error) {
      console.error('Backtest error:', error);
      alert('Failed to backtest signal. Please try again.');
    } finally {
      setBacktesting(null);
    }
  }

  async function calculateWinrate() {
    if (!user || !profile) return;

    setCalculatingWinrate(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calculate-winrate`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: profile.id, limit: 30 }),
      });

      if (!response.ok) {
        throw new Error('Winrate calculation failed');
      }

      const result = await response.json();
      setWinrateData(result);
    } catch (error) {
      console.error('Winrate calculation error:', error);
      alert('Failed to calculate winrate. Please try again.');
    } finally {
      setCalculatingWinrate(false);
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'SIGNAL_GENERATED':
        return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'SIGNAL_REJECTED':
        return <XCircle className="w-5 h-5 text-red-400" />;
      case 'SCAN_STARTED':
        return <PlayCircle className="w-5 h-5 text-blue-400" />;
      default:
        return <Activity className="w-5 h-5 text-slate-400" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'SIGNAL_GENERATED':
        return 'border-green-500/20 bg-green-500/5';
      case 'SIGNAL_REJECTED':
        return 'border-red-500/20 bg-red-500/5';
      case 'SCAN_STARTED':
        return 'border-blue-500/20 bg-blue-500/5';
      default:
        return 'border-border bg-card/50';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-full text-foreground">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Clock className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold bg-gradient-gold bg-clip-text text-transparent">Activity History</h1>
            <p className="text-muted-foreground">Complete audit trail of all system activities</p>
          </div>
        </div>

        {topSignals.length > 0 && (
          <div className="mb-8">
            <div className="bg-gradient-to-r from-primary/30 via-primary/20 to-primary/30 rounded-2xl border-2 border-primary/40 p-6 backdrop-blur-sm shadow-2xl shadow-primary/10">
              <div className="flex items-center gap-3 mb-5">
                <div className="relative">
                  <Pin className="w-7 h-7 text-primary drop-shadow-glow" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-primary drop-shadow-glow">Top 5 A-Grade Signals</h2>
                  <p className="text-primary/70 text-sm">Highest confidence signals (80%+ confidence)</p>
                </div>
                <button
                  onClick={() => setNotificationsExpanded(!notificationsExpanded)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary/20 hover:bg-primary/30 rounded-xl transition-all border border-primary/30"
                >
                  <span className="text-primary font-medium text-sm">
                    {notificationsExpanded ? 'Collapse' : `Expand (${topSignals.length})`}
                  </span>
                  {notificationsExpanded ?
                    <ChevronUp className="w-4 h-4 text-primary" /> :
                    <ChevronDown className="w-4 h-4 text-primary" />
                  }
                </button>
              </div>

              <div className="space-y-4">
                {topSignals.slice(0, notificationsExpanded ? 5 : 2).map((signal, index) => {
                  const backtest = signal.backtest_results && signal.backtest_results.length > 0 ? signal.backtest_results[0] : null;
                  const outcomeColor = backtest?.actual_outcome === 'WIN' ? 'text-green-400' : backtest?.actual_outcome === 'LOSS' ? 'text-red-400' : 'text-yellow-400';

                  return (
                    <div
                      key={signal.id}
                      className="group bg-card/60 backdrop-blur-sm border border-border rounded-xl p-5 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-gold rounded-lg flex items-center justify-center font-bold text-primary-foreground shadow-lg shadow-primary/30">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-bold text-primary">
                              {signal.markets?.symbol || 'UNKNOWN'}
                            </h3>
                            <span className={`text-sm font-semibold ${signal.signal === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
                              {signal.signal}
                            </span>
                            <span className="text-sm text-muted-foreground">•</span>
                            <span className="text-sm font-semibold text-primary">{signal.confidence}%</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {signal.strategies?.name || 'UNKNOWN'} • Entry: {signal.entry_price} • TP: {signal.take_profit} • SL: {signal.stop_loss}
                          </p>
                          {backtest ? (
                            <div className={`text-sm font-semibold ${outcomeColor}`}>
                              Backtest: {backtest.actual_outcome} ({backtest.actual_pips_gained?.toFixed(1)} pips)
                            </div>
                          ) : (
                            <button
                              onClick={() => backtestSignal(signal.id)}
                              disabled={backtesting === signal.id}
                              className="text-sm text-primary hover:text-primary/80 font-medium disabled:opacity-50"
                            >
                              {backtesting === signal.id ? 'Backtesting...' : 'Run Backtest'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!notificationsExpanded && topSignals.length > 2 && (
                  <div className="text-center">
                    <button
                      onClick={() => setNotificationsExpanded(true)}
                      className="text-primary/70 hover:text-primary text-sm transition-colors"
                    >
                      +{topSignals.length - 2} more signals
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mb-8 bg-card/50 rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-bold text-foreground">Performance Analytics</h2>
            </div>
            <button
              onClick={calculateWinrate}
              disabled={calculatingWinrate}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-gold text-primary-foreground rounded-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              {calculatingWinrate ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Calculating...</span>
                </>
              ) : (
                <>
                  <Target className="w-5 h-5" />
                  <span>Calculate Winrate</span>
                </>
              )}
            </button>
          </div>

          {winrateData ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-background/50 rounded-lg p-4 border border-border">
                  <div className="text-2xl font-bold text-primary">{winrateData.totalSignals}</div>
                  <div className="text-sm text-muted-foreground">Total Signals</div>
                </div>
                <div className="bg-background/50 rounded-lg p-4 border border-border">
                  <div className="text-2xl font-bold text-green-400">{winrateData.wins}</div>
                  <div className="text-sm text-muted-foreground">Wins</div>
                </div>
                <div className="bg-background/50 rounded-lg p-4 border border-border">
                  <div className="text-2xl font-bold text-red-400">{winrateData.losses}</div>
                  <div className="text-sm text-muted-foreground">Losses</div>
                </div>
                <div className="bg-background/50 rounded-lg p-4 border border-border">
                  <div className="text-2xl font-bold text-primary">{winrateData.winrate}%</div>
                  <div className="text-sm text-muted-foreground">Winrate</div>
                </div>
                <div className="bg-background/50 rounded-lg p-4 border border-border">
                  <div className={`text-2xl font-bold ${winrateData.totalPips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {winrateData.totalPips >= 0 ? '+' : ''}{winrateData.totalPips}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Pips</div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-3">Performance by Strategy</h3>
                <div className="space-y-2">
                  {Object.entries(winrateData.byStrategy).map(([strategy, stats]) => (
                    <div key={strategy} className="bg-background/50 rounded-lg p-3 border border-border">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">{strategy}</span>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-green-400">{stats.wins}W</span>
                          <span className="text-red-400">{stats.losses}L</span>
                          <span className="text-primary font-semibold">{stats.winrate.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Click "Calculate Winrate" to analyze your last 30 signals</p>
            </div>
          )}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-primary" />
            Last 30 Signals
          </h2>
          <div className="space-y-3">
            {recentSignals.map((signal) => {
              const backtest = signal.backtest_results && signal.backtest_results.length > 0 ? signal.backtest_results[0] : null;
              const outcomeColor = backtest?.actual_outcome === 'WIN' ? 'text-green-400' : backtest?.actual_outcome === 'LOSS' ? 'text-red-400' : 'text-yellow-400';

              return (
                <div
                  key={signal.id}
                  className="bg-card/50 border border-border rounded-lg p-4 hover:border-primary/40 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-primary">{signal.markets?.symbol || 'UNKNOWN'}</span>
                        <span className={`text-sm font-semibold ${signal.signal === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
                          {signal.signal}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">{signal.strategies?.name || 'UNKNOWN'}</span>
                      <span className="text-sm font-semibold text-primary">{signal.confidence}%</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {backtest ? (
                        <div className={`text-sm font-semibold ${outcomeColor}`}>
                          {backtest.actual_outcome} ({backtest.actual_pips_gained?.toFixed(1)} pips)
                        </div>
                      ) : (
                        <button
                          onClick={() => backtestSignal(signal.id)}
                          disabled={backtesting === signal.id}
                          className="text-sm text-primary hover:text-primary/80 font-medium disabled:opacity-50"
                        >
                          {backtesting === signal.id ? 'Backtesting...' : 'Backtest'}
                        </button>
                      )}
                      <span className="text-xs text-muted-foreground">{formatTime(signal.created_at)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-20 bg-card/50 rounded-xl border border-border">
            <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No activity logs yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className={`border rounded-lg p-4 ${getActivityColor(log.activity_type)}`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {getActivityIcon(log.activity_type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-foreground">
                          {log.activity_type.replace(/_/g, ' ')}
                        </span>
                        {log.pair_symbol && (
                          <>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-primary text-sm">{log.pair_symbol}</span>
                          </>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">{formatTime(log.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{log.message}</p>

                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                          View details
                        </summary>
                        <div className="mt-2 p-3 bg-background/50 rounded border border-border">
                          <pre className="text-xs text-muted-foreground overflow-x-auto">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </div>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
