import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

export interface Habit {
  id: string;
  title: string;
  description?: string;
  color: string;
  icon: string;
  frequency: 'daily' | 'weekly';
  targetCount: number;
  createdAt: string;
  streak: number;
  completions: { [date: string]: number };
}

interface HabitsContextType {
  habits: Habit[];
  isLoading: boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'completions'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  markHabitComplete: (id: string, date: string, count?: number) => Promise<void>;
  getHabitCompletions: (id: string, date: string) => number;
  getTodayStats: () => { completed: number; total: number };
}

const HABITS_STORAGE_KEY = '@habits_data';

const generateId = () => Math.random().toString(36).substr(2, 9);

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export const [HabitsProvider, useHabits] = createContextHook<HabitsContextType>(() => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHabits = useCallback(async () => {
    try {
      const storedHabits = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
      if (storedHabits) {
        const habitsData = JSON.parse(storedHabits);
        setHabits(habitsData);
      }
    } catch (error) {
      console.error('Error loading habits:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const saveHabits = useCallback(async (habitsData: Habit[]) => {
    try {
      await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habitsData));
    } catch (error) {
      console.error('Error saving habits:', error);
    }
  }, []);

  const addHabit = useCallback(async (habitData: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'completions'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      streak: 0,
      completions: {},
    };

    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
  }, [habits, saveHabits]);

  const updateHabit = useCallback(async (id: string, updates: Partial<Habit>) => {
    const updatedHabits = habits.map(habit => 
      habit.id === id ? { ...habit, ...updates } : habit
    );
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
  }, [habits, saveHabits]);

  const deleteHabit = useCallback(async (id: string) => {
    const updatedHabits = habits.filter(habit => habit.id !== id);
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
  }, [habits, saveHabits]);

  const markHabitComplete = useCallback(async (id: string, date: string, count = 1) => {
    const updatedHabits = habits.map(habit => {
      if (habit.id === id) {
        const newCompletions = { ...habit.completions };
        newCompletions[date] = (newCompletions[date] || 0) + count;
        
        // Calculate streak
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() - i);
          const dateStr = formatDate(checkDate);
          
          if (newCompletions[dateStr] >= habit.targetCount) {
            streak++;
          } else {
            break;
          }
        }
        
        return {
          ...habit,
          completions: newCompletions,
          streak,
        };
      }
      return habit;
    });
    
    setHabits(updatedHabits);
    await saveHabits(updatedHabits);
  }, [habits, saveHabits]);

  const getHabitCompletions = useCallback((id: string, date: string): number => {
    const habit = habits.find(h => h.id === id);
    return habit?.completions[date] || 0;
  }, [habits]);

  const getTodayStats = useCallback(() => {
    const today = formatDate(new Date());
    const completed = habits.filter(habit => 
      (habit.completions[today] || 0) >= habit.targetCount
    ).length;
    
    return { completed, total: habits.length };
  }, [habits]);

  const contextValue = useMemo(() => ({
    habits,
    isLoading,
    addHabit,
    updateHabit,
    deleteHabit,
    markHabitComplete,
    getHabitCompletions,
    getTodayStats,
  }), [habits, isLoading, addHabit, updateHabit, deleteHabit, markHabitComplete, getHabitCompletions, getTodayStats]);

  return contextValue;
});