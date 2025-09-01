import { supabase, TABLES } from '../lib/supabase';
import { AppState } from '../types';
import { 
  SpacedRepetitionItem, 
  TodoItem, 
  StudySession, 
  CLATSectionalData, 
  CLATMockData, 
  PomodoroSettings,
  PomodoroCycle,
  CountdownTimer 
} from '../types';

// Helper function to handle database errors
const handleDbError = (error: any, operation: string) => {
  console.error(`Database error in ${operation}:`, error);
  throw new Error(`Failed to ${operation}: ${error.message}`);
};

// Helper function to convert database rows to app types
const convertDbSpacedRepetition = (row: any): SpacedRepetitionItem => ({
  id: row.id,
  topic: row.topic,
  notes: row.notes,
  studyDate: new Date(row.study_date),
  nextReview: new Date(row.next_review),
  reviewCount: row.review_count,
  completed: row.completed,
  missedDates: row.missed_dates || [],
});

const convertDbTodo = (row: any): TodoItem => ({
  id: row.id,
  text: row.text,
  completed: row.completed,
  createdDate: new Date(row.created_date),
  dueDate: row.due_date ? new Date(row.due_date) : undefined,
});

const convertDbStudySession = (row: any): StudySession => ({
  id: row.id,
  date: new Date(row.date),
  duration: row.duration,
  type: row.type as 'pomodoro' | 'free-study',
  topic: row.topic,
});

const convertDbClatSectional = (row: any): CLATSectionalData => ({
  id: row.id,
  date: new Date(row.date),
  english: JSON.parse(row.english || '{}'),
  currentAffairs: JSON.parse(row.gk || '{}'),
  legalReasoning: JSON.parse(row.legal || '{}'),
  logicalReasoning: JSON.parse(row.logical || '{}'),
  quantitativeTechniques: JSON.parse(row.quantitative || '{}'),
  timeTaken: row.time_taken || 0,
});

const convertDbClatMock = (row: any): CLATMockData => ({
  id: row.id,
  date: new Date(row.date),
  totalQuestions: row.total_questions || 0,
  attempted: row.attempted || 0,
  correct: row.correct || 0,
  wrong: row.wrong || 0,
  timeTaken: row.time_taken || 0,
  sections: {
    english: JSON.parse(row.english || '{}'),
    currentAffairs: JSON.parse(row.gk || '{}'),
    legalReasoning: JSON.parse(row.legal || '{}'),
    logicalReasoning: JSON.parse(row.logical || '{}'),
    quantitativeTechniques: JSON.parse(row.quantitative || '{}'),
  },
});

const convertDbPomodoroSettings = (row: any): PomodoroSettings => ({
  studyDuration: row.study_duration || 25,
  currentSession: row.current_session || 1,
  isActive: row.is_active || false,
  isBreak: row.is_break || false,
  timeLeft: (row.study_duration || 25) * 60, // Calculate timeLeft from studyDuration
  soundEnabled: row.sound_enabled !== undefined ? row.sound_enabled : true,
  currentTopic: row.current_topic || 'Study Session',
  currentCycle: row.current_cycle || null,
});

const convertDbPomodoroCycle = (row: any): PomodoroCycle => ({
  id: row.id,
  date: new Date(row.date),
  topic: row.topic,
  totalDuration: row.total_duration,
  completedSessions: row.completed_sessions,
});

const convertDbCountdownTimer = (row: any): CountdownTimer => ({
  id: row.id,
  title: row.title,
  startDate: new Date(row.start_date),
  endDate: new Date(row.end_date),
});

