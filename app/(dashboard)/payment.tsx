import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { paymentSchema, type PaymentFormValues } from '@/lib/schema';
import { Payment, PaymentWithDetails } from '@/types';
import  SideDrawer  from '@/components/side-drawer';
import { PaymentList } from '@/components/payment-list';
import { PaymentForm } from '@/components/payment-form-minimal';

export default function PaymentScreen() {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const getTodayDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${year}-${month}-${day}`;
  };

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      policy_id: '',
      client_id: '',
      amount: '',
      payment_date: getTodayDate(),
      payment_method: undefined,
      transaction_reference: '',
      status: 'collected',
      notes: '',
    },
  });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const { data, error } = await supabase
        .from('payments')
        .select(
          `
          *,
          policies (
            policy_number,
            premium_amount
          ),
          clients (
            full_name
          )
        `
        )
        .eq('user_id', user.id)
        .order('payment_date', { ascending: false });

      if (error) throw error;

      const formattedData: PaymentWithDetails[] = (data || []).map((payment: any) => ({
        ...payment,
        policy_number: payment?.policies?.policy_number || 'Unknown',
        client_name: payment?.clients?.full_name || 'Unknown',
        premium_amount: payment?.policies?.premium_amount || 0,
      }));

      setPayments(formattedData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  const handleAddPayment = () => {
    setEditingPayment(null);
    reset({
      policy_id: '',
      client_id: '',
      amount: '',
      payment_date: getTodayDate(),
      payment_method: undefined,
      transaction_reference: '',
      status: 'collected',
      notes: '',
    });
    setIsDrawerOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment);
    reset({
      policy_id: payment.policy_id?.toString() || '',
      client_id: payment.client_id?.toString() || '',
      amount: payment.amount.toString(),
      payment_date: payment.payment_date,
      payment_method: payment.payment_method,
      transaction_reference: payment.transaction_reference || '',
      status: payment.status,
      notes: payment.notes || '',
    });
    setIsDrawerOpen(true);
  };

  const handleDeletePayment = (payment: Payment) => {
    Alert.alert('Delete Payment', 'Are you sure you want to delete this payment record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('payments').delete().eq('id', payment.id);

            if (error) throw error;

            Alert.alert('Success', 'Payment deleted successfully');
            fetchPayments();
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete payment');
          }
        },
      },
    ]);
  };

  const onSubmit = async (data: PaymentFormValues) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const paymentData = {
        policy_id: parseInt(data.policy_id),
        client_id: parseInt(data.client_id),
        user_id: user.id,
        amount: parseFloat(data.amount),
        payment_date: data.payment_date,
        payment_method: !data.payment_method ? null : data.payment_method,
        transaction_reference: data.transaction_reference || null,
        status: data.status || 'collected',
        notes: data.notes || null,
      };

      if (editingPayment) {
        const { error } = await supabase
          .from('payments')
          .update(paymentData)
          .eq('id', editingPayment.id);

        if (error) throw error;
        Alert.alert('Success', 'Payment updated successfully');
      } else {
        const { error } = await supabase.from('payments').insert(paymentData);

        if (error) throw error;
        Alert.alert('Success', 'Payment recorded successfully');
      }

      setIsDrawerOpen(false);
      fetchPayments();
      reset();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save payment');
    }
  };

  const totalCollected = payments
    .filter((p) => p.status === 'collected' || p.status === 'deposited')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-6">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-white text-2xl font-bold">Payments</Text>
            <Text className="text-white/80 text-sm mt-1">
              {payments.length} {payments.length === 1 ? 'payment' : 'payments'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleAddPayment}
            className="bg-[#2dd4bf] rounded-full p-3"
            activeOpacity={0.7}
          >
            <Plus size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View className="flex-row gap-3">
          <View className="flex-1 bg-white/10 rounded-lg p-3">
            <Text className="text-white/70 text-xs">Total Collected</Text>
            <Text className="text-white text-lg font-bold">
              ₨{totalCollected.toLocaleString('en-PK')}
            </Text>
          </View>
          <View className="flex-1 bg-white/10 rounded-lg p-3">
            <Text className="text-white/70 text-xs">Pending</Text>
            <Text className="text-white text-lg font-bold">
              ₨{pendingAmount.toLocaleString('en-PK')}
            </Text>
          </View>
        </View>
      </View>

      {/* Payment List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#14b8a6" />
        </View>
      ) : payments.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-gray-400 text-lg text-center">No payments found</Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Tap the + button to record your first payment
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <PaymentList
            payments={payments}
            onEdit={handleEditPayment}
            onDelete={handleDeletePayment}
          />
        </ScrollView>
      )}

      {/* Add/Edit Drawer */}
      <SideDrawer
        visible={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingPayment ? 'Edit Payment' : 'Record New Payment'}
        onSave={handleSubmit(onSubmit)}
        loading={isSubmitting}
      >
        <PaymentForm control={control} errors={errors} setValue={setValue} />
      </SideDrawer>
    </View>
  );
}
