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
import { taskSchema, type TaskFormValues } from '@/lib/schema';
import { Task } from '@/types';
import  SideDrawer  from '@/components/side-drawer';
import { TaskList } from '@/components/task-list';
import { TaskForm } from '@/components/task-form';

export default function TaskScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      due_date: '',
      status: 'pending',
      client_id: '',
      policy_id: '',
    },
  });

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      let query = supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('due_date', { ascending: true });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;

      setTasks(data || []);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTasks();
  };

  const handleAddTask = () => {
    setEditingTask(null);
    reset({
      title: '',
      description: '',
      priority: 'medium',
      due_date: '',
      status: 'pending',
      client_id: '',
      policy_id: '',
    });
    setIsDrawerOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    reset({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      due_date: task.due_date || '',
      status: task.status,
      client_id: String(task.client_id) || '',
      policy_id: String(task.policy_id) || '',
    });
    setIsDrawerOpen(true);
  };

  const handleDeleteTask = (task: Task) => {
    Alert.alert('Delete Task', `Are you sure you want to delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase.from('tasks').delete().eq('id', task.id);

            if (error) throw error;

            Alert.alert('Success', 'Task deleted successfully');
            fetchTasks();
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete task');
          }
        },
      },
    ]);
  };

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    const updateData: any = {
      status: newStatus,
    };

    if (newStatus === 'completed') {
      updateData.completed_at = new Date().toISOString();
    } else {
      updateData.completed_at = null;
    }

    try {
      const { error } = await supabase.from('tasks').update(updateData).eq('id', task.id);

      if (error) throw error;

      fetchTasks();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update task');
    }
  };

  const onSubmit = async (data: TaskFormValues) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const taskData = {
        user_id: user.id,
        title: data.title,
        description: data.description || null,
        priority: data.priority,
        due_date: data.due_date || null,
        status: data.status,
        client_id: data.client_id || null,
        policy_id: data.policy_id || null,
      };

      if (editingTask) {
        const { error } = await supabase.from('tasks').update(taskData).eq('id', editingTask.id);

        if (error) throw error;
        Alert.alert('Success', 'Task updated successfully');
      } else {
        const { error } = await supabase.from('tasks').insert(taskData);

        if (error) throw error;
        Alert.alert('Success', 'Task created successfully');
      }

      setIsDrawerOpen(false);
      fetchTasks();
      reset();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save task');
    }
  };

  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-[#14b8a6] px-6 pt-12 pb-6">
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-white text-2xl font-bold">Tasks</Text>
            <Text className="text-white/80 text-sm mt-1">
              {pendingCount} pending, {completedCount} completed
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleAddTask}
            className="bg-[#2dd4bf] rounded-full p-3"
            activeOpacity={0.7}
          >
            <Plus size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => setFilter('all')}
            className={`px-4 py-2 rounded-full ${filter === 'all' ? 'bg-white' : 'bg-white/20'}`}
          >
            <Text className={filter === 'all' ? 'text-[#14b8a6] font-medium' : 'text-white'}>
              All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('pending')}
            className={`px-4 py-2 rounded-full ${filter === 'pending' ? 'bg-white' : 'bg-white/20'}`}
          >
            <Text className={filter === 'pending' ? 'text-[#14b8a6] font-medium' : 'text-white'}>
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('completed')}
            className={`px-4 py-2 rounded-full ${
              filter === 'completed' ? 'bg-white' : 'bg-white/20'
            }`}
          >
            <Text className={filter === 'completed' ? 'text-[#14b8a6] font-medium' : 'text-white'}>
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Task List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#14b8a6" />
        </View>
      ) : tasks.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-gray-400 text-lg text-center">No tasks found</Text>
          <Text className="text-gray-400 text-sm text-center mt-2">
            Tap the + button to create your first task
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <TaskList
            tasks={tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onToggleStatus={handleToggleStatus}
          />
        </ScrollView>
      )}

      {/* Add/Edit Drawer */}
      <SideDrawer
        visible={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        onSave={handleSubmit(onSubmit)}
        loading={isSubmitting}
      >
        <TaskForm control={control} errors={errors} />
      </SideDrawer>
    </View>
  );
}
