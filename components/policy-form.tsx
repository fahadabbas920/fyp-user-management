import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, Alert } from 'react-native';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Picker } from '@react-native-picker/picker';
import { PolicyFormValues } from '@/lib/schema';
import { Client } from '@/types';
import { supabase } from '@/lib/supabase';

interface PolicyFormProps {
  control: Control<PolicyFormValues>;
  errors: FieldErrors<PolicyFormValues>;
}

const POLICY_TYPES = [
  'Life Insurance',
  'Health Insurance',
  'Auto Insurance',
  'Home Insurance',
  'Business Insurance',
  'Travel Insurance',
  'Other',
];

const POLICY_STATUSES = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Expired', value: 'expired' },
  { label: 'Cancelled', value: 'cancelled' },
];

export function PolicyForm({ control, errors }: PolicyFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  useEffect(() => {
    fetchClients();
  }, []);

  const formatDateInput = (text: string): string => {
    const numericOnly = text.replace(/\D/g, '');

    if (numericOnly.length <= 2) return numericOnly;
    if (numericOnly.length <= 4) {
      return `${numericOnly.slice(0, 2)}-${numericOnly.slice(2)}`;
    }
    return `${numericOnly.slice(0, 2)}-${numericOnly.slice(2, 4)}-${numericOnly.slice(4, 8)}`;
  };

  const convertToDBFormat = (displayDate: string): string => {
    // Convert DD-MM-YYYY to YYYY-MM-DD
    if (displayDate.length === 10 && displayDate.includes('-')) {
      const [day, month, year] = displayDate.split('-');
      if (year && month && day && year.length === 4) {
        return `${year}-${month}-${day}`;
      }
    }
    return displayDate;
  };

  const convertToDisplayFormat = (dbDate: string): string => {
    // Convert YYYY-MM-DD to DD-MM-YYYY
    if (dbDate && dbDate.length === 10 && dbDate.includes('-')) {
      const parts = dbDate.split('-');
      if (parts.length === 3 && parts[0].length === 4) {
        // It's in YYYY-MM-DD format
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    return dbDate;
  };

  const handleDateChange = (text: string, onChange: (value: string) => void) => {
    const formatted = formatDateInput(text);
    const numericOnly = text.replace(/\D/g, '');

    // If we have a complete date (8 digits), convert to DB format
    if (numericOnly.length === 8) {
      const day = numericOnly.slice(0, 2);
      const month = numericOnly.slice(2, 4);
      const year = numericOnly.slice(4, 8);

      // Validate the date
      const dayNum = parseInt(day);
      const monthNum = parseInt(month);
      const yearNum = parseInt(year);

      if (dayNum >= 1 && dayNum <= 31 && monthNum >= 1 && monthNum <= 12 && yearNum >= 1900) {
        // Store in DB format (YYYY-MM-DD)
        onChange(`${year}-${month}-${day}`);
        return;
      }
    }

    // For partial input, store the formatted display value
    onChange(formatted);
  };

  const fetchClients = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', user.id)
        .order('full_name', { ascending: true });

      if (error) throw error;

      setClients(data || []);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load clients');
    } finally {
      setLoadingClients(false);
    }
  };

  return (
    <ScrollView className="flex-1">
      {/* Client Selection */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Client <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="client_id"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden">
              <Picker
                selectedValue={value}
                onValueChange={onChange}
                enabled={!loadingClients}
              >
                <Picker.Item label="Select a client" value="" />
                {clients.map((client) => (
                  <Picker.Item
                    key={String(client.id)}
                    label={`${client.full_name} - ${client.phone}`}
                    value={String(client.id)}
                  />
                ))}
              </Picker>
            </View>
          )}
        />
        {errors.client_id && (
          <Text className="text-red-500 text-sm mt-1">{errors.client_id.message}</Text>
        )}
      </View>

      {/* Policy Number */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Policy Number <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="policy_number"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="e.g., POL-2024-001"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              autoCapitalize="characters"
            />
          )}
        />
        {errors.policy_number && (
          <Text className="text-red-500 text-sm mt-1">{errors.policy_number.message}</Text>
        )}
      </View>

      {/* Policy Type */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Policy Type <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="policy_type"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden">
              <Picker selectedValue={value} onValueChange={onChange}>
                <Picker.Item label="Select policy type" value="" />
                {POLICY_TYPES.map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          )}
        />
        {errors.policy_type && (
          <Text className="text-red-500 text-sm mt-1">{errors.policy_type.message}</Text>
        )}
      </View>

      {/* Premium Amount */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Premium Amount <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="premium_amount"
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
        {errors.premium_amount && (
          <Text className="text-red-500 text-sm mt-1">{errors.premium_amount.message}</Text>
        )}
      </View>

      {/* Coverage Amount */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Coverage Amount (Optional)</Text>
        <Controller
          control={control}
          name="coverage_amount"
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
        {errors.coverage_amount && (
          <Text className="text-red-500 text-sm mt-1">{errors.coverage_amount.message}</Text>
        )}
      </View>

      {/* Start Date */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Start Date <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="start_date"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                placeholder="DD-MM-YYYY"
                onChangeText={(text) => handleDateChange(text, onChange)}
                value={convertToDisplayFormat(value || '')}
                keyboardType="numeric"
                maxLength={10}
              />
              <Text className="text-xs text-gray-500 mt-1">
                Format: DD-MM-YYYY (e.g., 25-12-2024)
              </Text>
            </>
          )}
        />
        {errors.start_date && (
          <Text className="text-red-500 text-sm mt-1">{errors.start_date.message}</Text>
        )}
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Period</Text>
        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden">
              <Picker selectedValue={value} onValueChange={onChange}>
                {/* {POLICY_STATUSES.map((status) => (
                  <Picker.Item key={status.value} label={status.label} value={status.value} />
                ))} */}
                    <Picker.Item key={"monthly"} label={"Monthly"} value={"monthly"} />
                    <Picker.Item key={"weekly"} label={"Weekly"} value={"weekly"} />
                    <Picker.Item key={"yearly"} label={"Yearly"} value={"yearly"} />
              </Picker>
            </View>
          )}
        />
      </View>

      {/* Due Date */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Due Date <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="due_date"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                placeholder="DD-MM-YYYY"
                onChangeText={(text) => handleDateChange(text, onChange)}
                value={convertToDisplayFormat(value || '')}
                keyboardType="numeric"
                maxLength={10}
              />
              <Text className="text-xs text-gray-500 mt-1">
                Format: DD-MM-YYYY (e.g., 25-01-2025)
              </Text>
            </>
          )}
        />
        {errors.due_date && (
          <Text className="text-red-500 text-sm mt-1">{errors.due_date.message}</Text>
        )}
      </View>

      {/* End Date */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">End Date (Optional)</Text>
        <Controller
          control={control}
          name="end_date"
          render={({ field: { onChange, value } }) => (
            <>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3"
                placeholder="DD-MM-YYYY"
                onChangeText={(text) => handleDateChange(text, onChange)}
                value={convertToDisplayFormat(value || '')}
                keyboardType="numeric"
                maxLength={10}
              />
              <Text className="text-xs text-gray-500 mt-1">
                Format: DD-MM-YYYY (optional)
              </Text>
            </>
          )}
        />
        {errors.end_date && (
          <Text className="text-red-500 text-sm mt-1">{errors.end_date.message}</Text>
        )}
      </View>

      {/* Status */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Status</Text>
        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden">
              <Picker selectedValue={value} onValueChange={onChange}>
                {POLICY_STATUSES.map((status) => (
                  <Picker.Item key={status.value} label={status.label} value={status.value} />
                ))}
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
