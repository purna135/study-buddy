import React, { createContext, useContext, useReducer, useEffect, ReactNode, useState } from 'react';
import { AppState, PomodoroSettings, SpacedRepetitionItem, TodoItem, CLATSectionalData, CLATMockData, StudySession, PomodoroCycle, CountdownTimer } from '../types';
import { DatabaseService } from '../services/database';

// Default state for initialization
const defaultState: AppState = {
  spacedRepetition: [],
  todos: [],
  studySessions: [],
  clatSectional: [],
  clatMock: [],
  totalStudyTime: 0,
  pomodoro: {
    studyDuration: 25,
    currentSession: 1,
    isActive: false,
    isBreak: false,
    timeLeft: 1500,
    soundEnabled: true,
    currentTopic: 'Study Session',
    currentCycle: null,
  },
  pomodoroCycles: [],
  countdownTimers: [],
};

type AppAction =
  | { type: 'SET_POMODORO'; payload: Partial<PomodoroSettings> }
  | { type: 'ADD_SPACED_REPETITION'; payload: SpacedRepetitionItem }
  | { type: 'UPDATE_SPACED_REPETITION'; payload: SpacedRepetitionItem }
  | { type: 'DELETE_SPACED_REPETITION'; payload: string }
  | { type: 'ADD_TODO'; payload: TodoItem }
  | { type: 'UPDATE_TODO'; payload: TodoItem }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'ADD_CLAT_SECTIONAL'; payload: CLATSectionalData }
  | { type: 'UPDATE_CLAT_SECTIONAL'; payload: CLATSectionalData }
  | { type: 'DELETE_CLAT_SECTIONAL'; payload: string }
  | { type: 'ADD_CLAT_MOCK'; payload: CLATMockData }
  | { type: 'UPDATE_CLAT_MOCK'; payload: CLATMockData }
  | { type: 'DELETE_CLAT_MOCK'; payload: string }
  | { type: 'ADD_STUDY_SESSION'; payload: StudySession }
  | { type: 'ADD_POMODORO_CYCLE'; payload: PomodoroCycle }
  | { type: 'ADD_COUNTDOWN_TIMER'; payload: CountdownTimer }
  | { type: 'DELETE_COUNTDOWN_TIMER'; payload: string }
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_POMODORO':
      return {
        ...state,
        pomodoro: { ...state.pomodoro, ...action.payload },
      };
    case 'ADD_SPACED_REPETITION':
      return {
        ...state,
        spacedRepetition: [...state.spacedRepetition, action.payload],
      };
    case 'UPDATE_SPACED_REPETITION':
      return {
        ...state,
        spacedRepetition: state.spacedRepetition.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'DELETE_SPACED_REPETITION':
      return {
        ...state,
        spacedRepetition: state.spacedRepetition.filter(item => item.id !== action.payload),
      };
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, action.payload],
      };
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(item => item.id !== action.payload),
      };
    case 'ADD_CLAT_SECTIONAL':
      return {
        ...state,
        clatSectional: [...state.clatSectional, action.payload],
      };
    case 'UPDATE_CLAT_SECTIONAL':
      return {
        ...state,
        clatSectional: state.clatSectional.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'DELETE_CLAT_SECTIONAL':
      return {
        ...state,
        clatSectional: state.clatSectional.filter(item => item.id !== action.payload),
      };
    case 'ADD_CLAT_MOCK':
      return {
        ...state,
        clatMock: [...state.clatMock, action.payload],
      };
    case 'UPDATE_CLAT_MOCK':
      return {
        ...state,
        clatMock: state.clatMock.map(item =>
          item.id === action.payload.id ? action.payload : item
        ),
      };
    case 'DELETE_CLAT_MOCK':
      return {
        ...state,
        clatMock: state.clatMock.filter(item => item.id !== action.payload),
      };
    case 'ADD_STUDY_SESSION':
      return {
        ...state,
        studySessions: [...state.studySessions, action.payload],
        totalStudyTime: state.totalStudyTime + action.payload.duration,
      };
    case 'ADD_POMODORO_CYCLE':
      return {
        ...state,
        pomodoroCycles: [...state.pomodoroCycles, action.payload],
      };
    case 'ADD_COUNTDOWN_TIMER':
      return {
        ...state,
        countdownTimers: [...state.countdownTimers, action.payload],
      };
    case 'DELETE_COUNTDOWN_TIMER':
      return {
        ...state,
        countdownTimers: state.countdownTimers.filter(timer => timer.id !== action.payload),
      };
    case 'LOAD_STATE':
      return {
        ...action.payload,
        // Calculate total study time from sessions
        totalStudyTime: action.payload.studySessions.reduce((total, session) => total + session.duration, 0),
      };
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  loading: boolean;
  error: string | null;
  // Database operations with error handling
  addSpacedRepetitionItem: (item: SpacedRepetitionItem) => Promise<void>;
  updateSpacedRepetitionItem: (item: SpacedRepetitionItem) => Promise<void>;
  deleteSpacedRepetitionItem: (id: string) => Promise<void>;
  addTodo: (todo: TodoItem) => Promise<void>;
  updateTodo: (todo: TodoItem) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  addClatSectional: (data: CLATSectionalData) => Promise<void>;
  updateClatSectional: (data: CLATSectionalData) => Promise<void>;
  deleteClatSectional: (id: string) => Promise<void>;
  addClatMock: (data: CLATMockData) => Promise<void>;
  updateClatMock: (data: CLATMockData) => Promise<void>;
  deleteClatMock: (id: string) => Promise<void>;
  addStudySession: (session: StudySession) => Promise<void>;
  setPomodoroSettings: (settings: Partial<PomodoroSettings>) => void;
  savePomodoroSettings: (settings: Partial<PomodoroSettings>) => Promise<void>;
  addPomodoroCycle: (cycle: PomodoroCycle) => Promise<void>;
  addCountdownTimer: (timer: CountdownTimer) => Promise<void>;
  deleteCountdownTimer: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, defaultState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Helper function for error handling
  const handleError = (error: any, operation: string) => {
    console.error(`Error in ${operation}:`, error);
    setError(`Failed to ${operation}. Please try again.`);
  };

  // Database operations with optimistic updates
  const addSpacedRepetitionItem = async (item: SpacedRepetitionItem): Promise<void> => {
    try {
      dispatch({ type: 'ADD_SPACED_REPETITION', payload: item });
      await DatabaseService.addSpacedRepetitionItem(item);
    } catch (error) {
      // Rollback optimistic update
      dispatch({ type: 'DELETE_SPACED_REPETITION', payload: item.id });
      handleError(error, 'add spaced repetition item');
    }
  };

  const updateSpacedRepetitionItem = async (item: SpacedRepetitionItem): Promise<void> => {
    const previousState = state.spacedRepetition.find(sr => sr.id === item.id);
    try {
      dispatch({ type: 'UPDATE_SPACED_REPETITION', payload: item });
      await DatabaseService.updateSpacedRepetitionItem(item);
    } catch (error) {
      // Rollback optimistic update
      if (previousState) {
        dispatch({ type: 'UPDATE_SPACED_REPETITION', payload: previousState });
      }
      handleError(error, 'update spaced repetition item');
    }
  };

  const deleteSpacedRepetitionItem = async (id: string): Promise<void> => {
    const previousState = state.spacedRepetition.find(sr => sr.id === id);
    try {
      dispatch({ type: 'DELETE_SPACED_REPETITION', payload: id });
      await DatabaseService.deleteSpacedRepetitionItem(id);
    } catch (error) {
      // Rollback optimistic update
      if (previousState) {
        dispatch({ type: 'ADD_SPACED_REPETITION', payload: previousState });
      }
      handleError(error, 'delete spaced repetition item');
    }
  };

  const addTodo = async (todo: TodoItem): Promise<void> => {
    try {
      dispatch({ type: 'ADD_TODO', payload: todo });
      await DatabaseService.addTodo(todo);
    } catch (error) {
      dispatch({ type: 'DELETE_TODO', payload: todo.id });
      handleError(error, 'add todo');
    }
  };

  const updateTodo = async (todo: TodoItem): Promise<void> => {
    const previousState = state.todos.find(t => t.id === todo.id);
    try {
      dispatch({ type: 'UPDATE_TODO', payload: todo });
      await DatabaseService.updateTodo(todo);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'UPDATE_TODO', payload: previousState });
      }
      handleError(error, 'update todo');
    }
  };

  const deleteTodo = async (id: string): Promise<void> => {
    const previousState = state.todos.find(t => t.id === id);
    try {
      dispatch({ type: 'DELETE_TODO', payload: id });
      await DatabaseService.deleteTodo(id);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'ADD_TODO', payload: previousState });
      }
      handleError(error, 'delete todo');
    }
  };

  const addClatSectional = async (data: CLATSectionalData): Promise<void> => {
    try {
      dispatch({ type: 'ADD_CLAT_SECTIONAL', payload: data });
      await DatabaseService.addClatSectional(data);
    } catch (error) {
      dispatch({ type: 'DELETE_CLAT_SECTIONAL', payload: data.id });
      handleError(error, 'add CLAT sectional data');
    }
  };

  const updateClatSectional = async (data: CLATSectionalData): Promise<void> => {
    const previousState = state.clatSectional.find(cs => cs.id === data.id);
    try {
      dispatch({ type: 'UPDATE_CLAT_SECTIONAL', payload: data });
      await DatabaseService.updateClatSectional(data);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'UPDATE_CLAT_SECTIONAL', payload: previousState });
      }
      handleError(error, 'update CLAT sectional data');
    }
  };

  const deleteClatSectional = async (id: string): Promise<void> => {
    const previousState = state.clatSectional.find(cs => cs.id === id);
    try {
      dispatch({ type: 'DELETE_CLAT_SECTIONAL', payload: id });
      await DatabaseService.deleteClatSectional(id);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'ADD_CLAT_SECTIONAL', payload: previousState });
      }
      handleError(error, 'delete CLAT sectional data');
    }
  };

  const addClatMock = async (data: CLATMockData): Promise<void> => {
    try {
      dispatch({ type: 'ADD_CLAT_MOCK', payload: data });
      await DatabaseService.addClatMock(data);
    } catch (error) {
      dispatch({ type: 'DELETE_CLAT_MOCK', payload: data.id });
      handleError(error, 'add CLAT mock data');
    }
  };

  const updateClatMock = async (data: CLATMockData): Promise<void> => {
    const previousState = state.clatMock.find(cm => cm.id === data.id);
    try {
      dispatch({ type: 'UPDATE_CLAT_MOCK', payload: data });
      await DatabaseService.updateClatMock(data);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'UPDATE_CLAT_MOCK', payload: previousState });
      }
      handleError(error, 'update CLAT mock data');
    }
  };

  const deleteClatMock = async (id: string): Promise<void> => {
    const previousState = state.clatMock.find(cm => cm.id === id);
    try {
      dispatch({ type: 'DELETE_CLAT_MOCK', payload: id });
      await DatabaseService.deleteClatMock(id);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'ADD_CLAT_MOCK', payload: previousState });
      }
      handleError(error, 'delete CLAT mock data');
    }
  };

  const addStudySession = async (session: StudySession): Promise<void> => {
    try {
      dispatch({ type: 'ADD_STUDY_SESSION', payload: session });
      await DatabaseService.addStudySession(session);
    } catch (error) {
      // Note: Study sessions are typically added at the end of a session
      // so we might want to keep them even if DB save fails
      handleError(error, 'save study session');
    }
  };

  // Separate functions for state updates vs database persistence
  const setPomodoroSettings = (settings: Partial<PomodoroSettings>): void => {
    // Only update React state - NO database calls
    dispatch({ type: 'SET_POMODORO', payload: settings });
  };

  const savePomodoroSettings = async (settings: Partial<PomodoroSettings>): Promise<void> => {
    try {
      // Only for persistent settings that need database storage
      await DatabaseService.updatePomodoroSettings({ ...state.pomodoro, ...settings });
    } catch (error) {
      console.error('❌ Failed to save pomodoro settings:', error);
      handleError(error, 'save pomodoro settings');
    }
  };

  const addPomodoroCycle = async (cycle: PomodoroCycle): Promise<void> => {
    try {
      dispatch({ type: 'ADD_POMODORO_CYCLE', payload: cycle });
      await DatabaseService.addPomodoroCycle(cycle);
    } catch (error) {
      handleError(error, 'save pomodoro cycle');
    }
  };

  const addCountdownTimer = async (timer: CountdownTimer): Promise<void> => {
    try {
      dispatch({ type: 'ADD_COUNTDOWN_TIMER', payload: timer });
      await DatabaseService.addCountdownTimer(timer);
    } catch (error) {
      dispatch({ type: 'DELETE_COUNTDOWN_TIMER', payload: timer.id });
      handleError(error, 'add countdown timer');
    }
  };

  const deleteCountdownTimer = async (id: string): Promise<void> => {
    const previousState = state.countdownTimers.find(ct => ct.id === id);
    try {
      dispatch({ type: 'DELETE_COUNTDOWN_TIMER', payload: id });
      await DatabaseService.deleteCountdownTimer(id);
    } catch (error) {
      if (previousState) {
        dispatch({ type: 'ADD_COUNTDOWN_TIMER', payload: previousState });
      }
      handleError(error, 'delete countdown timer');
    }
  };

  // Load state from database on mount
  useEffect(() => {
    const loadAppState = async () => {
      try {
        setLoading(true);
        setError(null);
        const appState = await DatabaseService.loadAppState();
        dispatch({ type: 'LOAD_STATE', payload: appState });
      } catch (error) {
        console.error('❌ Failed to load app state:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(`Failed to load data: ${errorMessage}. Please check your internet connection and database setup.`);
        // Keep using default state if database fails
      } finally {
        setLoading(false);
      }
    };

    loadAppState();
  }, []);

  // Note: Removed auto-save effect to prevent API spam
  // Settings are now saved manually when user changes them

  // Clear error after some time
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const contextValue: AppContextType = {
    state,
    dispatch,
    loading,
    error,
    addSpacedRepetitionItem,
    updateSpacedRepetitionItem,
    deleteSpacedRepetitionItem,
    addTodo,
    updateTodo,
    deleteTodo,
    addClatSectional,
    updateClatSectional,
    deleteClatSectional,
    addClatMock,
    updateClatMock,
    deleteClatMock,
    addStudySession,
    setPomodoroSettings,
    savePomodoroSettings,
    addPomodoroCycle,
    addCountdownTimer,
    deleteCountdownTimer,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};