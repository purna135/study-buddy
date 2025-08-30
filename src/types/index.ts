export interface PomodoroSettings {
  studyDuration: number; // in minutes
  currentSession: number;
  isActive: boolean;
  isBreak: boolean;
  timeLeft: number;
}

export interface SpacedRepetitionItem {
  id: string;
  topic: string;
  notes?: string;
  studyDate: Date;
  nextReview: Date;
  reviewCount: number;
  completed: boolean;
  missedDates: Date[];
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdDate: Date;
  dueDate?: Date;
}

export interface CLATSectionalData {
  id: string;
  date: Date;
  english: SectionResult;
  currentAffairs: SectionResult;
  legalReasoning: SectionResult;
  logicalReasoning: SectionResult;
  quantitativeTechniques: SectionResult;
  timeTaken: number; // in minutes
}

export interface CLATMockData {
  id: string;
  date: Date;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  timeTaken: number; // in minutes
  sections: {
    english: SectionResult;
    currentAffairs: SectionResult;
    legalReasoning: SectionResult;
    logicalReasoning: SectionResult;
    quantitativeTechniques: SectionResult;
  };
}

export interface SectionResult {
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  timeTaken: number; // in minutes
}

export interface StudySession {
  id: string;
  date: Date;
  duration: number; // in minutes
  type: 'pomodoro' | 'free-study';
}

export interface CountdownTimer {
  startDate: Date;
  endDate: Date;
  title: string;
}

export interface AppState {
  pomodoro: PomodoroSettings;
  spacedRepetition: SpacedRepetitionItem[];
  todos: TodoItem[];
  clatSectional: CLATSectionalData[];
  clatMock: CLATMockData[];
  studySessions: StudySession[];
  countdownTimer: CountdownTimer | null;
  totalStudyTime: number; // in minutes
}
