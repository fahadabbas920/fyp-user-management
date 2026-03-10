import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import {
  startOfMonth, endOfMonth,
  startOfQuarter, endOfQuarter,
  startOfYear, endOfYear,
  format,
} from 'date-fns';
import { Target, TrendingUp, Settings } from 'lucide-react-native';

type Period = 'monthly' | 'quarterly' | 'yearly';

const STORAGE_KEYS: Record<Period, string> = {
  monthly: 'perf_target_monthly',
  quarterly: 'perf_target_quarterly',
  yearly: 'perf_target_yearly',
};
const RATE_KEY = 'perf_commission_rate';

const formatCurrency = (amount: number) => `₨${amount.toLocaleString('en-PK')}`;

const getDateRange = (p: Period) => {
  const now = new Date();
  switch (p) {
    case 'monthly':
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case 'quarterly':
      return { start: startOfQuarter(now), end: endOfQuarter(now) };
    case 'yearly':
      return { start: startOfYear(now), end: endOfYear(now) };
  }
};

const getPeriodLabel = (p: Period) => {
  const now = new Date();
  switch (p) {
    case 'monthly':
      return format(now, 'MMMM yyyy');
    case 'quarterly':
      return `Q${Math.ceil((now.getMonth() + 1) / 3)} ${format(now, 'yyyy')}`;
    case 'yearly':
      return format(now, 'yyyy');
  }
};

const getProgressColor = (pct: number): string => {
  if (pct >= 100) return '#22c55e';
  if (pct >= 60) return '#14b8a6';
  if (pct >= 30) return '#f59e0b';
  return '#ef4444';
};

const getProgressLabel = (pct: number): string => {
  if (pct >= 100) return 'Target Met!';
  if (pct >= 60) return 'On Track';
  if (pct >= 30) return 'Needs Effort';
  return 'Behind Target';
};

