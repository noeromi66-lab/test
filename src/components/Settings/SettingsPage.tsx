import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Settings, Bell, Shield, Save } from 'lucide-react';

export function SettingsPage({ onBack }: { onBack: () => void }) {
  const { profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [preferences, setPreferences] = useState({
    phone_number: '',
    timezone: 'UTC',
    sms_alerts_enabled: false,
    email_alerts_enabled: true,
    risk_per_trade: 1.0,
    min_confidence_for_alert: 70,
    london_killzone_enabled: true,
    newyork_killzone_enabled: true,
  });

  const [selectedStrategies, setSelectedStrategies] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [strategies, setStrategies] = useState<any[]>([]);
  const [markets, setMarkets] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prefsRes, strategiesRes, marketsRes, userStratsRes, userMarketsRes] = await Promise.all([
        supabase.from('user_preferences').select('*').maybeSingle(),
        supabase.from('strategies').select('*'),
        supabase.from('markets').select('*'),
        supabase.from('user_strategies').select('strategy_id').eq('is_active', true),
        supabase.from('user_markets').select('market_id').eq('is_active', true),
      ]);

      if (prefsRes.data) {
        setPreferences({
          phone_number: profile?.phone_number || '',
          timezone: profile?.timezone || 'UTC',
          sms_alerts_enabled: prefsRes.data.sms_alerts_enabled,
          email_alerts_enabled: prefsRes.data.email_alerts_enabled,
          risk_per_trade: prefsRes.data.risk_per_trade,
          min_confidence_for_alert: prefsRes.data.min_confidence_for_alert,
          london_killzone_enabled: prefsRes.data.london_killzone_enabled,
          newyork_killzone_enabled: prefsRes.data.newyork_killzone_enabled,
        });
      }

      if (strategiesRes.data) setStrategies(strategiesRes.data);
      if (marketsRes.data) setMarkets(marketsRes.data);
      if (userStratsRes.data) {
        setSelectedStrategies(userStratsRes.data.map((s) => s.strategy_id));
      }
      if (userMarketsRes.data) {
        setSelectedMarkets(userMarketsRes.data.map((m) => m.market_id));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      await supabase.from('profiles').update({
        phone_number: preferences.phone_number,
        timezone: preferences.timezone,
      }).eq('id', profile?.id);

      await supabase.from('user_preferences').update({
        sms_alerts_enabled: preferences.sms_alerts_enabled,
        email_alerts_enabled: preferences.email_alerts_enabled,
        risk_per_trade: preferences.risk_per_trade,
        min_confidence_for_alert: preferences.min_confidence_for_alert,
        london_killzone_enabled: preferences.london_killzone_enabled,
        newyork_killzone_enabled: preferences.newyork_killzone_enabled,
      }).eq('user_id', profile?.id);

      await supabase.from('user_strategies').delete().eq('user_id', profile?.id);
      if (selectedStrategies.length > 0) {
        await supabase.from('user_strategies').insert(
          selectedStrategies.map((strategyId) => ({
            user_id: profile?.id,
            strategy_id: strategyId,
            is_active: true,
          }))
        );
      }

      await supabase.from('user_markets').delete().eq('user_id', profile?.id);
      if (selectedMarkets.length > 0) {
        await supabase.from('user_markets').insert(
          selectedMarkets.map((marketId) => ({
            user_id: profile?.id,
            market_id: marketId,
            is_active: true,
          }))
        );
      }

      await refreshProfile();
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleStrategy = (strategyId: string) => {
    setSelectedStrategies((prev) =>
      prev.includes(strategyId) ? prev.filter((id) => id !== strategyId) : [...prev, strategyId]
    );
  };

  const toggleMarket = (marketId: string) => {
    setSelectedMarkets((prev) =>
      prev.includes(marketId) ? prev.filter((id) => id !== marketId) : [...prev, marketId]
    );
  };

  const isStrategyAvailable = (strategy: any) => {
    const tierOrder = { BASIC: 1, INTERMEDIATE: 2, PREMIUM: 3 };
    const userTier = tierOrder[profile?.subscription_tier || 'BASIC'];
    const requiredTier = tierOrder[strategy.min_plan_required];
    return userTier >= requiredTier;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 text-blue-600 hover:text-blue-700 font-semibold"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-600 p-3 rounded-xl">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          </div>

          {message && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {message}
            </div>
          )}

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notifications
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={preferences.phone_number}
                    onChange={(e) => setPreferences({ ...preferences, phone_number: e.target.value })}
                    placeholder="+1234567890"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">SMS Alerts</div>
                    <div className="text-sm text-gray-600">Receive text messages for high-confidence signals</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.sms_alerts_enabled}
                      onChange={(e) => setPreferences({ ...preferences, sms_alerts_enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">Email Alerts</div>
                    <div className="text-sm text-gray-600">Receive daily reports via email</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.email_alerts_enabled}
                      onChange={(e) => setPreferences({ ...preferences, email_alerts_enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Risk Management
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Risk Per Trade: {preferences.risk_per_trade}%
                  </label>
                  <input
                    type="range"
                    min="0.25"
                    max="5"
                    step="0.25"
                    value={preferences.risk_per_trade}
                    onChange={(e) => setPreferences({ ...preferences, risk_per_trade: parseFloat(e.target.value) })}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Confidence for Alerts: {preferences.min_confidence_for_alert}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    step="5"
                    value={preferences.min_confidence_for_alert}
                    onChange={(e) => setPreferences({ ...preferences, min_confidence_for_alert: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Active Strategies</h2>
              <div className="space-y-3">
                {strategies.map((strategy) => {
                  const available = isStrategyAvailable(strategy);
                  return (
                    <div
                      key={strategy.id}
                      className={`p-4 rounded-lg border-2 ${
                        available ? 'border-gray-200 hover:border-blue-300' : 'border-gray-100 opacity-50'
                      } ${selectedStrategies.includes(strategy.id) ? 'bg-blue-50 border-blue-400' : 'bg-white'}`}
                    >
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <div className="font-semibold text-gray-900">{strategy.name}</div>
                          <div className="text-sm text-gray-600">{strategy.description}</div>
                          {!available && (
                            <div className="text-xs text-orange-600 mt-1">
                              Requires {strategy.min_plan_required} plan
                            </div>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedStrategies.includes(strategy.id)}
                          onChange={() => toggleStrategy(strategy.id)}
                          disabled={!available}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Monitored Markets</h2>
              <div className="grid grid-cols-2 gap-3">
                {markets.map((market) => (
                  <div
                    key={market.id}
                    className={`p-4 rounded-lg border-2 ${
                      selectedMarkets.includes(market.id) ? 'bg-blue-50 border-blue-400' : 'bg-white border-gray-200'
                    }`}
                  >
                    <label className="flex items-center justify-between cursor-pointer">
                      <div>
                        <div className="font-semibold text-gray-900">{market.symbol}</div>
                        <div className="text-xs text-gray-600">{market.name}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedMarkets.includes(market.id)}
                        onChange={() => toggleMarket(market.id)}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </section>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
