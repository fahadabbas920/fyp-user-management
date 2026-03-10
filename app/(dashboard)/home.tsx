import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Share,
  Alert,
} from 'react-native';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  Users,
  FileText,
  DollarSign,
  CheckSquare,
  Bell,
  TrendingUp,
  AlertCircle,
} from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { DashboardStats, UpcomingDueDate } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [upcomingDues, setUpcomingDues] = useState<UpcomingDueDate[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ label: string; amount: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();

    // Set up realtime subscriptions for automatic updates
    const setupRealtimeSubscriptions = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Subscribe to changes in clients, policies, payments, and tasks tables
      const channel = supabase
        .channel('dashboard-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'clients',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            console.log('Clients updated, refreshing dashboard');
            fetchDashboardData();
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'policies',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            console.log('Policies updated, refreshing dashboard');
            fetchDashboardData();
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'payments',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            console.log('Payments updated, refreshing dashboard');
            fetchDashboardData();
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'tasks',
            filter: `user_id=eq.${user.id}`,
          },
          () => {
            console.log('Tasks updated, refreshing dashboard');
            fetchDashboardData();
          }
        )
        .subscribe();

      return channel;
    };

    let channelRef: any = null;

    setupRealtimeSubscriptions().then((channel) => {
      channelRef = channel;
    });

    // Cleanup subscription on unmount
    return () => {
      if (channelRef) {
        supabase.removeChannel(channelRef);
      }
    };
  }, []);

  const fetchMonthlyData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const now = new Date();
      const months: { label: string; amount: number }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = subMonths(now, i);
        const { data } = await supabase
          .from('payments')
          .select('amount')
          .eq('user_id', user.id)
          .in('status', ['collected', 'deposited'])
          .gte('payment_date', startOfMonth(d).toISOString())
          .lte('payment_date', endOfMonth(d).toISOString());
        months.push({ label: format(d, 'MMM'), amount: (data || []).reduce((s, p) => s + (p.amount || 0), 0) });
      }
      setMonthlyData(months);
    } catch (e) {
      console.error('Error fetching monthly data:', e);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Fetch dashboard stats - always calculate manually for safety
      await calculateManualStats(user.id);
      await fetchMonthlyData();

      // Fetch upcoming due dates - with error handling
      try {
        const { data: duesData, error: duesError } = await supabase.rpc(
          'get_upcoming_due_dates',
          { days_ahead: 30 }
        );

        if (!duesError && duesData) {
          setUpcomingDues(duesData || []);
        } else {
          setUpcomingDues([]);
        }
      } catch (e) {
        // Function might not exist yet, that's okay
        console.log('Upcoming dues function not available yet');
        setUpcomingDues([]);
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateManualStats = async (userId: string) => {
    try {
      // Count clients
      const { count: clientsCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Count policies - with error handling
      let policiesCount = 0;
      let activePoliciesCount = 0;
      try {
        const { count } = await supabase
          .from('policies')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);
        policiesCount = count || 0;

        const { count: activeCount } = await supabase
          .from('policies')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'active');
        activePoliciesCount = activeCount || 0;
      } catch (e) {
        console.log('Policies table not yet created');
      }

      // Count payments - with error handling
      let paymentsCount = 0;
      try {
        const { count } = await supabase
          .from('payments')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);
        paymentsCount = count || 0;
      } catch (e) {
        console.log('Payments table not yet created');
      }

      // Sum collected and deposited payments - with error handling
      let totalCollected = 0;
      let totalDeposited = 0;
      try {
        const { data: collectedData } = await supabase
          .from('payments')
          .select('amount')
          .eq('user_id', userId)
          .eq('status', 'collected');

        totalCollected = (collectedData || []).reduce((sum, p) => sum + (p?.amount || 0), 0);

        const { data: depositedData } = await supabase
          .from('payments')
          .select('amount')
          .eq('user_id', userId)
          .eq('status', 'deposited');

        totalDeposited = (depositedData || []).reduce((sum, p) => sum + (p?.amount || 0), 0);
      } catch (e) {
        console.log('Payments table not yet created');
      }

      // Count tasks - with error handling
      let pendingTasksCount = 0;
      let urgentTasksCount = 0;
      try {
        const { count: pending } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'pending');
        pendingTasksCount = pending || 0;

        const { count: urgent } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('priority', 'urgent')
          .neq('status', 'completed');
        urgentTasksCount = urgent || 0;
      } catch (e) {
        console.log('Tasks table not yet created');
      }

      setStats({
        total_clients: clientsCount || 0,
        total_policies: policiesCount || 0,
        active_policies: activePoliciesCount || 0,
        total_payments: paymentsCount || 0,
        total_collected: totalCollected,
        total_deposited: totalDeposited,
        pending_tasks: pendingTasksCount || 0,
        urgent_tasks: urgentTasksCount || 0,
      });
    } catch (error) {
      console.error('Error calculating manual stats:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleExportReport = async () => {
    try {
      const topMonths = [...monthlyData]
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 3)
        .map(m => `  ${m.label}: ${formatCurrency(m.amount)}`)
        .join('\n');
      const reportText = `InsuraSync – Performance Report
Generated: ${format(new Date(), 'dd MMM yyyy')}
================================

OVERVIEW
Total Clients:   ${stats?.total_clients || 0}
Active Policies: ${stats?.active_policies || 0}
Total Policies:  ${stats?.total_policies || 0}

FINANCIALS
Collected: ${formatCurrency(stats?.total_collected || 0)}
Deposited: ${formatCurrency(stats?.total_deposited || 0)}
Payments:  ${stats?.total_payments || 0}

TASKS
Pending: ${stats?.pending_tasks || 0}  |  Urgent: ${stats?.urgent_tasks || 0}

TOP 3 MONTHS (Last 6 Months)
${topMonths || '  No data available'}

================================
InsuraSync – Insurance Management`;
      await Share.share({ message: reportText, title: 'InsuraSync Report' });
    } catch (error: any) {
      Alert.alert('Error', 'Failed to export report');
    }
  };

  const formatCurrency = (amount: number) => {
    return `₨${amount.toLocaleString('en-PK')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    });
  };

  if (loading && !stats) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#14b8a6" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-8">
        <Text className="text-white text-2xl font-bold">Dashboard</Text>
        <Text className="text-white/80 text-sm mt-1">Welcome back! Here's your overview</Text>
      </View>

      {/* Stats Grid */}
      <View className="px-4 -mt-4">
        <View className="flex-row flex-wrap gap-3">
          {/* Total Clients */}
          <TouchableOpacity
            onPress={() => router.push('/client')}
            className="bg-white rounded-lg p-4 flex-1 min-w-[45%] border border-gray-100"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between mb-2">
              <Users size={24} color="#14b8a6" />
              <Text className="text-2xl font-bold text-gray-800">{stats?.total_clients || 0}</Text>
            </View>
            <Text className="text-gray-600 text-sm">Total Clients</Text>
          </TouchableOpacity>

          {/* Active Policies */}
          <TouchableOpacity
            onPress={() => router.push('/policy')}
            className="bg-white rounded-lg p-4 flex-1 min-w-[45%] border border-gray-100"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between mb-2">
              <FileText size={24} color="#0d9488" />
              <Text className="text-2xl font-bold text-gray-800">
                {stats?.active_policies || 0}
              </Text>
            </View>
            <Text className="text-gray-600 text-sm">Active Policies</Text>
          </TouchableOpacity>

          {/* Total Collected */}
          <TouchableOpacity
            onPress={() => router.push('/payment')}
            className="bg-white rounded-lg p-4 flex-1 min-w-[45%] border border-gray-100"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between mb-2">
              <DollarSign size={24} color="#2dd4bf" />
              <View>
                <Text className="text-lg font-bold text-gray-800">
                  {formatCurrency(stats?.total_collected || 0)}
                </Text>
              </View>
            </View>
            <Text className="text-gray-600 text-sm">Collected</Text>
          </TouchableOpacity>

          {/* Pending Tasks */}
          <TouchableOpacity
            onPress={() => router.push('/task')}
            className="bg-white rounded-lg p-4 flex-1 min-w-[45%] border border-gray-100"
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-between mb-2">
              <CheckSquare size={24} color="#5eead4" />
              <Text className="text-2xl font-bold text-gray-800">{stats?.pending_tasks || 0}</Text>
            </View>
            <Text className="text-gray-600 text-sm">Pending Tasks</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Urgent Tasks Alert */}
      {stats && stats.urgent_tasks > 0 && (
        <View className="mx-4 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <View className="flex-row items-center">
            <AlertCircle size={20} color="#dc2626" />
            <Text className="text-red-700 font-semibold ml-2">
              You have {stats.urgent_tasks} urgent {stats.urgent_tasks === 1 ? 'task' : 'tasks'}!
            </Text>
          </View>
        </View>
      )}

      {/* Upcoming Due Dates */}
      <View className="mx-4 mt-6 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg font-bold text-gray-800">Upcoming Due Dates</Text>
          <TouchableOpacity onPress={() => router.push('/reminder')}>
            <Bell size={20} color="#14b8a6" />
          </TouchableOpacity>
        </View>

        {upcomingDues.length === 0 ? (
          <View className="bg-white rounded-lg p-6 items-center">
            <TrendingUp size={48} color="#d1d5db" />
            <Text className="text-gray-400 mt-2">No upcoming payments</Text>
          </View>
        ) : (
          <View className="bg-white rounded-lg overflow-hidden border border-gray-100">
            {upcomingDues.slice(0, 5).map((due) => (
              <TouchableOpacity
                key={due.policy_id}
                onPress={() => router.push('/payment')}
                className="flex-row items-center justify-between p-4 border-b border-gray-100 active:bg-gray-50"
                activeOpacity={0.7}
              >
                <View className="flex-1">
                  <Text className="font-semibold text-gray-800">{due.client_name}</Text>
                  <Text className="text-sm text-gray-600">{due.policy_number}</Text>
                </View>
                <View className="items-end">
                  <Text className="font-bold text-[#14b8a6]">
                    {formatCurrency(due.premium_amount)}
                  </Text>
                  <Text
                    className={`text-sm ${
                      due.days_until_due <= 7
                        ? 'text-red-600'
                        : due.days_until_due <= 14
                        ? 'text-orange-600'
                        : 'text-gray-600'
                    }`}
                  >
                    {formatDate(due.due_date)} ({due.days_until_due}d)
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View className="mx-4 mb-6">
        <Text className="text-lg font-bold text-gray-800 mb-3">Quick Actions</Text>
        <View className="flex-row gap-3 mb-3">
          <TouchableOpacity
            onPress={() => router.push('/client')}
            className="flex-1 bg-[#14b8a6] rounded-lg p-4 items-center"
            activeOpacity={0.7}
          >
            <Users size={24} color="#fff" />
            <Text className="text-white font-medium mt-2">Add Client</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/payment')}
            className="flex-1 bg-[#2dd4bf] rounded-lg p-4 items-center"
            activeOpacity={0.7}
          >
            <DollarSign size={24} color="#fff" />
            <Text className="text-white font-medium mt-2">Record Payment</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={handleExportReport}
          className="bg-white border border-[#14b8a6] rounded-lg p-4 flex-row items-center justify-center"
          activeOpacity={0.7}
        >
          <TrendingUp size={20} color="#14b8a6" />
          <Text className="text-[#14b8a6] font-semibold ml-2">Export Report</Text>
        </TouchableOpacity>
      </View>

      {/* Monthly Collections Chart */}
      <View className="mx-4 mb-6">
        <Text className="text-lg font-bold text-gray-800 mb-3">Monthly Collections</Text>
        <View className="bg-white rounded-lg p-4 border border-gray-100">
          {monthlyData.length > 0 && monthlyData.some(m => m.amount > 0) ? (
            (() => {
              const max = Math.max(...monthlyData.map(m => m.amount), 1);
              return monthlyData.map((m, i) => (
                <View key={i} className="mb-3">
                  <View className="flex-row justify-between mb-1">
                    <Text className="text-sm font-medium text-gray-600 w-10">{m.label}</Text>
                    <Text className="text-xs text-gray-500">
                      {m.amount > 0 ? formatCurrency(m.amount) : '—'}
                    </Text>
                  </View>
                  <View className="bg-gray-100 rounded-full h-3">
                    <View
                      className="bg-[#14b8a6] h-3 rounded-full"
                      style={{ width: `${Math.max((m.amount / max) * 100, m.amount > 0 ? 2 : 0)}%` }}
                    />
                  </View>
                </View>
              ));
            })()
          ) : (
            <Text className="text-gray-400 text-center py-4">No payment data yet</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
