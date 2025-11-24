import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Controller, Control, FieldErrors, UseFormSetValue } from 'react-hook-form';
import { Picker } from '@react-native-picker/picker';
import { PaymentFormValues } from '@/lib/schema';
import { Client, PolicyWithClient } from '@/types';
import { supabase } from '@/lib/supabase';

interface PaymentFormProps {
  control: Control<PaymentFormValues>;
  errors: FieldErrors<PaymentFormValues>;
  setValue: UseFormSetValue<PaymentFormValues>;
}

export function PaymentForm({ control, errors, setValue }: PaymentFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [policies, setPolicies] = useState<PolicyWithClient[]>([]);
  const [filteredPolicies, setFilteredPolicies] = useState<PolicyWithClient[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [showClientList, setShowClientList] = useState(false);
  const [showPolicyList, setShowPolicyList] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      const clientPolicies = (policies || []).filter((p) => p?.client_id?.toString() === selectedClientId);
      setFilteredPolicies(clientPolicies);
    } else {
      setFilteredPolicies([]);
    }
  }, [selectedClientId, policies]);

  const fetchData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', user.id)
        .order('full_name', { ascending: true });

      if (clientsError) throw clientsError;

      // Fetch policies with client info
      const { data: policiesData, error: policiesError } = await supabase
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
        .eq('status', 'active')
        .order('policy_number', { ascending: true});

      if (policiesError) throw policiesError;

      const formattedPolicies: PolicyWithClient[] = (policiesData || []).map((policy: any) => ({
        ...policy,
        client_name: policy?.clients?.full_name || 'Unknown',
        client_phone: policy?.clients?.phone || '',
      }));

      setClients(clientsData || []);
      setPolicies(formattedPolicies);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleClientSelect = (client: Client, onChange: (value: string) => void) => {
    onChange(client.id.toString());
    setSelectedClientId(client.id.toString());
    setShowClientList(false);
    setValue('policy_id', ''); // Reset policy when client changes
  };

  const handlePolicySelect = (policy: PolicyWithClient, onChange: (value: string) => void) => {
    onChange(policy.id.toString());
    setValue('policy_id', policy.id.toString());
    setValue('client_id', policy.client_id.toString());
    setValue('amount', policy.premium_amount.toString());
    setShowPolicyList(false);
  };

  return (
    <ScrollView className="flex-1">
      {/* Client Selection */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Select Client <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="client_id"
          render={({ field: { onChange, value } }) => {
            const selectedClient = clients.find((c) => c?.id?.toString() === value);
            return (
              <View>
                <TouchableOpacity
                  onPress={() => setShowClientList(!showClientList)}
                  className="border border-gray-300 rounded-lg px-4 py-3 bg-white flex-row items-center justify-between"
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  <Text className={selectedClient ? 'text-gray-900 flex-1' : 'text-gray-400 flex-1'}>
                    {selectedClient
                      ? `${selectedClient.full_name} - ${selectedClient.phone}`
                      : loading ? 'Loading clients...' : 'Tap to select a client'}
                  </Text>
                  <Text className="text-gray-400 text-lg">▼</Text>
                </TouchableOpacity>
                {showClientList && (clients || []).length > 0 && (
                  <View className="border border-gray-300 rounded-lg mt-2 bg-white max-h-60">
                    <Text className="px-4 py-2 bg-gray-100 font-semibold text-gray-700 border-b border-gray-200">
                      Select Client ({clients.length})
                    </Text>
                    {clients.map((client, index) => (
                      <TouchableOpacity
                        key={client?.id}
                        className={`px-4 py-3 ${index !== clients.length - 1 ? 'border-b border-gray-200' : ''} active:bg-blue-50`}
                        onPress={() => handleClientSelect(client, onChange)}
                        activeOpacity={0.7}
                      >
                        <Text className="text-gray-900 font-semibold">{client?.full_name || 'Unknown'}</Text>
                        <Text className="text-gray-500 text-sm mt-1">Phone: {client?.phone || 'N/A'}</Text>
                        {client?.email && <Text className="text-gray-400 text-xs mt-0.5">{client.email}</Text>}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                {showClientList && (clients || []).length === 0 && !loading && (
                  <View className="border border-gray-300 rounded-lg mt-2 bg-white p-4">
                    <Text className="text-gray-500 text-center">No clients found. Please add a client first.</Text>
                  </View>
                )}
              </View>
            );
          }}
        />
        {errors.client_id && (
          <Text className="text-red-500 text-sm mt-1">{errors.client_id.message}</Text>
        )}
      </View>

      {/* Policy Selection */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Select Policy <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="policy_id"
          render={({ field: { onChange, value } }) => {
            const selectedPolicy = filteredPolicies.find((p) => p?.id?.toString() === value);
            return (
              <View>
                <TouchableOpacity
                  onPress={() => setShowPolicyList(!showPolicyList)}
                  className={`border rounded-lg px-4 py-3 bg-white flex-row items-center justify-between ${!selectedClientId ? 'border-gray-200 bg-gray-50' : 'border-gray-300'}`}
                  disabled={loading || !selectedClientId}
                  activeOpacity={0.7}
                >
                  <Text className={selectedPolicy ? 'text-gray-900 flex-1' : !selectedClientId ? 'text-gray-300 flex-1' : 'text-gray-400 flex-1'}>
                    {selectedPolicy
                      ? `${selectedPolicy.policy_number} - ${selectedPolicy.policy_type}`
                      : !selectedClientId ? 'First select a client' : 'Tap to select a policy'}
                  </Text>
                  {selectedClientId && <Text className="text-gray-400 text-lg">▼</Text>}
                </TouchableOpacity>
                {showPolicyList && (filteredPolicies || []).length > 0 && (
                  <View className="border border-gray-300 rounded-lg mt-2 bg-white max-h-60">
                    <Text className="px-4 py-2 bg-gray-100 font-semibold text-gray-700 border-b border-gray-200">
                      Select Policy ({filteredPolicies.length} available)
                    </Text>
                    {filteredPolicies.map((policy, index) => (
                      <TouchableOpacity
                        key={policy?.id}
                        className={`px-4 py-3 ${index !== filteredPolicies.length - 1 ? 'border-b border-gray-200' : ''} active:bg-blue-50`}
                        onPress={() => handlePolicySelect(policy, onChange)}
                        activeOpacity={0.7}
                      >
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <Text className="text-gray-900 font-semibold">{policy?.policy_number || 'Unknown'}</Text>
                            <Text className="text-gray-600 text-sm mt-1">{policy?.policy_type || ''}</Text>
                          </View>
                          <View className="bg-green-100 px-3 py-1 rounded-full">
                            <Text className="text-green-700 font-semibold">₨{policy?.premium_amount?.toLocaleString() || 0}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
        />
        {errors.policy_id && (
          <Text className="text-red-500 text-sm mt-1">{errors.policy_id.message}</Text>
        )}
        {selectedClientId && (filteredPolicies || []).length === 0 && !loading && (
          <Text className="text-orange-600 text-sm mt-1">
            No active policies found for this client
          </Text>
        )}
      </View>

      {/* Amount */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Amount <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="0.00"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              keyboardType="decimal-pad"
            />
          )}
        />
        {errors.amount && (
          <Text className="text-red-500 text-sm mt-1">{errors.amount.message}</Text>
        )}
      </View>

      {/* Payment Date */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Payment Date <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="payment_date"
          render={({ field: { onChange, onBlur, value } }) => {
            const handleDateChange = (text: string) => {
              // Remove all non-digit characters
              const cleaned = text.replace(/\D/g, '');

              // Limit to 8 digits (DDMMYYYY)
              const limited = cleaned.substring(0, 8);

              let formatted = '';

              if (limited.length > 0) {
                // Add first digit(s) for day
                formatted = limited.substring(0, 2);

                if (limited.length >= 3) {
                  // Add dash and month
                  formatted += '-' + limited.substring(2, 4);
                }

                if (limited.length >= 5) {
                  // Add dash and year
                  formatted += '-' + limited.substring(4, 8);
                }
              }

              // Validate day (01-31)
              if (limited.length >= 2) {
                const day = parseInt(limited.substring(0, 2));
                if (day < 1 || day > 31) {
                  return; // Don't update if invalid day
                }
              }

              // Validate month (01-12)
              if (limited.length >= 4) {
                const month = parseInt(limited.substring(2, 4));
                if (month < 1 || month > 12) {
                  return; // Don't update if invalid month
                }
              }

              // Validate year (basic check for 4 digits)
              if (limited.length === 8) {
                const year = parseInt(limited.substring(4, 8));
                if (year < 1900 || year > 2100) {
                  return; // Don't update if invalid year
                }

                // Convert to YYYY-MM-DD format for backend
                const day = limited.substring(0, 2);
                const month = limited.substring(2, 4);
                const fullYear = limited.substring(4, 8);
                onChange(`${fullYear}-${month}-${day}`);
                return;
              }

              // For partial dates, just update the display
              onChange(formatted);
            };

            // Convert YYYY-MM-DD to DD-MM-YYYY for display
            const displayValue = value?.includes('-') && value.length === 10
              ? value.split('-').reverse().join('-')
              : value || '';

            return (
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                placeholder="DD-MM-YYYY"
                onBlur={onBlur}
                onChangeText={handleDateChange}
                value={displayValue}
                keyboardType="number-pad"
                maxLength={10}
              />
            );
          }}
        />
        {errors.payment_date && (
          <Text className="text-red-500 text-sm mt-1">{errors.payment_date.message}</Text>
        )}
      </View>

      {/* Payment Method */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Payment Method (Optional)</Text>
        <Controller
          control={control}
          name="payment_method"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden bg-white">
              <Picker selectedValue={value} onValueChange={onChange}>
                <Picker.Item label="Select payment method..." value="" />
                <Picker.Item label="Cash" value="cash" />
                <Picker.Item label="Bank Transfer" value="bank_transfer" />
                <Picker.Item label="Cheque" value="cheque" />
                <Picker.Item label="Online" value="online" />
                <Picker.Item label="Other" value="other" />
              </Picker>
            </View>
          )}
        />
      </View>

      {/* Transaction Reference */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Transaction Reference (Optional)
        </Text>
        <Controller
          control={control}
          name="transaction_reference"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="e.g., CHQ-123456, TXN-789012"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
      </View>

      {/* Status */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Status</Text>
        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden bg-white">
              <Picker selectedValue={value} onValueChange={onChange}>
                <Picker.Item label="Collected" value="collected" />
                <Picker.Item label="Deposited" value="deposited" />
                <Picker.Item label="Pending" value="pending" />
                <Picker.Item label="Failed" value="failed" />
                <Picker.Item label="Refunded" value="refunded" />
              </Picker>
            </View>
          )}
        />
      </View>

      {/* Notes */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Notes (Optional)</Text>
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="Additional notes..."
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          )}
        />
      </View>
    </ScrollView>
  );
}
