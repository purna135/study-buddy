import { SectionResult, CLATSectionalData, CLATMockData } from '../types';

export const calculateMarks = (correct: number, wrong: number): number => {
  return correct * 1 - wrong * 0.25;
};

export const calculateAccuracy = (correct: number, attempted: number): number => {
  return attempted === 0 ? 0 : (correct / attempted) * 100;
};

export const calculateSpeed = (attempted: number, timeTaken: number): number => {
  return timeTaken === 0 ? 0 : attempted / timeTaken;
};

export const getPerformanceAnalysis = (
  correct: number,
  attempted: number,
  timeTaken: number,
  totalQuestions: number,
  targetTime: number = 120 // 2 hours default
): {
  accuracy: number;
  speed: number;
  timePerQuestion: number;
  feedback: string;
  suggestions: string[];
} => {
  const accuracy = calculateAccuracy(correct, attempted);
  const speed = calculateSpeed(attempted, timeTaken);
  const timePerQuestion = attempted === 0 ? 0 : timeTaken / attempted;
  const isTimely = timeTaken <= targetTime;
  const isAccurate = accuracy >= 70; // 70% accuracy threshold
  
  let feedback = '';
  const suggestions: string[] = [];
  
  if (isAccurate && isTimely) {
    feedback = '🎉 Excellent performance! You\'re both accurate and fast.';
  } else if (isAccurate && !isTimely) {
    feedback = '👍 Good accuracy, but work on your speed.';
    suggestions.push('Practice more questions to improve your speed');
    suggestions.push('Try to identify patterns and shortcuts');
  } else if (!isAccurate && isTimely) {
    feedback = '⚡ You\'re fast, but focus on accuracy first.';
    suggestions.push('Slow down and read questions more carefully');
    suggestions.push('Review concepts for topics you\'re getting wrong');
  } else {
    feedback = '📚 Keep practicing! Focus on understanding concepts first.';
    suggestions.push('Practice more questions daily');
    suggestions.push('Review fundamentals for weak areas');
    suggestions.push('Start with accuracy, then work on speed');
  }
  
  return {
    accuracy,
    speed,
    timePerQuestion,
    feedback,
    suggestions,
  };
};

export const getSectionWiseAnalysis = (sections: {
  english: SectionResult;
  currentAffairs: SectionResult;
  legalReasoning: SectionResult;
  logicalReasoning: SectionResult;
  quantitativeTechniques: SectionResult;
}): Array<{
  section: string;
  marks: number;
  accuracy: number;
  performance: 'excellent' | 'good' | 'needs-improvement' | 'poor';
}> => {
  const sectionNames = [
    'English',
    'Current Affairs',
    'Legal Reasoning',
    'Logical Reasoning',
    'Quantitative Techniques'
  ];
  
  const sectionKeys = [
    'english',
    'currentAffairs',
    'legalReasoning',
    'logicalReasoning',
    'quantitativeTechniques'
  ] as const;
  
  return sectionKeys.map((key, index) => {
    const section = sections[key];
    const marks = calculateMarks(section.correct, section.wrong);
    const accuracy = calculateAccuracy(section.correct, section.attempted);
    
    let performance: 'excellent' | 'good' | 'needs-improvement' | 'poor';
    if (accuracy >= 80) performance = 'excellent';
    else if (accuracy >= 70) performance = 'good';
    else if (accuracy >= 50) performance = 'needs-improvement';
    else performance = 'poor';
    
    return {
      section: sectionNames[index],
      marks,
      accuracy,
      performance,
    };
  });
};

export const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

export const formatStudyTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  if (hours === 0) {
    return `${minutes} minutes`;
  } else if (minutes === 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  } else {
    return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minutes`;
  }
};
