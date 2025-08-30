import { addDays, isSameDay, isToday, isBefore, isAfter, startOfDay } from 'date-fns';
import { SpacedRepetitionItem } from '../types';

// Spaced repetition intervals in days
const REVIEW_INTERVALS = [1, 3, 5, 7, 14, 21, 28, 30];

export const calculateNextReview = (studyDate: Date, reviewCount: number): Date => {
  const intervalIndex = Math.min(reviewCount, REVIEW_INTERVALS.length - 1);
  const daysToAdd = REVIEW_INTERVALS[intervalIndex];
  return addDays(studyDate, daysToAdd);
};

export const createSpacedRepetitionItem = (topic: string, studyDate: Date, notes?: string): SpacedRepetitionItem => {
  return {
    id: Date.now().toString(),
    topic,
    notes,
    studyDate,
    nextReview: calculateNextReview(studyDate, 0),
    reviewCount: 0,
    completed: false,
    missedDates: [],
  };
};

export const getUpcomingReviews = (items: SpacedRepetitionItem[]): SpacedRepetitionItem[] => {
  // Returns items that are due for revision (today or overdue)
  const today = startOfDay(new Date());
  return items
    .filter(item => 
      !item.completed && 
      startOfDay(item.nextReview) <= today
    )
    .sort((a, b) => a.nextReview.getTime() - b.nextReview.getTime()); // Sort by most overdue first
};

export const getPendingReviews = (items: SpacedRepetitionItem[]): SpacedRepetitionItem[] => {
  // Returns items that are scheduled for future revision (after today)
  const today = startOfDay(new Date());
  return items
    .filter(item => 
      !item.completed && 
      startOfDay(item.nextReview) > today
    )
    .sort((a, b) => a.nextReview.getTime() - b.nextReview.getTime()); // Sort by nearest upcoming date first
};

export const markReviewComplete = (item: SpacedRepetitionItem): SpacedRepetitionItem => {
  const newReviewCount = item.reviewCount + 1;
  const isLastReview = newReviewCount >= REVIEW_INTERVALS.length;
  
  return {
    ...item,
    reviewCount: newReviewCount,
    completed: isLastReview,
    nextReview: isLastReview ? item.nextReview : calculateNextReview(item.studyDate, newReviewCount),
  };
};

export const rescheduleReview = (item: SpacedRepetitionItem, missedDate: Date): SpacedRepetitionItem => {
  return {
    ...item,
    nextReview: addDays(new Date(), 1), // Reschedule to tomorrow
    missedDates: [...item.missedDates, missedDate],
  };
};

export const getDailyReviewCheck = (items: SpacedRepetitionItem[]): SpacedRepetitionItem[] => {
  const yesterday = addDays(new Date(), -1);
  return items.filter(item => 
    !item.completed && 
    isSameDay(item.nextReview, yesterday) &&
    !item.missedDates.some(date => isSameDay(date, yesterday))
  );
};
