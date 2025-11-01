import { TrendingUp, TrendingDown, Minus, Target, Shield, Clock, CheckCircle2, Award } from 'lucide-react';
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

export function SignalCard({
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
  const getSignalColor = () => {
    switch (signal) {
      case 'BUY':
        return 'from-green-500 to-emerald-600';
      case 'SELL':
        return 'from-red-500 to-rose-600';
      case 'HOLD':
        return 'from-gray-400 to-gray-500';
    }
  };

  const getSignalIcon = () => {
    switch (signal) {
      case 'BUY':
        return <TrendingUp className="w-6 h-6" />;
      case 'SELL':
        return <TrendingDown className="w-6 h-6" />;
      case 'HOLD':
        return <Minus className="w-6 h-6" />;
    }
  };

  const getSignalBg = () => {
    switch (signal) {
      case 'BUY':
        return 'bg-green-50 border-green-200';
      case 'SELL':
        return 'bg-red-50 border-red-200';
      case 'HOLD':
        return 'bg-gray-50 border-gray-200';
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
  const gradeColor = getGradeColor(grade);

  return (
    <div className={`bg-white rounded-2xl shadow-lg border-2 ${getSignalBg()} overflow-hidden transition-all hover:shadow-xl`}>
      <div className={`bg-gradient-to-r ${getSignalColor()} px-6 py-4 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getSignalIcon()}
            <div>
              <h3 className="text-lg font-bold">{strategyName}</h3>
              <p className="text-sm opacity-90">{marketSymbol}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end mb-1">
              <div className="text-3xl font-bold">{signal}</div>
              {confidence !== null && grade !== 'N/A' && (
                <div className={`${gradeColor} text-white px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1 shadow-lg`}>
                  <Award className="w-4 h-4" />
                  {grade}
                </div>
              )}
            </div>
            {confidence !== null && (
              <div className="text-sm opacity-90">{confidence}% confidence</div>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        {signal === 'HOLD' ? (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 font-medium mb-2">Waiting for setup</p>
            <p className="text-sm text-gray-500">{reasoning || 'Criteria not yet met for entry'}</p>
          </div>
        ) : (
          <>
            {confidence !== null && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-600">SIGNAL STRENGTH</span>
                  <span className="text-xs font-bold text-gray-900">{confidence}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      confidence >= 90 ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
                      confidence >= 80 ? 'bg-gradient-to-r from-green-400 to-green-500' :
                      confidence >= 70 ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                      'bg-gradient-to-r from-yellow-400 to-amber-500'
                    }`}
                    style={{ width: `${confidence}%` }}
                  ></div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-blue-600 mb-1">
                  <Target className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase">Entry</span>
                </div>
                <div className="text-xl font-bold text-gray-900">{formatPrice(entry)}</div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-600 mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase">Take Profit</span>
                </div>
                <div className="text-xl font-bold text-gray-900">{formatPrice(takeProfit)}</div>
              </div>

              <div className="bg-red-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-red-600 mb-1">
                  <Shield className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase">Stop Loss</span>
                </div>
                <div className="text-xl font-bold text-gray-900">{formatPrice(stopLoss)}</div>
              </div>

              <div className="bg-amber-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-amber-600 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase">Timeframe</span>
                </div>
                <div className="text-xl font-bold text-gray-900">{timeframe || 'N/A'}</div>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Risk/Reward Ratio</span>
                <span className="text-lg font-bold text-blue-600">{riskReward || 'N/A'}</span>
              </div>
            </div>

            {checklistScore && strategyType === 'PROP_FIRM' && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-blue-900">Checklist Score: {checklistScore}</span>
                </div>
              </div>
            )}

            {confluenceScore && (
              <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-900">Confluence: {confluenceScore}</span>
                </div>
                <p className="text-xs text-green-700">Multiple pairs confirming this signal direction</p>
              </div>
            )}

            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Criteria Met</h4>
              <div className="flex flex-wrap gap-2">
                {criteriaMet.map((criterion, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium"
                  >
                    {criterion.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>

            {reasoning && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Analysis</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{reasoning}</p>
              </div>
            )}
          </>
        )}

        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Updated {formatTime(timestamp)}</span>
            <span className="px-2 py-1 bg-gray-100 rounded">{strategyType.replace(/_/g, ' ')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