// Database service class
export class DatabaseService {
  // Load all app state from database
  static async loadAppState(): Promise<AppState> {
    try {
      // Load all data in parallel
      const [
        spacedRepetitionResult,
        todosResult,
        studySessionsResult,
        clatSectionalResult,
        clatMockResult,
        pomodoroSettingsResult,
        pomodoroCyclesResult,
        countdownTimersResult,
      ] = await Promise.all([
        supabase.from(TABLES.SPACED_REPETITION).select('*').order('created_at', { ascending: false }),
        supabase.from(TABLES.TODOS).select('*').order('created_at', { ascending: false }),
        supabase.from(TABLES.STUDY_SESSIONS).select('*').order('date', { ascending: false }),
        supabase.from(TABLES.CLAT_SECTIONAL).select('*').order('date', { ascending: false }),
        supabase.from(TABLES.CLAT_MOCK).select('*').order('date', { ascending: false }),
        supabase.from(TABLES.POMODORO_SETTINGS).select('*').single(),
        supabase.from(TABLES.POMODORO_CYCLES).select('*').order('date', { ascending: false }),
        supabase.from(TABLES.COUNTDOWN_TIMERS).select('*').order('created_at', { ascending: false }),
      ]);

      // Check for errors
      if (spacedRepetitionResult.error) handleDbError(spacedRepetitionResult.error, 'load spaced repetition');
      if (todosResult.error) handleDbError(todosResult.error, 'load todos');
      if (studySessionsResult.error) handleDbError(studySessionsResult.error, 'load study sessions');
      if (clatSectionalResult.error) handleDbError(clatSectionalResult.error, 'load CLAT sectional');
      if (clatMockResult.error) handleDbError(clatMockResult.error, 'load CLAT mock');
      if (pomodoroSettingsResult.error) handleDbError(pomodoroSettingsResult.error, 'load pomodoro settings');
      if (pomodoroCyclesResult.error) handleDbError(pomodoroCyclesResult.error, 'load pomodoro cycles');
      if (countdownTimersResult.error) handleDbError(countdownTimersResult.error, 'load countdown timers');

      // Convert to app state
      const appState: AppState = {
        spacedRepetition: spacedRepetitionResult.data?.map(convertDbSpacedRepetition) || [],
        todos: todosResult.data?.map(convertDbTodo) || [],
        studySessions: studySessionsResult.data?.map(convertDbStudySession) || [],
        clatSectional: clatSectionalResult.data?.map(convertDbClatSectional) || [],
        clatMock: clatMockResult.data?.map(convertDbClatMock) || [],
        pomodoro: pomodoroSettingsResult.data ? 
          convertDbPomodoroSettings(pomodoroSettingsResult.data) : {
            studyDuration: 25,
            currentSession: 1,
            isActive: false,
            isBreak: false,
            timeLeft: 1500,
            soundEnabled: true,
            currentTopic: 'Study Session',
            currentCycle: null,
          },
        pomodoroCycles: pomodoroCyclesResult.data?.map(convertDbPomodoroCycle) || [],
        countdownTimers: countdownTimersResult.data?.map(convertDbCountdownTimer) || [],
        totalStudyTime: 0, // Will be calculated in AppContext
      };

      return appState;
    } catch (error) {
      handleDbError(error, 'load app state');
      throw error;
    }
  }

  // Spaced Repetition operations
  static async addSpacedRepetitionItem(item: SpacedRepetitionItem): Promise<void> {
    const { error } = await supabase
      .from(TABLES.SPACED_REPETITION)
      .insert({
        id: item.id,
        topic: item.topic,
        notes: item.notes,
        study_date: item.studyDate.toISOString(),
        next_review: item.nextReview.toISOString(),
        review_count: item.reviewCount,
        completed: item.completed,
        missed_dates: item.missedDates,
      });
    
    if (error) handleDbError(error, 'add spaced repetition item');
  }

  static async updateSpacedRepetitionItem(item: SpacedRepetitionItem): Promise<void> {
    const { error } = await supabase
      .from(TABLES.SPACED_REPETITION)
      .update({
        topic: item.topic,
        notes: item.notes,
        study_date: item.studyDate.toISOString(),
        next_review: item.nextReview.toISOString(),
        review_count: item.reviewCount,
        completed: item.completed,
        missed_dates: item.missedDates,
      })
      .eq('id', item.id);
    
    if (error) handleDbError(error, 'update spaced repetition item');
  }

  static async deleteSpacedRepetitionItem(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.SPACED_REPETITION)
      .delete()
      .eq('id', id);
    
