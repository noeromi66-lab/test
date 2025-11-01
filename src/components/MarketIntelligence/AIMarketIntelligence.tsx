import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Brain, RefreshCw, ChevronLeft, ChevronRight, TrendingUp, Sparkles, AlertTriangle } from 'lucide-react';

interface IntelligenceSnapshot {
  id: string;
  total_signals_analyzed: number;
  buy_opportunities_count: number;
  sell_opportunities_count: number;
  hold_recommendations_count: number;
  market_activity_summary: string;
  confluence_pairs: string[];
  active_killzones: string[];
  overall_market_bias: string;
  sentiment_confidence: number;
  high_impact_news_count: number;
  news_summary: string | null;
  created_at: string;
}

export function AIMarketIntelligence() {
  const { profile } = useAuth();
  const [snapshot, setSnapshot] = useState<IntelligenceSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [currentThought, setCurrentThought] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    fetchLatestIntelligence();
    const subscription = supabase
      .channel('intelligence_updates_widget')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'market_intelligence_snapshots',
          filter: `user_id=eq.${profile?.id}`,
        },
        () => {
          console.log('New intelligence detected, refreshing...');
          fetchLatestIntelligence();
        }
      )
      .subscribe();
    return () => subscription.unsubscribe();
  }, [profile?.id]);

  useEffect(() => {
    if (thoughts.length > 1 && autoRotate && !userInteracted) {
      const interval = setInterval(() => {
        setCurrentThought(prev => (prev + 1) % thoughts.length);
      }, 20000);
      return () => clearInterval(interval);
    }
  }, [thoughts, autoRotate, userInteracted]);

  useEffect(() => {
    if (userInteracted) {
      const timeout = setTimeout(() => {
        setAutoRotate(true);
        setUserInteracted(false);
      }, 30000);
      return () => clearTimeout(timeout);
    }
  }, [userInteracted]);

  const fetchLatestIntelligence = async () => {
    if (!profile?.id) return;
    try {
      setLoading(true);
      const { data: latestSnapshot } = await supabase
        .from('market_intelligence_snapshots')
        .select('*')
        .eq('user_id', profile.id)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestSnapshot) {
        setSnapshot(latestSnapshot);
        setLastUpdate(new Date(latestSnapshot.created_at));
        buildThoughtsFromSnapshot(latestSnapshot);
      }
    } catch (error) {
      console.error('Error fetching intelligence:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildThoughtsFromSnapshot = (snap: IntelligenceSnapshot) => {
    const thoughtsList: string[] = [];
    thoughtsList.push(`**Market Activity:** ${snap.market_activity_summary}`);
    if (snap.buy_opportunities_count > 0 || snap.sell_opportunities_count > 0) {
      thoughtsList.push(`**Trading Opportunities:** ${snap.buy_opportunities_count} BUY and ${snap.sell_opportunities_count} SELL opportunities detected. ${snap.hold_recommendations_count} HOLD signals identified.`);
    }
    const biasEmoji = snap.overall_market_bias === 'BULLISH' ? '📈' : snap.overall_market_bias === 'BEARISH' ? '📉' : snap.overall_market_bias === 'MIXED' ? '🔀' : '➡️';
    thoughtsList.push(`**Market Sentiment:** ${biasEmoji} Overall bias is **${snap.overall_market_bias}** with ${snap.sentiment_confidence}% confidence.`);
    if (snap.confluence_pairs?.length > 0) {
      thoughtsList.push(`**Confluence Detected:** Multiple strategies agree on ${snap.confluence_pairs.join(', ')}. These pairs show strong signal alignment.`);
    }
    if (snap.active_killzones?.length > 0) {
      thoughtsList.push(`**Killzone Status:** ${snap.active_killzones.join(', ')} session${snap.active_killzones.length > 1 ? 's are' : ' is'} active or upcoming. Optimal trading windows identified.`);
    }
    if (snap.news_summary && snap.high_impact_news_count > 0) {
      thoughtsList.push(`**News Impact:** ${snap.high_impact_news_count} high-impact event${snap.high_impact_news_count > 1 ? 's' : ''} detected. ${snap.news_summary}`);
    }
    thoughtsList.push(`**Risk Management:** Always use proper position sizing (1-2% risk per trade). Review full intelligence in the dedicated tab for detailed recommendations.`);
    setThoughts(thoughtsList);
  };

  const analyzeWithAI = async () => {
    if (!profile?.id) return;
    setAnalyzing(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-market-intelligence`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: profile.id }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`${errorData.error || 'Failed to analyze market intelligence'}\n\n${errorData.hint || 'Please try again.'}`);
      }
      await fetchLatestIntelligence();
    } catch (error) {
      console.error('Error analyzing:', error);
      alert(`Market Intelligence Analysis Error:\n\n${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const goToThought = (index: number) => {
    setCurrentThought(index);
    setAutoRotate(false);
    setUserInteracted(true);
  };

  const formatBoldText = (text: string) => text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-amber-300 font-bold">$1</strong>');

  return (
    <div className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 rounded-xl border border-purple-500/30 p-4 md:p-6 shadow-2xl shadow-purple-500/10 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Brain className="w-6 h-6 md:w-7 md:h-7 text-purple-400" />
            <Sparkles className="w-3 h-3 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white">AI Market Intelligence</h2>
            <p className="text-xs text-slate-400">Claude Haiku 4.5 Expert Analysis</p>
          </div>
        </div>
        <button
          onClick={analyzeWithAI}
          disabled={analyzing || loading}
          className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{analyzing ? 'Analyzing...' : 'Analyze'}</span>
        </button>
      </div>

      {lastUpdate && <div className="text-xs text-slate-500 mb-3">Last updated: {lastUpdate.toLocaleTimeString()}</div>}

      <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800 min-h-[120px]">
        {loading && !snapshot ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
          </div>
        ) : analyzing ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-sm text-slate-400">Claude AI analyzing markets...</p>
          </div>
        ) : snapshot && thoughts.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-purple-400 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm md:text-base text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatBoldText(thoughts[currentThought]) }}></p>
              </div>
            </div>
            {thoughts.length > 1 && (
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-1.5">
                  {thoughts.map((_, i) => (
                    <button key={i} onClick={() => goToThought(i)} className={`h-1.5 rounded-full transition-all hover:bg-purple-300 ${i === currentThought ? 'w-6 bg-purple-400' : 'w-1.5 bg-slate-700'}`} />
                  ))}
                </div>
                <div className="text-xs text-slate-500">{currentThought + 1}/{thoughts.length}</div>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-2">Auto-rotating every 20s • Tap dots for direct access</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertTriangle className="w-12 h-12 text-slate-600 mb-3" />
            <p className="text-slate-400 text-sm">No intelligence data available</p>
          </div>
        )}
      </div>
      <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-800">
        <p className="text-xs text-slate-400 leading-relaxed">
          <span className="text-purple-400 font-semibold">Market Intelligence:</span> Real-time signal analysis powered by Claude AI. Monitors market activity, sentiment, killzones, and confluence opportunities.
        </p>
      </div>
    </div>
  );
}