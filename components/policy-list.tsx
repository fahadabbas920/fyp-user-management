import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { FileText, Calendar, DollarSign, User, Pencil, Trash2, Bell } from 'lucide-react-native';
import { PolicyWithClient } from '@/types';

interface PolicyListProps {
  policies: PolicyWithClient[];
  onEdit: (policy: PolicyWithClient) => void;
  onDelete: (policy: PolicyWithClient) => void;
  onNotify?: (policy: PolicyWithClient) => void;
}

export function PolicyList({ policies, onEdit, onDelete, onNotify }: PolicyListProps) {
  const confirmDelete = (policy: PolicyWithClient) => {
    Alert.alert(
      'Delete Policy',
      `Are you sure you want to delete policy ${policy.policy_number}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(policy) },
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return `₨${amount.toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'inactive':
        return 'bg-gray-100 text-gray-700';
      case 'expired':
        return 'bg-red-100 text-red-700';
      case 'cancelled':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDueDateColor = (daysUntilDue: number) => {
    if (daysUntilDue < 0) return 'text-red-600';
    if (daysUntilDue <= 7) return 'text-orange-600';
    if (daysUntilDue <= 30) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <View className="px-4 py-2">
      {policies.map((policy) => {
        const daysUntilDue = getDaysUntilDue(policy.due_date);
        const dueDateColor = getDueDateColor(daysUntilDue);

        return (
          <View
            key={policy.id}
            className="bg-white rounded-lg p-4 mb-3 border border-gray-200 shadow-sm"
          >
            {/* Header */}
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1">
                <View className="flex-row items-center mb-1">
                  <FileText size={18} color="#3a5e96" />
                  <Text className="text-lg font-bold text-gray-800 ml-2">
                    {policy.policy_number}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <View className={`px-2 py-1 rounded-full ${getStatusColor(policy.status)}`}>
                    <Text className="text-xs font-medium capitalize">{policy.status}</Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <View className="flex-row gap-4">
                {onNotify && (
                  <TouchableOpacity
                    onPress={() => onNotify(policy)}
                    className="p-2"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Bell size={20} color="#14b8a6" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => onEdit(policy)}
                  className="p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Pencil size={20} color="black" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDelete(policy)}
                  className="p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Trash2 size={20} color="red" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Policy Type */}
            <View className="mb-2">
              <Text className="text-sm font-semibold text-gray-700">{policy.policy_type}</Text>
            </View>

            {/* Client Info */}
            <View className="flex-row items-center mb-2">
              <User size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-2">{policy.client_name}</Text>
            </View>

            {/* Premium Amount */}
            <View className="flex-row items-center mb-2">
              <DollarSign size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-2">
                Premium: <Text className="font-semibold">{formatCurrency(policy.premium_amount)}</Text>
              </Text>
            </View>

            {/* Coverage Amount */}
            {policy.coverage_amount && (
              <View className="flex-row items-center mb-2">
                <DollarSign size={16} color="#6B7280" />
                <Text className="text-sm text-gray-600 ml-2">
                  Coverage: <Text className="font-semibold">{formatCurrency(policy.coverage_amount)}</Text>
                </Text>
              </View>
            )}

            {/* Dates */}
            <View className="flex-row items-center justify-between border-t border-gray-100 pt-2 mt-2">
              <View className="flex-row items-center">
                <Calendar size={16} color="#6B7280" />
                <Text className="text-xs text-gray-500 ml-2">
                  Start: {formatDate(policy.start_date)}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Calendar size={16} color="#6B7280" />
                <Text className={`text-xs font-medium ml-2 ${dueDateColor}`}>
                  Due: {formatDate(policy.due_date)}
                  {daysUntilDue >= 0 && ` (${daysUntilDue}d)`}
                  {daysUntilDue < 0 && ` (Overdue)`}
                </Text>
              </View>
            </View>

            {/* Notes */}
            {policy.notes && (
              <View className="mt-2 bg-gray-50 rounded p-2">
                <Text className="text-xs text-gray-600">{policy.notes}</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
