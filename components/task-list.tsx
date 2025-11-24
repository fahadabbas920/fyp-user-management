import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { CheckCircle2, Circle, Calendar, AlertCircle, Pencil, Trash2 } from 'lucide-react-native';
import { Task } from '@/types';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleStatus: (task: Task) => void;
}

export function TaskList({ tasks, onEdit, onDelete, onToggleStatus }: TaskListProps) {
  const confirmDelete = (task: Task) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(task) },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View className="px-4 py-2">
      {tasks.map((task) => (
        <View
          key={task.id}
          className={`bg-white rounded-lg p-4 mb-3 border ${
            task.status === 'completed' ? 'border-green-200 bg-green-50/30' : 'border-gray-200'
          } shadow-sm`}
        >
          <View className="flex-row items-start gap-3">
            {/* Checkbox */}
            <TouchableOpacity onPress={() => onToggleStatus(task)} className="pt-1">
              {task.status === 'completed' ? (
                <CheckCircle2 size={24} color="#10b981" />
              ) : (
                <Circle size={24} color="#9CA3AF" />
              )}
            </TouchableOpacity>

            {/* Content */}
            <View className="flex-1">
              <View className="flex-row items-start justify-between mb-2">
                <Text
                  className={`text-base font-semibold flex-1 ${
                    task.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-800'
                  }`}
                >
                  {task.title}
                </Text>

                {/* Action Buttons */}
                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={() => onEdit(task)}
                    className="p-1"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Pencil size={18} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => confirmDelete(task)}
                    className="p-1"
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Trash2 size={18} color="red" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Description */}
              {task.description && (
                <Text className="text-sm text-gray-600 mb-2">{task.description}</Text>
              )}

              {/* Priority & Due Date */}
              <View className="flex-row items-center gap-2 flex-wrap">
                <View className={`px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                  <Text className="text-xs font-medium capitalize">{task.priority}</Text>
                </View>

                {task.due_date && (
                  <View className="flex-row items-center bg-gray-100 px-2 py-1 rounded-full">
                    <Calendar size={12} color="#6B7280" />
                    <Text className="text-xs text-gray-600 ml-1">{formatDate(task.due_date)}</Text>
                  </View>
                )}

                {task.status === 'pending' && task.due_date && new Date(task.due_date) < new Date() && (
                  <View className="flex-row items-center bg-red-100 px-2 py-1 rounded-full">
                    <AlertCircle size={12} color="#dc2626" />
                    <Text className="text-xs text-red-600 ml-1">Overdue</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
