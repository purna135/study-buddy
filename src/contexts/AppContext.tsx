import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, PomodoroSettings, SpacedRepetitionItem, TodoItem, CLATSectionalData, CLATMockData, StudySession, PomodoroCycle, CountdownTimer } from '../types';
import { loadState, saveState } from '../utils/storage';
import { addMinutes } from 'date-fns';

type AppAction =
  | { type: 'SET_POMODORO'; payload: Partial<PomodoroSettings> }
  | { type: 'ADD_SPACED_REPETITION'; payload: SpacedRepetitionItem }
  | { type: 'UPDATE_SPACED_REPETITION'; payload: SpacedRepetitionItem }
  | { type: 'DELETE_SPACED_REPETITION'; payload: string }
  | { type: 'ADD_TODO'; payload: TodoItem }
  | { type: 'UPDATE_TODO'; payload: TodoItem }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'ADD_CLAT_SECTIONAL'; payload: CLATSectionalData }
  | { type: 'ADD_CLAT_MOCK'; payload: CLATMockData }
  | { type: 'ADD_STUDY_SESSION'; payload: StudySession }
  | { type: 'ADD_POMODORO_CYCLE'; payload: PomodoroCycle }
  | { type: 'ADD_COUNTDOWN_TIMER'; payload: CountdownTimer }
  | { type: 'DELETE_COUNTDOWN_TIMER'; payload: string }
  | { type: 'INCREMENT_STUDY_TIME'; payload: number }
  | { type: 'LOAD_STATE'; payload: AppState };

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
    case 'ADD_CLAT_MOCK':
      return {
        ...state,
        clatMock: [...state.clatMock, action.payload],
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
    case 'INCREMENT_STUDY_TIME':
      return {
        ...state,
        totalStudyTime: state.totalStudyTime + action.payload,
      };
    case 'LOAD_STATE':
      return action.payload;
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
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
  const [state, dispatch] = useReducer(appReducer, loadState());

  // Save state to localStorage whenever it changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Load state on mount
  useEffect(() => {
    const savedState = loadState();
    dispatch({ type: 'LOAD_STATE', payload: savedState });
  }, []);

  // Check for missed tasks daily
  useEffect(() => {
    const checkMissedTasks = () => {
      const today = new Date();
      const yesterday = addMinutes(today, -24 * 60);
      
      // Check for incomplete todos from yesterday
      state.todos.forEach(todo => {
        if (!todo.completed && todo.dueDate && todo.dueDate < yesterday) {
          // Reschedule to today
          dispatch({
            type: 'UPDATE_TODO',
            payload: {
              ...todo,
              dueDate: today,
            },
          });
        }
      });
    };

    // Check on mount and then every hour
    checkMissedTasks();
    const interval = setInterval(checkMissedTasks, 60 * 60 * 1000); // Every hour

    return () => clearInterval(interval);
  }, [state.todos]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
