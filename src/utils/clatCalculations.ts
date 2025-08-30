import { SectionResult } from '../types';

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

// Enhanced comprehensive performance analysis interfaces and functions
export interface SubjectPerformance {
  subject: string;
  marks: number;
  accuracy: number;
  efficiency: number;
  grade: string;
  rank: number;
  status: 'excellent' | 'good' | 'average' | 'needs-improvement' | 'critical';
  timePerQuestion: number;
  attemptRate: number;
  recommendations: string[];
}

export interface ComprehensiveAnalysis {
  overallScore: number;
  overallGrade: string;
  overallAccuracy: number;
  overallStatus: 'excellent' | 'good' | 'average' | 'needs-improvement' | 'critical';
  strengths: string[];
  improvements: string[];
  weaknesses: string[];
  studyPlan: string[];
  timeAllocation: { subject: string; percentage: number; reason: string }[];
  subjects: SubjectPerformance[];
  keyInsights: string[];
  nextSteps: string[];
}

export const getComprehensiveAnalysis = (data: {
  english: SectionResult;
  currentAffairs: SectionResult;
  legalReasoning: SectionResult;
  logicalReasoning: SectionResult;
  quantitativeTechniques: SectionResult;
}): ComprehensiveAnalysis => {
  const subjects = [
    { key: 'english', name: 'English', target: 7, idealTime: 10, weight: 0.175 },
    { key: 'currentAffairs', name: 'Current Affairs', target: 10, idealTime: 12, weight: 0.25 },
    { key: 'legalReasoning', name: 'Legal Reasoning', target: 10, idealTime: 15, weight: 0.25 },
    { key: 'logicalReasoning', name: 'Logical Reasoning', target: 8, idealTime: 12, weight: 0.2 },
    { key: 'quantitativeTechniques', name: 'Quantitative', target: 5, idealTime: 8, weight: 0.125 }
  ] as const;

  // Calculate subject performances
  const subjectPerformances: SubjectPerformance[] = subjects.map(subject => {
    const sectionData = data[subject.key];
    const marks = calculateMarks(sectionData.correct, sectionData.wrong);
    const accuracy = calculateAccuracy(sectionData.correct, sectionData.attempted);
    const efficiency = subject.idealTime > 0 ? (sectionData.timeTaken / subject.idealTime) * 100 : 0;
    const timePerQuestion = sectionData.attempted > 0 ? sectionData.timeTaken / sectionData.attempted : 0;
    const attemptRate = subject.target > 0 ? (sectionData.attempted / subject.target) * 100 : 0;
    
    // Grade calculation based on weighted performance
    const normalizedMarks = subject.target > 0 ? (marks / subject.target) * 100 : 0;
    let grade = 'F';
    let status: SubjectPerformance['status'] = 'critical';
    
    if (normalizedMarks >= 85 && accuracy >= 85) {
      grade = 'A+';
      status = 'excellent';
    } else if (normalizedMarks >= 70 && accuracy >= 75) {
      grade = 'A';
      status = 'good';
    } else if (normalizedMarks >= 55 && accuracy >= 65) {
      grade = 'B';
      status = 'average';
    } else if (normalizedMarks >= 40 && accuracy >= 50) {
      grade = 'C';
      status = 'needs-improvement';
    } else {
      grade = 'D';
      status = 'critical';
    }

    // Generate specific recommendations
    const recommendations: string[] = [];
    
    if (status === 'critical') {
      recommendations.push(`🚨 Critical: Focus heavily on ${subject.name} basics and concepts`);
      recommendations.push(`📚 Dedicate 40% more study time to ${subject.name}`);
    } else if (status === 'needs-improvement') {
      recommendations.push(`⚠️ Practice more ${subject.name} questions daily`);
      recommendations.push(`🔍 Review incorrect answers to identify weak areas`);
    }
    
    if (efficiency > 150) {
      recommendations.push(`⏰ Too slow in ${subject.name} - practice speed drills`);
    } else if (efficiency < 80 && accuracy < 70) {
      recommendations.push(`🎯 You're fast but inaccurate in ${subject.name} - slow down`);
    }
    
    if (attemptRate < 70) {
      recommendations.push(`📈 Attempt more ${subject.name} questions to maximize score`);
    }
    
    if (status === 'excellent') {
      recommendations.push(`✨ Excellent ${subject.name} performance - maintain this level`);
    }

    return {
      subject: subject.name,
      marks,
      accuracy,
      efficiency,
      grade,
      rank: 0, // Will be set after sorting
      status,
      timePerQuestion,
      attemptRate,
      recommendations
    };
  });

  // Sort by normalized performance and assign ranks
  const sortedPerformances = [...subjectPerformances].sort((a, b) => {
    const aScore = a.marks + (a.accuracy * 0.1);
    const bScore = b.marks + (b.accuracy * 0.1);
    return bScore - aScore;
  });
  
  sortedPerformances.forEach((perf, index) => {
    const original = subjectPerformances.find(s => s.subject === perf.subject);
    if (original) original.rank = index + 1;
  });

  // Calculate overall metrics
  const totalMarks = subjectPerformances.reduce((sum, s) => sum + s.marks, 0);
  const overallAccuracy = subjectPerformances.reduce((sum, s, index) => {
    return sum + (s.accuracy * subjects[index].weight);
  }, 0);
  
  let overallGrade = 'F';
  let overallStatus: ComprehensiveAnalysis['overallStatus'] = 'critical';
  
  if (overallAccuracy >= 85 && totalMarks >= 25) {
    overallGrade = 'A+';
    overallStatus = 'excellent';
  } else if (overallAccuracy >= 75 && totalMarks >= 20) {
    overallGrade = 'A';
    overallStatus = 'good';
  } else if (overallAccuracy >= 65 && totalMarks >= 15) {
    overallGrade = 'B';
    overallStatus = 'average';
  } else if (overallAccuracy >= 55 && totalMarks >= 10) {
    overallGrade = 'C';
    overallStatus = 'needs-improvement';
  } else {
    overallGrade = 'D';
    overallStatus = 'critical';
  }

  // Categorize subjects intelligently
  const strengths = subjectPerformances.filter(s => s.status === 'excellent').map(s => s.subject);
  const improvements = subjectPerformances.filter(s => s.status === 'good' || s.status === 'average').map(s => s.subject);
  const weaknesses = subjectPerformances.filter(s => s.status === 'needs-improvement' || s.status === 'critical').map(s => s.subject);

  // Generate intelligent study plan
  const studyPlan: string[] = [];
  
  if (weaknesses.length > 0) {
    studyPlan.push(`🎯 Priority: ${weaknesses.slice(0, 2).join(' & ')} - These need immediate attention`);
    studyPlan.push(`📅 Dedicate 60% of study time to weak subjects`);
  }
  if (improvements.length > 0) {
    studyPlan.push(`📈 Secondary Focus: ${improvements.join(' & ')} - Push these to excellence`);
    studyPlan.push(`⏱️ Spend 30% of time improving these subjects`);
  }
  if (strengths.length > 0) {
    studyPlan.push(`✨ Maintain: ${strengths.join(' & ')} - Keep these strong with 10% time`);
  }

  // Smart time allocation with reasoning
  const timeAllocation: { subject: string; percentage: number; reason: string }[] = subjectPerformances.map((subject, index) => {
    const subjectInfo = subjects[index];
    let percentage = 20; // Base allocation
    let reason = 'Balanced approach';
    
    if (weaknesses.includes(subject.subject)) {
      percentage = Math.round(60 / Math.max(weaknesses.length, 1));
      reason = `Critical weakness - needs intensive focus`;
    } else if (improvements.includes(subject.subject)) {
      percentage = Math.round(30 / Math.max(improvements.length, 1));
      reason = `Good potential - push to excellence`;
    } else if (strengths.includes(subject.subject)) {
      percentage = Math.round(10 / Math.max(strengths.length, 1));
      reason = `Strong area - maintain performance`;
    }
    
    return {
      subject: subject.subject,
      percentage: Math.max(percentage, 5), // Minimum 5% for each subject
      reason
    };
  });

  // Generate key insights
  const keyInsights: string[] = [];
  const topPerformer = sortedPerformances[0];
  const weakestPerformer = sortedPerformances[sortedPerformances.length - 1];
  
  keyInsights.push(`🏆 Strongest Subject: ${topPerformer.subject} (${topPerformer.grade})`);
  keyInsights.push(`⚠️ Weakest Subject: ${weakestPerformer.subject} (${weakestPerformer.grade})`);
  
  if (overallAccuracy > 70) {
    keyInsights.push(`💪 Good overall accuracy - focus on speed optimization`);
  } else {
    keyInsights.push(`🎯 Accuracy needs work - prioritize concept clarity over speed`);
  }
  
  const fastestSubject = subjectPerformances.reduce((prev, curr) => 
    prev.timePerQuestion < curr.timePerQuestion ? prev : curr
  );
  keyInsights.push(`⚡ Fastest in: ${fastestSubject.subject} (${fastestSubject.timePerQuestion.toFixed(1)}min/q)`);

  // Generate next steps
  const nextSteps: string[] = [];
  
  if (overallStatus === 'critical') {
    nextSteps.push('🚨 Immediate: Review basic concepts for all weak subjects');
    nextSteps.push('📖 Start with NCERT/basic books before advanced materials');
  } else if (overallStatus === 'needs-improvement') {
    nextSteps.push('📚 Focus on concept building in weak areas');
    nextSteps.push('⏰ Practice time management with mock tests');
  } else if (overallStatus === 'average' || overallStatus === 'good') {
    nextSteps.push('🎯 Target specific weak topics in each subject');
    nextSteps.push('📊 Take more sectional tests to improve consistency');
  } else {
    nextSteps.push('🏆 Maintain excellence with regular practice');
    nextSteps.push('🎲 Take full-length mocks to simulate exam conditions');
  }

  return {
    overallScore: Math.round(totalMarks * 10) / 10,
    overallGrade,
    overallAccuracy: Math.round(overallAccuracy * 10) / 10,
    overallStatus,
    strengths,
    improvements,
    weaknesses,
    studyPlan,
    timeAllocation,
    subjects: subjectPerformances,
    keyInsights,
    nextSteps
  };
};
