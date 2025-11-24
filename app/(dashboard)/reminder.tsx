import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Bell, Calendar, FileText, CheckSquare } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

interface Reminder {
  id: string;
  reminder_date: string;
  type: string;
  title: string;
  message?: string;
  status: string;
}

export default function ReminderScreen() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Try to get reminders from reminders table
      const { data: remindersData, error: remindersError } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', user.id)
        .order('reminder_date', { ascending: true });

      if (!remindersError && remindersData && remindersData.length > 0) {
        setReminders(remindersData);
      } else {
        // If no reminders table or empty, try to get upcoming due dates
        try {
          const { data: duesData, error: duesError } = await supabase.rpc(
            'get_upcoming_due_dates',
            { days_ahead: 30 }
          );

          if (!duesError && duesData) {
            // Convert upcoming dues to reminder format
            const formattedReminders = duesData.map((due: any) => ({
              id: `policy-${due.policy_id}`,
              reminder_date: due.due_date,
              type: 'payment',
              title: `Payment Due: ${due.client_name}`,
              message: `Policy ${due.policy_number} - ₨${due.premium_amount?.toLocaleString()}`,
              status: due.days_until_due <= 7 ? 'urgent' : 'pending',
            }));
            setReminders(formattedReminders);
          } else {
            setReminders([]);
          }
        } catch (e) {
          console.log('Upcoming dues function not available');
          setReminders([]);
        }
      }
    } catch (error) {
      console.error('Error fetching reminders:', error);
      setReminders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReminders();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'payment':
        return <FileText size={20} color="#3a5e96" />;
      case 'task':
        return <CheckSquare size={20} color="#8b5cf6" />;
      default:
        return <Bell size={20} color="#f59e0b" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#14b8a6" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-6">
        <Text className="text-white text-2xl font-bold">Reminders</Text>
        <Text className="text-white/80 text-sm mt-1">
          {reminders.length} {reminders.length === 1 ? 'reminder' : 'reminders'}
        </Text>
      </View>

      {reminders.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Bell size={64} color="#d1d5db" />
          <Text className="text-gray-400 text-lg text-center mt-4">No reminders yet</Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Reminders will be automatically created for upcoming policy due dates
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View className="px-4 py-2">
            {reminders.map((reminder) => (
              <View key={reminder.id} className="bg-white rounded-lg p-4 mb-3 border border-gray-200">
                <View className="flex-row items-start gap-3">
                  <View className="mt-1">{getTypeIcon(reminder.type)}</View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-800 mb-1">{reminder.title}</Text>
                    {reminder.message && (
                      <Text className="text-sm text-gray-600 mb-2">{reminder.message}</Text>
                    )}
                    <View className="flex-row items-center">
                      <Calendar size={14} color="#6B7280" />
                      <Text className="text-xs text-gray-500 ml-1">
                        {formatDate(reminder.reminder_date)}
                      </Text>
                    </View>
                  </View>
                  <View className={`px-2 py-1 rounded-full ${
                    reminder.status === 'urgent' ? 'bg-red-100' :
                    reminder.status === 'pending' ? 'bg-yellow-100' :
                    reminder.status === 'completed' ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <Text className={`text-xs font-medium ${
                      reminder.status === 'urgent' ? 'text-red-700' :
                      reminder.status === 'pending' ? 'text-yellow-700' :
                      reminder.status === 'completed' ? 'text-green-700' : 'text-gray-700'
                    }`}>
                      {reminder.status}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
