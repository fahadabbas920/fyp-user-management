import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Picker } from '@react-native-picker/picker';
import { TaskFormValues } from '@/lib/schema';

interface TaskFormProps {
  control: Control<TaskFormValues>;
  errors: FieldErrors<TaskFormValues>;
}

const PRIORITIES = [
  { label: 'Urgent', value: 'urgent' },
  { label: 'High', value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low', value: 'low' },
];

export function TaskForm({ control, errors }: TaskFormProps) {
  return (
    <ScrollView className="flex-1">
      {/* Title */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">
          Title <Text className="text-red-500">*</Text>
        </Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="Enter task title"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.title && (
          <Text className="text-red-500 text-sm mt-1">{errors.title.message}</Text>
        )}
      </View>

      {/* Description */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Description</Text>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              placeholder="Add details..."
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

      {/* Priority */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Priority</Text>
        <Controller
          control={control}
          name="priority"
          render={({ field: { onChange, value } }) => (
            <View className="border border-gray-300 rounded-lg overflow-hidden">
              <Picker selectedValue={value} onValueChange={onChange}>
                {PRIORITIES.map((priority) => (
                  <Picker.Item key={priority.value} label={priority.label} value={priority.value} />
                ))}
              </Picker>
            </View>
          )}
        />
      </View>

      {/* Due Date */}
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-2">Due Date (Optional)</Text>
        <Controller
          control={control}
          name="due_date"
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
      </View>
    </ScrollView>
  );
}
