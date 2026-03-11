import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Linking,
  TextInput,
} from 'react-native';
import { Bell, Calendar, FileText, CheckSquare, Zap, Plus } from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '@/lib/supabase';
import { reminderSchema, type ReminderFormValues } from '@/lib/schema';
import SideDrawer from '@/components/side-drawer';

interface Reminder {
  id: string;
  reminder_date: string;
  type: string;
  title: string;
  message?: string;
  status: string;
  client_phone?: string;
  client_email?: string;
  client_name?: string;
}

export default function ReminderScreen() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      reminder_date: new Date().toISOString().split('T')[0],
      type: 'meeting',
      title: '',
      message: '',
    },
  });

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: remindersData, error: remindersError } = await supabase
        .from('reminders')
        .select('*, clients(full_name, phone, email)')
        .eq('user_id', user.id)
        .order('reminder_date', { ascending: true });

      if (!remindersError && remindersData && remindersData.length > 0) {
        setReminders(remindersData.map((r: any) => ({
          ...r,
          client_name: r.clients?.full_name,
          client_phone: r.clients?.phone ? String(r.clients.phone) : undefined,
          client_email: r.clients?.email,
        })));
      } else {
        // Fallback: get upcoming due dates from RPC
        try {
          const { data: duesData, error: duesError } = await supabase.rpc(
            'get_upcoming_due_dates',
            { days_ahead: 30 }
          );
          if (!duesError && duesData) {
            const formattedReminders = duesData.map((due: any) => ({
              id: `policy-${due.policy_id}`,
              reminder_date: due.due_date,
              type: 'payment',
              title: `Payment Due: ${due.client_name}`,
              message: `Policy ${due.policy_number} - ₨${due.premium_amount?.toLocaleString()}`,
              status: due.days_until_due <= 7 ? 'urgent' : 'pending',
              client_name: due.client_name,
            }));
            setReminders(formattedReminders);
          } else {
            setReminders([]);
          }
        } catch (e) {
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

  const handleGenerateAutoReminders = async () => {
    try {
      const { data, error } = await supabase.rpc('create_payment_reminders');
      if (error) throw error;
      const count = data as number;
      Alert.alert(
        'Auto-Reminders Generated',
        count > 0
          ? `${count} new reminder${count === 1 ? '' : 's'} created for upcoming policy due dates.`
          : 'No new reminders needed. All upcoming policies already have reminders.'
      );
      fetchReminders();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to generate reminders');
    }
  };

  const handleNotifyFromReminder = (reminder: Reminder) => {
    const smsBody = `${reminder.title}. ${reminder.message || ''} - InsuraSync`.trim();
    const emailSubject = reminder.title;
    const emailBody = `${reminder.title}\n\n${reminder.message || ''}\n\nDate: ${formatDate(reminder.reminder_date)}\n\n- InsuraSync`;

    const options: { text: string; onPress: () => void }[] = [];
    if (reminder.client_phone) {
      options.push({ text: 'Send SMS', onPress: () => Linking.openURL(`sms:${reminder.client_phone}?body=${encodeURIComponent(smsBody)}`) });
    }
    if (reminder.client_email) {
      options.push({ text: 'Send Email', onPress: () => Linking.openURL(`mailto:${reminder.client_email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`) });
    }
    if (options.length === 0) {
      Alert.alert('No Contact Info', 'No client contact info linked to this reminder.');
      return;
    }
    Alert.alert('Notify Client', `Send alert to ${reminder.client_name || 'client'}?`, [
      ...options,
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const onSaveReminder = async (data: ReminderFormValues) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from('reminders').insert({
        user_id: user.id,
        reminder_date: data.reminder_date,
        type: data.type,
        title: data.title,
        message: data.message || null,
        client_id: data.client_id ? parseInt(data.client_id) : null,
        status: 'pending',
        notification_sent: false,
      });
      if (error) { Alert.alert('Error', error.message); return; }
      setIsDrawerOpen(false);
      reset();
      fetchReminders();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to save reminder');
    }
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
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-white text-2xl font-bold">Reminders</Text>
            <Text className="text-white/80 text-sm mt-1">
              {reminders.length} {reminders.length === 1 ? 'reminder' : 'reminders'}
            </Text>
          </View>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={handleGenerateAutoReminders}
              className="bg-white/20 rounded-full p-2"
              activeOpacity={0.7}
            >
              <Zap size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { reset(); setIsDrawerOpen(true); }}
              className="bg-white/20 rounded-full p-2"
              activeOpacity={0.7}
            >
              <Plus size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {reminders.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Bell size={64} color="#d1d5db" />
          <Text className="text-gray-400 text-lg text-center mt-4">No reminders yet</Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Tap ⚡ to auto-generate reminders for upcoming due dates, or + to add one manually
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

                    {/* Notify Client button — shown when contact info available */}
                    {(reminder.client_phone || reminder.client_email) && (
                      <TouchableOpacity
                        onPress={() => handleNotifyFromReminder(reminder)}
                        className="flex-row items-center mt-2 pt-2 border-t border-gray-100"
                        activeOpacity={0.7}
                      >
                        <Bell size={14} color="#14b8a6" />
                        <Text className="text-xs text-[#14b8a6] font-medium ml-1">
                          Notify {reminder.client_name || 'Client'}
                        </Text>
                      </TouchableOpacity>
                    )}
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

      {/* Add Reminder Drawer */}
      <SideDrawer
        visible={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Add Reminder"
        onSave={handleSubmit(onSaveReminder)}
        loading={isSubmitting}
      >
        <View className="gap-4">
          {/* Title */}
          <Controller control={control} name="title" render={({ field: { onChange, value } }) => (
            <View>
              <Text className="font-medium mb-1">Title</Text>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Meeting with Ahmed"
                className="border border-gray-300 rounded-lg px-3 py-2"
              />
              {errors.title && <Text className="text-red-500 text-sm mt-1">{errors.title.message}</Text>}
            </View>
          )} />

          {/* Type */}
          <Controller control={control} name="type" render={({ field: { onChange, value } }) => (
            <View>
              <Text className="font-medium mb-1">Type</Text>
              <View className="border border-gray-300 rounded-lg overflow-hidden">
                <Picker selectedValue={value} onValueChange={onChange}>
                  <Picker.Item label="Meeting" value="meeting" />
                  <Picker.Item label="Follow Up" value="follow_up" />
                  <Picker.Item label="Payment Reminder" value="payment" />
                  <Picker.Item label="Policy Renewal" value="policy_renewal" />
                  <Picker.Item label="Other" value="other" />
                </Picker>
              </View>
            </View>
          )} />

          {/* Date */}
          <Controller control={control} name="reminder_date" render={({ field: { onChange, value } }) => (
            <View>
              <Text className="font-medium mb-1">Date (YYYY-MM-DD)</Text>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="2026-03-15"
                className="border border-gray-300 rounded-lg px-3 py-2"
                keyboardType="numeric"
                maxLength={10}
              />
              {errors.reminder_date && <Text className="text-red-500 text-sm mt-1">{errors.reminder_date.message}</Text>}
            </View>
          )} />

          {/* Notes */}
          <Controller control={control} name="message" render={({ field: { onChange, value } }) => (
            <View>
              <Text className="font-medium mb-1">Notes (Optional)</Text>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Additional details..."
                className="border border-gray-300 rounded-lg px-3 py-2 h-20"
                multiline
                textAlignVertical="top"
              />
            </View>
          )} />
        </View>
      </SideDrawer>
    </View>
  );
}
