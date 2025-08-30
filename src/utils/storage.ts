import { AppState } from '../types';

const STORAGE_KEY = 'study-companion-data';

const defaultState: AppState = {
  pomodoro: {
    studyDuration: 25,
    currentSession: 1,
    isActive: false,
    isBreak: false,
    timeLeft: 25 * 60,
    soundEnabled: true,
    currentTopic: 'Study Session',
  },
  spacedRepetition: [],
  todos: [],
  clatSectional: [],
  clatMock: [],
  studySessions: [],
  pomodoroCycles: [],
  countdownTimer: null,
  totalStudyTime: 0,
};

export const loadState = (): AppState => {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      const parsed = JSON.parse(savedState);
      // Convert date strings back to Date objects
      if (parsed.spacedRepetition) {
        parsed.spacedRepetition = parsed.spacedRepetition.map((item: any) => ({
          ...item,
          studyDate: new Date(item.studyDate),
          nextReview: new Date(item.nextReview),
          missedDates: item.missedDates.map((date: string) => new Date(date)),
        }));
      }
      if (parsed.todos) {
        parsed.todos = parsed.todos.map((item: any) => ({
          ...item,
          createdDate: new Date(item.createdDate),
          dueDate: item.dueDate ? new Date(item.dueDate) : undefined,
        }));
      }
      if (parsed.clatSectional) {
        parsed.clatSectional = parsed.clatSectional.map((item: any) => ({
          ...item,
          date: new Date(item.date),
        }));
      }
      if (parsed.clatMock) {
        parsed.clatMock = parsed.clatMock.map((item: any) => ({
          ...item,
          date: new Date(item.date),
        }));
      }
      if (parsed.studySessions) {
        parsed.studySessions = parsed.studySessions.map((item: any) => ({
          ...item,
          date: new Date(item.date),
        }));
      }
      if (parsed.pomodoroCycles) {
        parsed.pomodoroCycles = parsed.pomodoroCycles.map((item: any) => ({
          ...item,
          date: new Date(item.date),
        }));
      }
      if (parsed.countdownTimer) {
        parsed.countdownTimer = {
          ...parsed.countdownTimer,
          startDate: new Date(parsed.countdownTimer.startDate),
          endDate: new Date(parsed.countdownTimer.endDate),
        };
      }
      return { ...defaultState, ...parsed };
    }
  } catch (error) {
    console.error('Error loading state from localStorage:', error);
  }
  return defaultState;
};

export const saveState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving state to localStorage:', error);
  }
};