export default function PerformanceScreen() {
  const [period, setPeriod] = useState<Period>('monthly');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [collectedAmount, setCollectedAmount] = useState(0);
  const [target, setTarget] = useState(0);
  const [commissionRate, setCommissionRate] = useState(10);
  const [targetInput, setTargetInput] = useState('');
  const [rateInput, setRateInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      const [savedTarget, savedRate] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS[period]),
        AsyncStorage.getItem(RATE_KEY),
      ]);
      const t = savedTarget ? parseFloat(savedTarget) : 0;
      const r = savedRate ? parseFloat(savedRate) : 10;
      setTarget(t);
      setCommissionRate(r);
      setTargetInput(t > 0 ? String(t) : '');
      setRateInput(String(r));
    } catch (e) {
      console.error('Error loading settings:', e);
    }
  }, [period]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { start, end } = getDateRange(period);
      const { data, error } = await supabase
        .from('payments')
        .select('amount')
        .eq('user_id', user.id)
        .in('status', ['collected', 'deposited'])
        .gte('payment_date', start.toISOString())
        .lte('payment_date', end.toISOString());

      if (error) throw error;
      const total = (data || []).reduce((sum, p) => sum + (p.amount || 0), 0);
      setCollectedAmount(total);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to fetch performance data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period]);

  useEffect(() => {
    loadSettings().then(() => fetchData());
  }, [period]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const saveSettings = async () => {
    const t = parseFloat(targetInput) || 0;
    const r = parseFloat(rateInput);
    if (isNaN(r) || r < 0 || r > 100) {
      Alert.alert('Invalid', 'Commission rate must be between 0 and 100.');
      return;
    }
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS[period], String(t)),
        AsyncStorage.setItem(RATE_KEY, String(r)),
      ]);
      setTarget(t);
      setCommissionRate(r);
      setShowSettings(false);
      Alert.alert('Saved', 'Settings updated successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to save settings.');
    }
  };

  const progressPct = target > 0 ? Math.min((collectedAmount / target) * 100, 100) : 0;
  const commission = collectedAmount * (commissionRate / 100);

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-8">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-white text-2xl font-bold">Performance</Text>
            <Text className="text-white/80 text-sm mt-1">{getPeriodLabel(period)}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowSettings(!showSettings)}
            className="bg-white/20 rounded-full p-2"
            activeOpacity={0.7}
          >
            <Settings size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Period Tabs */}
        <View className="flex-row gap-2">
          {(['monthly', 'quarterly', 'yearly'] as Period[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPeriod(p)}
              className={`px-4 py-2 rounded-full ${period === p ? 'bg-white' : 'bg-white/20'}`}
              activeOpacity={0.7}
            >
              <Text
                className={`font-medium capitalize ${period === p ? 'text-[#14b8a6]' : 'text-white'}`}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View className="px-4 -mt-4">
        {loading ? (
          <View className="bg-white rounded-lg p-10 items-center border border-gray-100">
            <ActivityIndicator size="large" color="#14b8a6" />
          </View>
        ) : (
          <>
            {/* Progress Card */}
            <View className="bg-white rounded-lg p-4 border border-gray-100 mb-4">
              <View className="flex-row items-center mb-4">
                <Target size={20} color="#14b8a6" />
                <Text className="font-bold text-gray-800 ml-2">Collection vs Target</Text>
              </View>

              <View className="flex-row justify-between mb-1">
                <Text className="text-gray-500 text-sm">Collected</Text>
                <Text className="font-bold text-gray-800">{formatCurrency(collectedAmount)}</Text>
              </View>
              <View className="flex-row justify-between mb-4">
                <Text className="text-gray-500 text-sm">Target</Text>
                <Text className="font-bold text-gray-800">
                  {target > 0 ? formatCurrency(target) : 'Not set'}
                </Text>
              </View>

              {target > 0 ? (
                <>
                  <View className="bg-gray-100 rounded-full h-4 overflow-hidden">
                    <View
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: getProgressColor(progressPct),
                        height: '100%',
                        borderRadius: 9999,
                      }}
                    />
                  </View>
                  <View className="flex-row justify-between mt-2">
                    <Text className="text-xs text-gray-500">{progressPct.toFixed(1)}% achieved</Text>
                    <Text
                      className="text-xs font-semibold"
                      style={{ color: getProgressColor(progressPct) }}
                    >
                      {getProgressLabel(progressPct)}
                    </Text>
                  </View>
                </>
              ) : (
                <Text className="text-sm text-gray-400 text-center py-2">
                  Tap the gear icon to set a target
                </Text>
              )}
            </View>

            {/* Commission Card */}
            <View className="bg-white rounded-lg p-4 border border-gray-100 mb-4">
              <View className="flex-row items-center mb-3">
                <TrendingUp size={20} color="#14b8a6" />
                <Text className="font-bold text-gray-800 ml-2">Commission Earnings</Text>
              </View>
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-gray-500 text-sm">Rate: {commissionRate}%</Text>
                  <Text className="text-gray-500 text-sm">On {formatCurrency(collectedAmount)}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-2xl font-bold text-[#14b8a6]">{formatCurrency(commission)}</Text>
                  <Text className="text-xs text-gray-400">estimated earnings</Text>
                </View>
              </View>
            </View>

            {/* Settings Panel */}
            {showSettings && (
              <View className="bg-white rounded-lg p-4 border border-gray-100 mb-4">
                <View className="flex-row items-center mb-4">
                  <Settings size={18} color="#6b7280" />
                  <Text className="font-bold text-gray-700 ml-2">
                    Set {period.charAt(0).toUpperCase() + period.slice(1)} Target
                  </Text>
                </View>

                <View className="mb-3">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Target Amount (₨)</Text>
                  <TextInput
                    value={targetInput}
                    onChangeText={setTargetInput}
                    keyboardType="numeric"
                    placeholder="e.g. 500000"
                    className="border border-gray-300 rounded-lg px-3 py-2"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-1">Commission Rate (%)</Text>
                  <TextInput
                    value={rateInput}
                    onChangeText={setRateInput}
                    keyboardType="numeric"
                    placeholder="e.g. 10"
                    className="border border-gray-300 rounded-lg px-3 py-2"
                  />
                  <Text className="text-xs text-gray-400 mt-1">
                    Commission rate applies across all periods
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={saveSettings}
                  className="bg-[#14b8a6] rounded-lg py-3 items-center"
                  activeOpacity={0.7}
                >
                  <Text className="text-white font-semibold">Save Settings</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
