import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { DollarSign, Calendar, CreditCard, FileText, User, Pencil, Trash2 } from 'lucide-react-native';
import { PaymentWithDetails } from '@/types';

interface PaymentListProps {
  payments: PaymentWithDetails[];
  onEdit: (payment: PaymentWithDetails) => void;
  onDelete: (payment: PaymentWithDetails) => void;
}

export function PaymentList({ payments, onEdit, onDelete }: PaymentListProps) {
  const confirmDelete = (payment: PaymentWithDetails) => {
    Alert.alert(
      'Delete Payment',
      `Are you sure you want to delete this payment of ${formatCurrency(payment.amount)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(payment) },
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
      case 'collected':
        return 'bg-blue-100 text-blue-700';
      case 'deposited':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      case 'refunded':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getMethodLabel = (method?: string) => {
    if (!method) return 'Not specified';
    return method
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <View className="px-4 py-2">
      {payments.map((payment) => (
        <View
          key={payment.id}
          className="bg-white rounded-lg p-4 mb-3 border border-gray-200 shadow-sm"
        >
          {/* Header */}
          <View className="flex-row items-start justify-between mb-3">
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <DollarSign size={20} color="#3a5e96" />
                <Text className="text-xl font-bold text-gray-800 ml-2">
                  {formatCurrency(payment.amount)}
                </Text>
              </View>
              <View className="flex-row items-center">
                <View className={`px-2 py-1 rounded-full ${getStatusColor(payment.status)}`}>
                  <Text className="text-xs font-medium capitalize">{payment.status}</Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-4">
              <TouchableOpacity
                onPress={() => onEdit(payment)}
                className="p-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Pencil size={20} color="black" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => confirmDelete(payment)}
                className="p-2"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 size={20} color="red" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Client Info */}
          <View className="flex-row items-center mb-2">
            <User size={16} color="#6B7280" />
            <Text className="text-sm text-gray-600 ml-2">{payment.client_name}</Text>
          </View>

          {/* Policy Info */}
          <View className="flex-row items-center mb-2">
            <FileText size={16} color="#6B7280" />
            <Text className="text-sm text-gray-600 ml-2">
              Policy: <Text className="font-semibold">{payment.policy_number}</Text>
            </Text>
          </View>

          {/* Payment Date */}
          <View className="flex-row items-center mb-2">
            <Calendar size={16} color="#6B7280" />
            <Text className="text-sm text-gray-600 ml-2">
              Paid on: {formatDate(payment.payment_date)}
            </Text>
          </View>

          {/* Payment Method */}
          {payment.payment_method && (
            <View className="flex-row items-center mb-2">
              <CreditCard size={16} color="#6B7280" />
              <Text className="text-sm text-gray-600 ml-2">
                Method: {getMethodLabel(payment.payment_method)}
              </Text>
            </View>
          )}

          {/* Transaction Reference */}
          {payment.transaction_reference && (
            <View className="bg-gray-50 rounded p-2 mb-2">
              <Text className="text-xs text-gray-600">
                Ref: {payment.transaction_reference}
              </Text>
            </View>
          )}

          {/* Notes */}
          {payment.notes && (
            <View className="bg-gray-50 rounded p-2 mt-2">
              <Text className="text-xs text-gray-600">{payment.notes}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}
