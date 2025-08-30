import { AppState } from '../types';
import { format, subDays, isAfter, isBefore, startOfDay, isToday, isPast } from 'date-fns';

export interface DailyStudyData {
  date: string;
  studyTime: number; // in minutes
  sessions: number;
  pomodoroSessions: number;
}

export interface StudyStatistics {
  totalStudyTime: number; // in minutes
  totalSessions: number;
  currentStreak: number; // consecutive days
  averageDailyTime: number; // in minutes
  averageSessionLength: number; // in minutes
  revisionCompletionRate: number; // percentage
  taskCompletionRate: number; // percentage
  weeklyStudyTime: number; // current week in minutes
}

// Get daily study data for the last N days
export const getDailyStudyData = (state: AppState, days: number = 14): DailyStudyData[] => {
  const today = new Date();
  const startDate = subDays(today, days - 1);
  
  const dailyData: DailyStudyData[] = [];
  
  // Initialize array with empty data for each day
  for (let i = 0; i < days; i++) {
    const date = subDays(today, days - 1 - i);
    dailyData.push({
      date: format(date, 'MMM dd'),
      studyTime: 0,
      sessions: 0,
      pomodoroSessions: 0,
    });
  }
  
  // Aggregate study sessions by day
  state.studySessions.forEach(session => {
    const sessionDate = startOfDay(session.date);
    const dayIndex = dailyData.findIndex(day => {
      const dayDate = startOfDay(subDays(today, days - 1 - dailyData.indexOf(day)));
      return dayDate.getTime() === sessionDate.getTime();
    });
    
    if (dayIndex >= 0) {
      dailyData[dayIndex].studyTime += session.duration;
      dailyData[dayIndex].sessions += 1;
      if (session.type === 'pomodoro') {
        dailyData[dayIndex].pomodoroSessions += 1;
      }
    }
  });
  
  return dailyData;
};

// Calculate current study streak (consecutive days with study time > 0)
export const calculateStudyStreak = (state: AppState): number => {
  const today = new Date();
  let streak = 0;
  let currentDate = today;
  
  // Check backwards from today
  for (let i = 0; i < 365; i++) { // Max 365 days to prevent infinite loop
    const dayStart = startOfDay(currentDate);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000 - 1);
    
    // Check if there was any study activity on this day
    const hasStudyActivity = state.studySessions.some(session => 
      isAfter(session.date, dayStart) && isBefore(session.date, dayEnd)
    );
    
    if (hasStudyActivity) {
      streak++;
      currentDate = subDays(currentDate, 1);
    } else {
      break;
    }
  }
  
  return streak;
};

// Calculate revision completion rate
export const calculateRevisionCompletionRate = (state: AppState): number => {
  if (state.spacedRepetition.length === 0) return 0;
  
  const totalRevisions = state.spacedRepetition.length;
  const completedOnTime = state.spacedRepetition.filter(item => {
    // Check if the item was completed without being rescheduled due to missed dates
    return item.completed || item.missedDates.length === 0;
  }).length;
  
  return Math.round((completedOnTime / totalRevisions) * 100);
};

// Calculate task completion rate for the last 30 days
export const calculateTaskCompletionRate = (state: AppState): number => {
  const thirtyDaysAgo = subDays(new Date(), 30);
  
  const recentTasks = state.todos.filter(todo => 
    isAfter(todo.createdDate, thirtyDaysAgo)
  );
  
  if (recentTasks.length === 0) return 0;
  
  const completedTasks = recentTasks.filter(todo => todo.completed).length;
  return Math.round((completedTasks / recentTasks.length) * 100);
};

// Calculate average daily study time for the last 30 days
export const calculateAverageDailyTime = (state: AppState): number => {
  const thirtyDaysAgo = subDays(new Date(), 30);
  
  const recentSessions = state.studySessions.filter(session => 
    isAfter(session.date, thirtyDaysAgo)
  );
  
  if (recentSessions.length === 0) return 0;
  
  const totalTime = recentSessions.reduce((sum, session) => sum + session.duration, 0);
  return Math.round(totalTime / 30); // Average per day over 30 days
};

// Calculate weekly study time (current week)
export const calculateWeeklyStudyTime = (state: AppState): number => {
  const today = new Date();
  const weekStart = subDays(today, today.getDay()); // Start of current week (Sunday)
  
  const thisWeekSessions = state.studySessions.filter(session => 
    isAfter(session.date, weekStart)
  );
  
  return thisWeekSessions.reduce((sum, session) => sum + session.duration, 0);
};

// Calculate average session length
export const calculateAverageSessionLength = (state: AppState): number => {
  if (state.studySessions.length === 0) return 0;
  
  const totalTime = state.studySessions.reduce((sum, session) => sum + session.duration, 0);
  return Math.round(totalTime / state.studySessions.length);
};

// Get comprehensive study statistics
export const getStudyStatistics = (state: AppState): StudyStatistics => {
  return {
    totalStudyTime: state.totalStudyTime,
    totalSessions: state.studySessions.length,
    currentStreak: calculateStudyStreak(state),
    averageDailyTime: calculateAverageDailyTime(state),
    averageSessionLength: calculateAverageSessionLength(state),
    revisionCompletionRate: calculateRevisionCompletionRate(state),
    taskCompletionRate: calculateTaskCompletionRate(state),
    weeklyStudyTime: calculateWeeklyStudyTime(state),
  };
};

// Format time duration for display
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours < 24) {
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }
  
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  
  if (remainingHours > 0) {
    return `${days}d ${remainingHours}h`;
  }
  
  return `${days}d`;
};
