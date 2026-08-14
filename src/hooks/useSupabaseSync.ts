import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Task, Category } from '../types';
import { Session } from '@supabase/supabase-js';

export function useSupabaseSync() {
  const [session, setSession] = useState<Session | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setTasks([]);
      setCategories([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      const [tasksRes, catRes] = await Promise.all([
        supabase.from('tasks').select('*').eq('user_id', session.user.id),
        supabase.from('categories').select('*').eq('user_id', session.user.id),
      ]);

      if (catRes.data) {
        if (catRes.data.length === 0) {
          // Seed default categories if none exist (for multi-user support)
          const defaultCategories: Category[] = [
            { id: crypto.randomUUID(), name: 'Work', color: '#3B82F6', icon: 'Briefcase' },
            { id: crypto.randomUUID(), name: 'Personal', color: '#10B981', icon: 'User' },
            { id: crypto.randomUUID(), name: 'Urgents', color: '#EF4444', icon: 'Zap' },
            { id: crypto.randomUUID(), name: 'Shopping', color: '#F59E0B', icon: 'ShoppingCart' },
            { id: crypto.randomUUID(), name: 'Health', color: '#8B5CF6', icon: 'Heart' },
          ];

          const dbCats = defaultCategories.map(c => ({
            id: c.id,
            user_id: session.user.id,
            name: c.name,
            color: c.color,
            icon: c.icon,
          }));

          await supabase.from('categories').insert(dbCats);
          setCategories(defaultCategories);
        } else {
          const mappedCats: Category[] = catRes.data.map((c) => ({
            id: c.id,
            name: c.name,
            color: c.color,
            icon: c.icon || '',
          }));
          setCategories(mappedCats);
        }
      }

      if (tasksRes.data) {
        // Map database fields to TS types
        const mappedTasks: Task[] = tasksRes.data.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          completed: t.completed,
          priority: t.priority,
          categoryId: t.category_id,
          dueDate: t.due_date,
          dueTime: t.due_time,
          estimatedMinutes: t.estimated_minutes,
          pinned: t.pinned,
          subtasks: t.subtasks || [],
          createdAt: Number(t.created_at),
          completedAt: t.completed_at ? Number(t.completed_at) : undefined,
        }));
        setTasks(mappedTasks);
      }
      setLoading(false);
    };

    fetchData();

    // Realtime subscriptions
    const tasksSub = supabase
      .channel('public:tasks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${session.user.id}` },
        () => {
          fetchData(); // Simplest sync: re-fetch on any change
        }
      )
      .subscribe();

    const catSub = supabase
      .channel('public:categories')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories', filter: `user_id=eq.${session.user.id}` },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      tasksSub.unsubscribe();
      catSub.unsubscribe();
    };
  }, [session]);

  const saveTask = async (task: Task) => {
    if (!session?.user) return;

    // Optimistic UI update
    setTasks((prev) => {
      const exists = prev.find((t) => t.id === task.id);
      if (exists) {
        return prev.map((t) => (t.id === task.id ? task : t));
      }
      return [task, ...prev];
    });

    const dbTask = {
      id: task.id,
      user_id: session.user.id,
      title: task.title,
      description: task.description,
      completed: task.completed,
      priority: task.priority,
      category_id: task.categoryId && task.categoryId !== 'work' && task.categoryId !== 'personal' ? task.categoryId : null,
      due_date: task.dueDate,
      due_time: task.dueTime,
      estimated_minutes: task.estimatedMinutes,
      pinned: task.pinned,
      subtasks: task.subtasks,
      created_at: task.createdAt,
      completed_at: task.completedAt,
    };

    // Upsert seamlessly handles insert vs update using the UUID primary key
    const { error } = await supabase.from('tasks').upsert(dbTask);
    if (error) console.error('Failed to save task:', error);
  };

  const deleteTask = async (id: string) => {
    // Optimistic UI Update
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await supabase.from('tasks').delete().eq('id', id);
  };

  const saveCategory = async (category: Category) => {
    if (!session?.user) return;

    // If it's a legacy ID like 'work' or 'personal', replace it with a true UUID.
    let catId = category.id;
    if (catId === 'work' || catId === 'personal' || catId.startsWith('cat-')) {
      catId = crypto.randomUUID();
    }
    
    const catToSave = { ...category, id: catId };

    // Optimistic UI Update
    setCategories((prev) => {
      const exists = prev.find((c) => c.id === catToSave.id);
      if (exists) {
        return prev.map((c) => (c.id === catToSave.id ? catToSave : c));
      }
      return [...prev, catToSave];
    });

    const dbCat = {
      id: catToSave.id,
      user_id: session.user.id,
      name: category.name,
      color: category.color,
      icon: category.icon,
    };
    const { error } = await supabase.from('categories').upsert(dbCat);
    if (error) console.error('Failed to save category:', error);
  };

  const deleteCategory = async (id: string) => {
    // Optimistic UI update
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await supabase.from('categories').delete().eq('id', id);
  };

  return { session, tasks, categories, loading, saveTask, deleteTask, saveCategory, deleteCategory };
}