    if (error) handleDbError(error, 'delete spaced repetition item');
  }

  // Todo operations
  static async addTodo(todo: TodoItem): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TODOS)
      .insert({
        id: todo.id,
        text: todo.text,
        completed: todo.completed,
        created_date: todo.createdDate.toISOString(),
        due_date: todo.dueDate?.toISOString(),
      });
    
    if (error) handleDbError(error, 'add todo');
  }

  static async updateTodo(todo: TodoItem): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TODOS)
      .update({
        text: todo.text,
        completed: todo.completed,
        due_date: todo.dueDate?.toISOString(),
        // Note: created_at is not updated on purpose
      })
      .eq('id', todo.id);
    
    if (error) handleDbError(error, 'update todo');
  }

  static async deleteTodo(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TODOS)
      .delete()
      .eq('id', id);
    
    if (error) handleDbError(error, 'delete todo');
  }

  // Study Session operations
  static async addStudySession(session: StudySession): Promise<void> {
    const { error } = await supabase
      .from(TABLES.STUDY_SESSIONS)
      .insert({
        id: session.id,
        date: session.date.toISOString(),
        duration: session.duration,
        type: session.type,
        topic: session.topic,
      });
    
    if (error) handleDbError(error, 'add study session');
  }

  // CLAT Sectional operations
  static async addClatSectional(data: CLATSectionalData): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_SECTIONAL)
      .insert({
        id: data.id,
        date: data.date.toISOString(),
        english: JSON.stringify(data.english),
        gk: JSON.stringify(data.currentAffairs),
        legal: JSON.stringify(data.legalReasoning),
        logical: JSON.stringify(data.logicalReasoning),
        quantitative: JSON.stringify(data.quantitativeTechniques),
        time_taken: data.timeTaken,
      });
    
    if (error) handleDbError(error, 'add CLAT sectional data');
  }

  static async updateClatSectional(data: CLATSectionalData): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_SECTIONAL)
      .update({
        date: data.date.toISOString(),
        english: JSON.stringify(data.english),
        gk: JSON.stringify(data.currentAffairs),
        legal: JSON.stringify(data.legalReasoning),
        logical: JSON.stringify(data.logicalReasoning),
        quantitative: JSON.stringify(data.quantitativeTechniques),
        time_taken: data.timeTaken,
      })
      .eq('id', data.id);
    
    if (error) handleDbError(error, 'update CLAT sectional data');
  }

  static async deleteClatSectional(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_SECTIONAL)
      .delete()
      .eq('id', id);
    
    if (error) handleDbError(error, 'delete CLAT sectional data');
  }

  // CLAT Mock operations
  static async addClatMock(data: CLATMockData): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_MOCK)
      .insert({
        id: data.id,
        date: data.date.toISOString(),
        total_questions: data.totalQuestions,
        attempted: data.attempted,
        correct: data.correct,
        wrong: data.wrong,
        time_taken: data.timeTaken,
        english: JSON.stringify(data.sections.english),
        gk: JSON.stringify(data.sections.currentAffairs),
        legal: JSON.stringify(data.sections.legalReasoning),
        logical: JSON.stringify(data.sections.logicalReasoning),
        quantitative: JSON.stringify(data.sections.quantitativeTechniques),
      });
    
    if (error) handleDbError(error, 'add CLAT mock data');
  }

  static async updateClatMock(data: CLATMockData): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_MOCK)
      .update({
        date: data.date.toISOString(),
        total_questions: data.totalQuestions,
        attempted: data.attempted,
        correct: data.correct,
        wrong: data.wrong,
        time_taken: data.timeTaken,
        english: JSON.stringify(data.sections.english),
        gk: JSON.stringify(data.sections.currentAffairs),
        legal: JSON.stringify(data.sections.legalReasoning),
        logical: JSON.stringify(data.sections.logicalReasoning),
        quantitative: JSON.stringify(data.sections.quantitativeTechniques),
      })
      .eq('id', data.id);
    
    if (error) handleDbError(error, 'update CLAT mock data');
  }

  static async deleteClatMock(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.CLAT_MOCK)
      .delete()
      .eq('id', id);
    
    if (error) handleDbError(error, 'delete CLAT mock data');
  }

  // Pomodoro Settings operations
  static async updatePomodoroSettings(settings: PomodoroSettings): Promise<void> {
    const { error } = await supabase
      .from(TABLES.POMODORO_SETTINGS)
      .upsert({
        id: 'settings',
        study_duration: settings.studyDuration,
        current_session: settings.currentSession,
        is_active: settings.isActive,
        is_break: settings.isBreak,
        sound_enabled: settings.soundEnabled,
        current_topic: settings.currentTopic,
        current_cycle: settings.currentCycle,
      }, { onConflict: 'id' });
    
    if (error) handleDbError(error, 'update pomodoro settings');
  }

  // Pomodoro Cycle operations
  static async addPomodoroCycle(cycle: PomodoroCycle): Promise<void> {
    const { error } = await supabase
      .from(TABLES.POMODORO_CYCLES)
      .insert({
        id: cycle.id,
        date: cycle.date.toISOString(),
        topic: cycle.topic,
        total_duration: cycle.totalDuration,
        completed_sessions: cycle.completedSessions,
      });
    
    if (error) handleDbError(error, 'add pomodoro cycle');
  }

  // Countdown Timer operations
  static async addCountdownTimer(timer: CountdownTimer): Promise<void> {
    const { error } = await supabase
      .from(TABLES.COUNTDOWN_TIMERS)
      .insert({
        id: timer.id,
        title: timer.title,
        start_date: timer.startDate.toISOString(),
        end_date: timer.endDate.toISOString(),
      });
    
    if (error) handleDbError(error, 'add countdown timer');
  }

  static async deleteCountdownTimer(id: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.COUNTDOWN_TIMERS)
      .delete()
      .eq('id', id);
    
    if (error) handleDbError(error, 'delete countdown timer');
  }
}
