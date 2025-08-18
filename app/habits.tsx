import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useHabits } from '@/hooks/habits-context';
import { useAuth } from '@/hooks/auth-context';
import {
  Plus,
  User,
  CheckCircle2,
  Circle,
  Flame,
  Target,
} from 'lucide-react-native';
import Colors from '@/constants/colors';

const { width } = Dimensions.get('window');

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const getIconComponent = (iconName: string, size: number, color: string) => {
  switch (iconName) {
    case 'target':
      return <Target size={size} color={color} />;
    case 'flame':
      return <Flame size={size} color={color} />;
    default:
      return <CheckCircle2 size={size} color={color} />;
  }
};

export default function HabitsScreen() {
  const { habits, markHabitComplete, getHabitCompletions, getTodayStats } = useHabits();
  const { user } = useAuth();
  const router = useRouter();
  const today = formatDate(new Date());
  const todayStats = getTodayStats();

  const handleHabitPress = (habitId: string) => {
    router.push(`/habit-detail?id=${habitId}`);
  };

  const handleToggleHabit = async (habitId: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const currentCompletions = getHabitCompletions(habitId, today);
    if (currentCompletions < habit.targetCount) {
      await markHabitComplete(habitId, today);
    }
  };

  const renderHabitCard = (habit: any) => {
    const completions = getHabitCompletions(habit.id, today);
    const isCompleted = completions >= habit.targetCount;
    const progress = Math.min(completions / habit.targetCount, 1);

    return (
      <TouchableOpacity
        key={habit.id}
        style={[styles.habitCard, isCompleted && styles.habitCardCompleted]}
        onPress={() => handleHabitPress(habit.id)}
      >
        <View style={styles.habitHeader}>
          <View style={[styles.habitIcon, { backgroundColor: habit.color }]}>
            {getIconComponent(habit.icon, 24, 'white')}
          </View>
          <View style={styles.habitInfo}>
            <Text style={styles.habitTitle}>{habit.title}</Text>
            {habit.description && (
              <Text style={styles.habitDescription}>{habit.description}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.checkButton}
            onPress={() => handleToggleHabit(habit.id)}
          >
            {isCompleted ? (
              <CheckCircle2 size={28} color={Colors.success} />
            ) : (
              <Circle size={28} color={Colors.textLight} />
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.habitProgress}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: habit.color,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completions}/{habit.targetCount}
          </Text>
        </View>

        {habit.streak > 0 && (
          <View style={styles.streakContainer}>
            <Flame size={16} color={Colors.accent} />
            <Text style={styles.streakText}>{habit.streak} day streak</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>
                {user ? `Hello, ${user.name?.split(' ')[0]}!` : 'Hello!'}
              </Text>
              <Text style={styles.date}>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => router.push('/profile')}
            >
              <User size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{todayStats.completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{todayStats.total}</Text>
              <Text style={styles.statLabel}>Total Habits</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {todayStats.total > 0
                  ? Math.round((todayStats.completed / todayStats.total) * 100)
                  : 0}%
              </Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.habitsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Habits</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/add-habit')}
            >
              <Plus size={24} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {habits.length === 0 ? (
            <View style={styles.emptyState}>
              <Target size={48} color={Colors.textLight} />
              <Text style={styles.emptyTitle}>No habits yet</Text>
              <Text style={styles.emptyDescription}>
                Create your first habit to get started on your journey
              </Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => router.push('/add-habit')}
              >
                <Text style={styles.emptyButtonText}>Add Your First Habit</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.habitsList}>
              {habits.map(renderHabitCard)}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  date: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  habitsContainer: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  habitsList: {
    gap: 16,
  },
  habitCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  habitCardCompleted: {
    backgroundColor: Colors.success + '10',
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  habitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  habitIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  habitDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  checkButton: {
    padding: 4,
  },
  habitProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.accent,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
  },
  emptyDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});