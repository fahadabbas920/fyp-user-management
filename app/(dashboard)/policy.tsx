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
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { policySchema, type PolicyFormValues } from '@/lib/schema';
import { Policy, PolicyWithClient } from '@/types';
import  SideDrawer  from '@/components/side-drawer';
import { PolicyList } from '@/components/policy-list';
import { PolicyForm } from '@/components/policy-form';

export default function PolicyScreen() {
  const [policies, setPolicies] = useState<PolicyWithClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PolicyFormValues>({
    resolver: zodResolver(policySchema),
    defaultValues: {
      client_id: '',
      policy_number: '',
      policy_type: '',
      premium_amount: '',
      coverage_amount: '',
      due_date: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      status: 'active',
      notes: '',
    },
  });

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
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
        .from('policies')
        .select(
          `
          *,
          clients (
            full_name,
            phone
          )
        `
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData: PolicyWithClient[] = data.map((policy: any) => ({
        ...policy,
        client_name: policy.clients?.full_name || 'Unknown',
        client_phone: policy.clients?.phone || '',
      }));

      setPolicies(formattedData);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch policies');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPolicies();
  };

  const handleAddPolicy = () => {
    setEditingPolicy(null);
    reset({
      client_id: '',
      policy_number: '',
      policy_type: '',
      premium_amount: '',
      coverage_amount: '',
      due_date: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      status: 'active',
      notes: '',
    });
    setIsDrawerOpen(true);
  };

  const handleEditPolicy = (policy: Policy) => {
    setEditingPolicy(policy);
    reset({
      client_id: String(policy.client_id),
      policy_number: policy.policy_number,
      policy_type: policy.policy_type,
      premium_amount: policy.premium_amount.toString(),
      coverage_amount: policy.coverage_amount?.toString() || '',
      due_date: policy.due_date,
      start_date: policy.start_date,
      end_date: policy.end_date || '',
      status: policy.status,
      notes: policy.notes || '',
    });
    setIsDrawerOpen(true);
  };

  const handleDeletePolicy = (policy: Policy) => {
    Alert.alert('Delete Policy', `Are you sure you want to delete policy ${policy.policy_number}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('policies').delete().eq('id', policy.id);

            if (error) throw error;

            Alert.alert('Success', 'Policy deleted successfully');
            fetchPolicies();
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete policy');
          }
        },
      },
    ]);
  };

  const onSubmit = async (data: PolicyFormValues) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const policyData = {
        client_id: String(data.client_id),
        user_id: String(user.id),
        policy_number: data.policy_number,
        policy_type: data.policy_type,
        premium_amount: parseFloat(data.premium_amount),
        coverage_amount: data.coverage_amount ? parseFloat(data.coverage_amount) : null,
        due_date: data.due_date,
        start_date: data.start_date,
        end_date: data.end_date || null,
        status: data.status,
        notes: data.notes || null,
      };

      if (editingPolicy) {
        const { error } = await supabase
          .from('policies')
          .update(policyData)
          .eq('id', editingPolicy.id);

        if (error) throw error;
        Alert.alert('Success', 'Policy updated successfully');
      } else {
        const { error } = await supabase.from('policies').insert(policyData);

        if (error) throw error;
        Alert.alert('Success', 'Policy created successfully');
      }

      setIsDrawerOpen(false);
      fetchPolicies();
      reset();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save policy');
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-6">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-white text-2xl font-bold">Policies</Text>
            <Text className="text-white/80 text-sm mt-1">
              {policies.length} {policies.length === 1 ? 'policy' : 'policies'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleAddPolicy}
            className="bg-[#2dd4bf] rounded-full p-3"
            activeOpacity={0.7}
          >
            <Plus size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Policy List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#14b8a6" />
        </View>
      ) : policies.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-gray-400 text-lg text-center">No policies found</Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Tap the + button to add your first policy
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <PolicyList
            policies={policies}
            onEdit={handleEditPolicy}
            onDelete={handleDeletePolicy}
          />
        </ScrollView>
      )}

      {/* Add/Edit Drawer */}
      <SideDrawer
        visible={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingPolicy ? 'Edit Policy' : 'Add New Policy'}
        onSave={handleSubmit(onSubmit)}
        loading={isSubmitting}
      >
        <PolicyForm control={control} errors={errors} />
      </SideDrawer>
    </View>
  );
}
