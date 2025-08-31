import { AppState } from '../types';

const STORAGE_KEY = 'study-buddy-data';

const defaultState: AppState = {
  pomodoro: {
    studyDuration: 25,
    currentSession: 1,
    isActive: false,
    isBreak: false,
    timeLeft: 25 * 60,
    soundEnabled: true,
    currentTopic: 'Study Session',
    currentCycle: null,
  },
  spacedRepetition: [],
  todos: [],
  clatSectional: [],
  clatMock: [],
  studySessions: [],
  pomodoroCycles: [],
  countdownTimers: [],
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
      // Convert currentCycle startTime to Date if it exists
      if (parsed.pomodoro?.currentCycle?.startTime) {
        parsed.pomodoro.currentCycle.startTime = new Date(parsed.pomodoro.currentCycle.startTime);
      }
      if (parsed.countdownTimers) {
        parsed.countdownTimers = parsed.countdownTimers.map((timer: any) => ({
          ...timer,
          startDate: new Date(timer.startDate),
          endDate: new Date(timer.endDate),
        }));
      }
      // Handle legacy single countdownTimer (migration)
      if (parsed.countdownTimer && !parsed.countdownTimers) {
        parsed.countdownTimers = [{
          ...parsed.countdownTimer,
          id: Date.now().toString(), // Generate ID for legacy timer
          startDate: new Date(parsed.countdownTimer.startDate),
          endDate: new Date(parsed.countdownTimer.endDate),
        }];
        delete parsed.countdownTimer; // Remove the old property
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
