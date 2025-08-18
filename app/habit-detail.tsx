import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useHabits } from '@/hooks/habits-context';
import {
  ArrowLeft,
  Target,
  Flame,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Trash2,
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

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, deleteHabit, markHabitComplete, getHabitCompletions } = useHabits();
  const router = useRouter();

  const habit = habits.find(h => h.id === id);

  if (!habit) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Habit not found</Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => router.back()}
        >
          <Text style={styles.errorButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const today = formatDate(new Date());
  const todayCompletions = getHabitCompletions(habit.id, today);
  const isCompletedToday = todayCompletions >= habit.targetCount;

  const handleToggleToday = async () => {
    if (!isCompletedToday) {
      await markHabitComplete(habit.id, today);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteHabit(habit.id);
            router.back();
          },
        },
      ]
    );
  };

  const getWeekData = () => {
    const weekData = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = formatDate(date);
      const completions = getHabitCompletions(habit.id, dateStr);
      const isCompleted = completions >= habit.targetCount;
      
      weekData.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        isCompleted,
        completions,
      });
    }
    
    return weekData;
  };

  const weekData = getWeekData();
  const completedDays = weekData.filter(day => day.isCompleted).length;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[habit.color, habit.color + 'CC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ArrowLeft size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Habit Details</Text>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
            >
              <Trash2 size={20} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.habitHeader}>
            <View style={styles.habitIcon}>
              {getIconComponent(habit.icon, 32, 'white')}
            </View>
            <Text style={styles.habitTitle}>{habit.title}</Text>
            {habit.description && (
              <Text style={styles.habitDescription}>{habit.description}</Text>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Flame size={24} color={Colors.accent} />
            <Text style={styles.statNumber}>{habit.streak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar size={24} color={Colors.info} />
            <Text style={styles.statNumber}>{completedDays}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={24} color={Colors.success} />
            <Text style={styles.statNumber}>{habit.targetCount}</Text>
            <Text style={styles.statLabel}>Daily Goal</Text>
          </View>
        </View>

        <View style={styles.todaySection}>
          <Text style={styles.sectionTitle}>Today&apos;s Progress</Text>
          <View style={styles.todayCard}>
            <View style={styles.todayInfo}>
              <Text style={styles.todayDate}>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
              <Text style={styles.todayProgress}>
                {todayCompletions}/{habit.targetCount} completed
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.todayButton,
                isCompletedToday && styles.todayButtonCompleted,
              ]}
              onPress={handleToggleToday}
              disabled={isCompletedToday}
            >
              {isCompletedToday ? (
                <CheckCircle2 size={24} color="white" />
              ) : (
                <Text style={styles.todayButtonText}>Mark Complete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.weekSection}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.weekGrid}>
            {weekData.map((day, index) => (
              <View key={day.date} style={styles.dayCard}>
                <Text style={styles.dayLabel}>{day.day}</Text>
                <View
                  style={[
                    styles.dayIndicator,
                    day.isCompleted && styles.dayIndicatorCompleted,
                    { backgroundColor: day.isCompleted ? habit.color : Colors.surfaceSecondary },
                  ]}
                >
                  {day.isCompleted && (
                    <CheckCircle2 size={16} color="white" />
                  )}
                </View>
                <Text style={styles.dayNumber}>
                  {new Date(day.date).getDate()}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Habit Information</Text>
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created</Text>
              <Text style={styles.detailValue}>
                {new Date(habit.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Frequency</Text>
              <Text style={styles.detailValue}>Daily</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Target</Text>
              <Text style={styles.detailValue}>{habit.targetCount} times per day</Text>
            </View>
          </View>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitHeader: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  habitIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  habitTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  habitDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  todaySection: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  todayCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  todayInfo: {
    flex: 1,
  },
  todayDate: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  todayProgress: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  todayButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  todayButtonCompleted: {
    backgroundColor: Colors.success,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  weekSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCard: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  dayIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayIndicatorCompleted: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  dayNumber: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  detailsSection: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  detailsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});