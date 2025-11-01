import { TrendingUp, TrendingDown, Minus, Target, Shield, Clock, CheckCircle, XCircle, Award, AlertTriangle, Calendar } from 'lucide-react';
import { SignalType } from '../../types/trading';
import { calculateSignalGrade, getGradeColor } from '../../services/marketScanner';

interface SignalCardProps {
  strategyName: string;
  strategyType: string;
  signal: SignalType;
  confidence: number | null;
  entry: number | null;
  takeProfit: number | null;
  stopLoss: number | null;
  riskReward: string | null;
  timeframe: string | null;
  reasoning: string | null;
  criteriaMet: string[];
  checklistScore?: string | null;
  confluenceScore?: string | null;
  marketSymbol: string;
  timestamp: string;
}

const formatCriteriaText = (key: string): string => {
  const criteriaMap: Record<string, string> = {
    'liquidity_swept': 'Liquidity Swept',
    'break_of_structure': 'Break of Structure',
    'fvg_or_ob_present': 'FVG/Order Block',
    'fvg_present': 'Fair Value Gap',
    'order_block': 'Order Block',
    'killzone_active': 'Killzone Active',
    'rr_above_2': 'Risk/Reward ≥ 1:2',
    'rr_acceptable': 'Risk/Reward OK',
    'no_news': 'No High-Impact News',
    'no_news_imminent': 'No News Imminent',
    'discount_zone': 'Discount Zone',
    'premium_zone': 'Premium Zone',
    'h1_bullish_confirmation': 'H1 Bullish Confirm',
    'h1_bearish_confirmation': 'H1 Bearish Confirm',
    'h4_range_identified': 'H4 Range ID',
    'asl_swept': 'ASL Swept',
    'ash_swept': 'ASH Swept',
    'price_returned_range': 'Price in Range',
    '15m_bullish_confirmation': '15M Bullish',
    '15m_bearish_confirmation': '15M Bearish',
    'market_closed': 'Market Closed',
    'outside_killzone': 'Outside Killzone',
    'weekend_hours': 'Weekend (Market Closed)',
  };
  return criteriaMap[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const isMarketClosed = (): boolean => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay();
  const hourUTC = now.getUTCHours();
  if (dayOfWeek === 0 || dayOfWeek === 6) return true;
  if (dayOfWeek === 5 && hourUTC >= 21) return true;
  if (dayOfWeek === 1 && hourUTC < 0) return true;
  return false;
};

const isInKillzone = (): { active: boolean; zone: string | null } => {
  const now = new Date();
  const hourUTC = now.getUTCHours();
  if (hourUTC >= 6 && hourUTC < 10) return { active: true, zone: 'London' };
  if (hourUTC >= 13 && hourUTC < 16) return { active: true, zone: 'New York' };
  if (hourUTC >= 23 || hourUTC < 4) return { active: true, zone: 'Asian' };
  return { active: false, zone: null };
};

export function ImprovedSignalCard({
  strategyName,
  strategyType,
  signal,
  confidence,
  entry,
  takeProfit,
  stopLoss,
  riskReward,
  timeframe,
  reasoning,
  criteriaMet,
  checklistScore,
  confluenceScore,
  marketSymbol,
  timestamp,
}: SignalCardProps) {
  const marketClosed = isMarketClosed();
  const killzoneStatus = isInKillzone();
  const needsKillzone = strategyType === 'PROP_FIRM' || strategyType === 'ASIAN_SESSION';

  const allCriteria = [...criteriaMet];
  const failedCriteria: string[] = [];

  if (needsKillzone) {
    if (marketClosed) failedCriteria.push('market_closed');
    if (!killzoneStatus.active && strategyType === 'PROP_FIRM') failedCriteria.push('outside_killzone');
  }

  const getSignalColor = () => {
    switch (signal) {
      case 'BUY': return 'from-green-500 to-emerald-600';
      case 'SELL': return 'from-red-500 to-rose-600';
      case 'HOLD': return 'from-slate-600 to-slate-700';
    }
  };

  const formatPrice = (price: number | null) => {
    if (price === null) return 'N/A';
    return price.toFixed(marketSymbol.includes('JPY') ? 3 : 5);
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const grade = calculateSignalGrade(confidence);

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all">
      <div className={`bg-gradient-to-r ${getSignalColor()} p-3 md:p-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-6 h-6 bg-white/10 rounded-full flex items-center justify-center">
              {signal === 'BUY' ? <TrendingUp size={16} /> : signal === 'SELL' ? <TrendingDown size={16} /> : <Minus size={16} />}
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold">{signal}</h3>
              <p className="text-xs md:text-sm opacity-90">{marketSymbol}</p>
            </div>
          </div>
          <div className="text-right">
            {grade !== 'N/A' && (
              <div className="bg-white/10 px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs md:text-sm font-bold mb-1">
                {grade}
              </div>
            )}
            {confidence !== null && <p className="text-xs opacity-90">{confidence}%</p>}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm text-slate-400 mb-4">
          <div className="flex items-center gap-1">
            <Clock size={12} />
            {formatTime(timestamp)}
          </div>
          <span className="hidden sm:inline">•</span>
          <span className="text-amber-400 text-xs md:text-sm">{strategyName}</span>
          <span className="hidden sm:inline">•</span>
          <span className="text-xs md:text-sm">{timeframe}</span>
          {killzoneStatus.active && (
            <>
              <span className="hidden sm:inline">•</span>
              <span className="text-green-400 text-xs md:text-sm">{killzoneStatus.zone} Killzone</span>
            </>
          )}
        </div>

        {signal === 'HOLD' ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <p className="text-slate-400 font-medium mb-2">Waiting for setup</p>
            <p className="text-sm text-slate-500">{reasoning || 'Criteria not yet met for entry'}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 md:gap-3 mb-4">
              <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg">
                <div className="text-xs text-slate-400 mb-1">Entry</div>
                <div className="text-sm md:text-lg font-semibold">{formatPrice(entry)}</div>
              </div>
              <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg">
                <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">Stop Loss</div>
                <div className="text-sm md:text-lg font-semibold text-red-400">{formatPrice(stopLoss)}</div>
              </div>
              <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg col-span-2">
                <div className="flex items-center gap-1 text-xs text-slate-400 mb-1">Take Profit</div>
                <div className="text-sm md:text-lg font-semibold text-green-400">{formatPrice(takeProfit)}</div>
              </div>
            </div>

            {riskReward && (
              <div className="flex items-center gap-2 p-3 rounded-lg mb-4 bg-green-500/10 border border-green-500/20 text-green-400">
                <Award size={16} />
                <span className="text-sm font-medium">R:R = {riskReward}</span>
              </div>
            )}

            {reasoning && (
              <div className="bg-slate-800/30 p-4 rounded-lg mb-4">
                <p className="text-sm text-slate-300 leading-relaxed">{reasoning}</p>
              </div>
            )}

            <div className="space-y-3">
              {allCriteria.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-green-400 mb-2">✓ Criteria Passed</div>
                  <div className="flex flex-wrap gap-2">
                    {allCriteria.map((criterion, i) => (
                      <div key={i} className="flex items-center gap-1 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-xs text-green-400">
                        {formatCriteriaText(criterion)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {failedCriteria.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-red-400 mb-2">✗ Criteria Failed</div>
                  <div className="flex flex-wrap gap-2">
                    {failedCriteria.map((criterion, i) => (
                      <div key={i} className="flex items-center gap-1 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-xs text-red-400">
                        {formatCriteriaText(criterion)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}