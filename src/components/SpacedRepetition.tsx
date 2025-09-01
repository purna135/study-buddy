import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, CheckCircle2, Clock, AlertCircle, Trash2, Filter, BookOpen, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { format, isToday, isPast } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { createSpacedRepetitionItem, markReviewComplete, rescheduleReview, getUpcomingReviews, getPendingReviews } from '../utils/spacedRepetition';
import StyledDatePicker from './common/StyledDatePicker';
import { SpacedRepetitionItem } from '../types';

type FilterType = 'all' | 'dueRevision' | 'upcomingRevisions' | 'completed';

// Move status functions outside component to prevent re-creation
const getStatusColor = (item: SpacedRepetitionItem): string => {
  if (item.completed) return 'text-green-600';
  if (isPast(item.nextReview) || isToday(item.nextReview)) return 'text-red-600';
  return 'text-blue-600';
};

const getStatusIcon = (item: SpacedRepetitionItem): JSX.Element => {
  if (item.completed) return <CheckCircle2 size={16} className="text-green-600" />;
  if (isPast(item.nextReview) || isToday(item.nextReview)) return <AlertCircle size={16} className="text-red-600" />;
  return <Clock size={16} className="text-blue-600" />;
};

// Separate AddTopicForm component to prevent re-renders
const AddTopicForm = React.memo<{
  isOpen: boolean;
  onClose: () => void;
  onAdd: (topic: string, notes: string, studyDate: string) => void;
}>(({ isOpen, onClose, onAdd }) => {
  const [newTopic, setNewTopic] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [studyDate, setStudyDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const handleAdd = useCallback(() => {
    if (newTopic.trim()) {
      onAdd(newTopic.trim(), newNotes.trim(), studyDate);
      setNewTopic('');
      setNewNotes('');
      setStudyDate(format(new Date(), 'yyyy-MM-dd'));
      onClose();
    }
  }, [newTopic, newNotes, studyDate, onAdd, onClose]);

  const handleCancel = useCallback(() => {
    onClose();
    setNewTopic('');
    setNewNotes('');
    setStudyDate(format(new Date(), 'yyyy-MM-dd'));
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="card max-w-md w-full mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-lg font-bold mb-4">Add New Topic</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Topic Name
              </label>
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="input-field"
                placeholder="Enter topic name..."
                autoFocus
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Notes
              </label>
              <textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="input-field resize-none"
                placeholder="Add notes about this topic (optional)..."
                rows={3}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Study Date
              </label>
              <StyledDatePicker
                value={studyDate}
                onChange={setStudyDate}
                placeholder="When did you study this topic?"
                max={format(new Date(), 'yyyy-MM-dd')}
              />
            </div>

            <div className="bg-primary-50 p-3 rounded-lg">
              <h4 className="font-medium text-neutral-800 mb-2">Revision Schedule</h4>
              <div className="text-sm text-neutral-600 space-y-1">
                <div>Day 1, 3, 5, 7, 14, 21, 28, 30</div>
                <div className="text-xs">First revision will be scheduled for tomorrow</div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleAdd}
                className="btn-primary flex-1"
                disabled={!newTopic.trim()}
              >
                Add Topic
              </button>
              <button
                onClick={handleCancel}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
});

// Separate TopicModal component to isolate modal state
const TopicModal = React.memo<{
  topic: SpacedRepetitionItem | null;
  onClose: () => void;
  onComplete: (item: SpacedRepetitionItem) => void;
  onReschedule: (item: SpacedRepetitionItem) => void;
}>(({ topic, onClose, onComplete, onReschedule }) => {
  const [expandedNotes, setExpandedNotes] = useState(false);

  // Reset expanded notes when topic changes
  React.useEffect(() => {
    setExpandedNotes(false);
  }, [topic?.id]);

  const toggleExpandedNotes = useCallback(() => {
    setExpandedNotes(prev => !prev);
  }, []);

  if (!topic) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="card max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-2">
              {getStatusIcon(topic)}
              <h3 className="text-lg font-bold text-neutral-800">{topic.topic}</h3>
            </div>
            <button
              onClick={onClose}
              className="text-neutral-500 hover:text-neutral-700"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-4">
            {topic.notes && (
              <div>
                <h4 className="font-medium text-neutral-700 mb-2 flex items-center space-x-2">
                  <FileText size={16} />
                  <span>Notes</span>
                </h4>
                <div className="bg-neutral-50 p-3 rounded-lg text-sm text-neutral-700">
                  {topic.notes && topic.notes.length > 300 ? (
                    <div>
                      <div className="whitespace-pre-wrap break-words mb-2">
                        {expandedNotes ? topic.notes : `${topic.notes.substring(0, 300)}...`}
                      </div>
                      <button 
                        onClick={toggleExpandedNotes}
                        className="text-primary-600 hover:text-primary-700 font-medium mt-1 text-xs"
                      >
                        {expandedNotes ? 'show less' : 'read more'}
                      </button>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap break-words">
                      {topic.notes}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-neutral-700 mb-2">Study Information</h4>
                <div className="text-sm text-neutral-600 space-y-2">
                  <div>Study Date: {format(topic.studyDate, 'MMM dd, yyyy')}</div>
                  <div className={getStatusColor(topic)}>
                    Next Revision: {format(topic.nextReview, 'MMM dd, yyyy')}
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-neutral-700 mb-2">Progress</h4>
                <div className="text-sm text-neutral-600 space-y-2">
                  <div>Revisions: {topic.reviewCount}/8</div>
                  <div className={topic.completed ? 'text-green-600' : 'text-blue-600'}>
                    Status: {topic.completed ? 'Completed' : 'In Progress'}
                  </div>
                  {topic.missedDates.length > 0 && (
                    <div className="text-red-600">
                      Missed: {topic.missedDates.length}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!topic.completed && (
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    onComplete(topic);
                    onClose();
                  }}
                  className="btn-primary flex-1"
                >
                  Mark as Revised
                </button>
                <button
                  onClick={() => {
                    onReschedule(topic);
                    onClose();
                  }}
                  className="btn-secondary flex-1"
                >
                  Reschedule
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
});

const SpacedRepetition: React.FC = () => {
  const { state, addSpacedRepetitionItem, updateSpacedRepetitionItem, deleteSpacedRepetitionItem } = useApp();
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [selectedTopic, setSelectedTopic] = useState<SpacedRepetitionItem | null>(null);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const [showAllDue, setShowAllDue] = useState(false);
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [showAllFiltered, setShowAllFiltered] = useState(false);

  // Memoized calculations to prevent unnecessary recalculations
  const topicCategories = useMemo(() => {
    const upcomingRevisions = getUpcomingReviews(state.spacedRepetition);
    const pendingRevisions = getPendingReviews(state.spacedRepetition);
    const completedTopics = state.spacedRepetition.filter(item => item.completed);

    return {
      all: state.spacedRepetition,
      dueRevision: upcomingRevisions,
      upcomingRevisions: pendingRevisions,
      completed: completedTopics,
    };
  }, [state.spacedRepetition]);

  // Get filtered topics based on current filter
  const filteredTopics = useMemo(() => {
    return topicCategories[currentFilter];
  }, [topicCategories, currentFilter]);

  // Toggle filter function
  const toggleFilter = useCallback((filter: FilterType) => {
    setCurrentFilter(prev => prev === filter ? 'all' : filter);
    setShowAllUpcoming(false); // Reset expanded state when switching filters
    setShowAllDue(false);
    setShowAllCompleted(false);
    setShowAllFiltered(false);
  }, []);

  // Toggle functions for show more/less
  const toggleShowAllUpcoming = useCallback(() => {
    setShowAllUpcoming(prev => !prev);
  }, []);

  const toggleShowAllDue = useCallback(() => {
    setShowAllDue(prev => !prev);
  }, []);

  const toggleShowAllCompleted = useCallback(() => {
    setShowAllCompleted(prev => !prev);
  }, []);

  const toggleShowAllFiltered = useCallback(() => {
    setShowAllFiltered(prev => !prev);
  }, []);

  const addTopic = useCallback(async (topic: string, notes: string, studyDate: string) => {
    const item = createSpacedRepetitionItem(topic, new Date(studyDate), notes || undefined);
    await addSpacedRepetitionItem(item);
  }, [addSpacedRepetitionItem]);

  const completeRevision = useCallback(async (item: SpacedRepetitionItem) => {
    const updatedItem = markReviewComplete(item);
    await updateSpacedRepetitionItem(updatedItem);
  }, [updateSpacedRepetitionItem]);

  const rescheduleItem = useCallback(async (item: SpacedRepetitionItem) => {
    const updatedItem = rescheduleReview(item, new Date());
    await updateSpacedRepetitionItem(updatedItem);
  }, [updateSpacedRepetitionItem]);

  const handleTopicClick = useCallback((item: SpacedRepetitionItem) => {
    setSelectedTopic(item);
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    await deleteSpacedRepetitionItem(id);
  }, [deleteSpacedRepetitionItem]);

  // Memoized event handlers to prevent unnecessary re-renders
  const memoizedHandlers = useMemo(() => ({
    onComplete: completeRevision,
    onReschedule: rescheduleItem,
    onDelete: deleteItem,
    onClick: handleTopicClick
  }), [completeRevision, rescheduleItem, deleteItem, handleTopicClick]);

  // Memoized RevisionItem component to prevent unnecessary re-renders
  const RevisionItem = React.memo<{ 
    item: SpacedRepetitionItem; 
    showActions?: boolean;
    onClick: (item: SpacedRepetitionItem) => void;
    onComplete: (item: SpacedRepetitionItem) => void;
    onReschedule: (item: SpacedRepetitionItem) => void;
    onDelete: (id: string) => void;
  }>(({ 
    item, 
    showActions = true,
    onClick,
    onComplete,
    onReschedule,
    onDelete
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`p-4 rounded-lg border border-l-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
        item.completed 
          ? 'bg-green-50 border-green-200 border-l-green-500 hover:bg-green-100'
          : isPast(item.nextReview) || isToday(item.nextReview)
          ? 'bg-red-50 border-red-200 border-l-red-500 hover:bg-red-100'
          : 'bg-blue-50 border-blue-200 border-l-blue-500 hover:bg-blue-100'
      }`}
      onClick={() => onClick(item)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(item)}
            <h4 className="font-medium text-neutral-800 truncate">{item.topic}</h4>
            {item.notes && (
              <FileText size={14} className="text-neutral-500 flex-shrink-0" />
            )}
          </div>
          
          <div className="text-sm text-neutral-600 space-y-1">
            <div className="flex items-center space-x-4 flex-wrap">
              <span>Study Date: {format(item.studyDate, 'MMM dd, yyyy')}</span>
              <span className={getStatusColor(item)}>
                Next Revision: {format(item.nextReview, 'MMM dd, yyyy')}
              </span>
            </div>
            <div className="flex items-center space-x-4 flex-wrap">
              <span>Revisions: {item.reviewCount}/8</span>
              {item.missedDates.length > 0 && (
                <span className="text-red-600">Missed: {item.missedDates.length}</span>
              )}
            </div>
          </div>
        </div>

        {showActions && !item.completed && (
          <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
            {(isPast(item.nextReview) || isToday(item.nextReview)) && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onComplete(item);
                  }}
                  className="btn-primary text-xs px-3 py-1"
                >
                  Complete
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onReschedule(item);
                  }}
                  className="btn-secondary text-xs px-3 py-1"
                >
                  Reschedule
                </button>
              </>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="text-red-600 hover:text-red-800 p-1"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  ));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-neutral-800">Spaced Repetition</h2>
        <button
          onClick={() => setIsAddingTopic(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Topic</span>
        </button>
      </div>

      {/* Add Topic Form */}
      <AddTopicForm
        isOpen={isAddingTopic}
        onClose={() => setIsAddingTopic(false)}
        onAdd={addTopic}
      />

      {/* Topic Details Modal */}
      <TopicModal
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
        onComplete={completeRevision}
        onReschedule={rescheduleItem}
      />

      {/* Stats & Filter Cards */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-neutral-800">Categories</h3>
          {currentFilter !== 'all' && (
            <button
              onClick={() => setCurrentFilter('all')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1"
            >
              <Filter size={14} />
              <span>Show All ({topicCategories.all.length})</span>
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => toggleFilter('dueRevision')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'dueRevision'
                ? 'bg-red-100 border-red-300 ring-2 ring-red-200'
                : 'bg-red-50 border-red-200 hover:bg-red-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'dueRevision' ? 'bg-red-600' : 'bg-red-500'
              }`}>
                <AlertCircle className="text-white" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-700">{topicCategories.dueRevision.length}</div>
                <div className="text-red-600 text-sm">Due for Revision</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => toggleFilter('upcomingRevisions')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'upcomingRevisions'
                ? 'bg-blue-100 border-blue-300 ring-2 ring-blue-200'
                : 'bg-blue-50 border-blue-200 hover:bg-blue-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'upcomingRevisions' ? 'bg-blue-600' : 'bg-blue-500'
              }`}>
                <Calendar className="text-white" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-700">{topicCategories.upcomingRevisions.length}</div>
                <div className="text-blue-600 text-sm">Upcoming Revisions</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => toggleFilter('completed')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'completed'
                ? 'bg-green-100 border-green-300 ring-2 ring-green-200'
                : 'bg-green-50 border-green-200 hover:bg-green-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'completed' ? 'bg-green-600' : 'bg-green-500'
              }`}>
                <CheckCircle2 className="text-white" size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-700">{topicCategories.completed.length}</div>
                <div className="text-green-600 text-sm">Completed Topics</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Filtered Topic Display */}
      {currentFilter === 'all' ? (
        // Show all categories when not filtered
        <div className="space-y-6">
          {/* Due for Revision */}
          {topicCategories.dueRevision.length > 0 && (
            <div className="card border-red-200 bg-red-50">
              <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center space-x-2">
                <AlertCircle className="text-red-600" size={20} />
                <span>Due for Revision ({topicCategories.dueRevision.length})</span>
              </h3>
              <div className="space-y-3">
                <AnimatePresence>
                  {(showAllDue 
                    ? topicCategories.dueRevision 
                    : topicCategories.dueRevision.slice(0, 5)
                  ).map((item) => (
                    <RevisionItem 
                      key={item.id} 
                      item={item}
                      showActions={true}
                      onClick={memoizedHandlers.onClick}
                      onComplete={memoizedHandlers.onComplete}
                      onReschedule={memoizedHandlers.onReschedule}
                      onDelete={memoizedHandlers.onDelete}
                    />
                  ))}
                </AnimatePresence>
                {topicCategories.dueRevision.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllDue}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllDue 
                          ? 'Show less' 
                          : `And ${topicCategories.dueRevision.length - 5} more due revisions...`
                        }
                      </span>
                      {showAllDue ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Upcoming Revisions */}
          {topicCategories.upcomingRevisions.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
                <Calendar className="text-blue-600" size={20} />
                <span>Upcoming Revisions ({topicCategories.upcomingRevisions.length})</span>
              </h3>
              <div className="space-y-3">
                <AnimatePresence>
                  {(showAllUpcoming 
                    ? topicCategories.upcomingRevisions 
                    : topicCategories.upcomingRevisions.slice(0, 5)
                  ).map((item) => (
                    <RevisionItem 
                      key={item.id} 
                      item={item}
                      showActions={false}
                      onClick={memoizedHandlers.onClick}
                      onComplete={memoizedHandlers.onComplete}
                      onReschedule={memoizedHandlers.onReschedule}
                      onDelete={memoizedHandlers.onDelete}
                    />
                  ))}
                </AnimatePresence>
                {topicCategories.upcomingRevisions.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllUpcoming}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllUpcoming 
                          ? 'Show less' 
                          : `And ${topicCategories.upcomingRevisions.length - 5} more upcoming revisions...`
                        }
                      </span>
                      {showAllUpcoming ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Completed Topics */}
          {topicCategories.completed.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
                <CheckCircle2 className="text-green-600" size={20} />
                <span>Completed Topics ({topicCategories.completed.length})</span>
              </h3>
              <div className="space-y-3">
                <AnimatePresence>
                  {(showAllCompleted 
                    ? topicCategories.completed.slice().reverse()
                    : topicCategories.completed.slice(-5).reverse()
                  ).map((item) => (
                    <RevisionItem 
                      key={item.id} 
                      item={item}
                      showActions={false}
                      onClick={memoizedHandlers.onClick}
                      onComplete={memoizedHandlers.onComplete}
                      onReschedule={memoizedHandlers.onReschedule}
                      onDelete={memoizedHandlers.onDelete}
                    />
                  ))}
                </AnimatePresence>
                {topicCategories.completed.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllCompleted}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllCompleted 
                          ? 'Show less' 
                          : `And ${topicCategories.completed.length - 5} more completed topics...`
                        }
                      </span>
                      {showAllCompleted ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        // Show filtered topics
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {currentFilter === 'dueRevision' && <AlertCircle className="text-red-600" size={20} />}
              {currentFilter === 'upcomingRevisions' && <Calendar className="text-blue-600" size={20} />}
              {currentFilter === 'completed' && <CheckCircle2 className="text-green-600" size={20} />}
              <span className="capitalize">
                {currentFilter === 'dueRevision' ? 'Due for Revision' : 
                 currentFilter === 'upcomingRevisions' ? 'Upcoming Revisions' :
                 'Completed Topics'} ({filteredTopics.length})
              </span>
            </div>
            <button
              onClick={() => setCurrentFilter('all')}
              className="text-sm text-neutral-500 hover:text-neutral-700"
            >
              Clear Filter
            </button>
          </h3>
          
          {filteredTopics.length > 0 ? (
            <div className="space-y-3">
              <AnimatePresence>
                {(showAllFiltered 
                  ? filteredTopics 
                  : filteredTopics.slice(0, 5)
                ).map((item) => (
                  <RevisionItem 
                    key={item.id} 
                    item={item}
                    showActions={currentFilter === 'dueRevision'}
                    onClick={memoizedHandlers.onClick}
                    onComplete={memoizedHandlers.onComplete}
                    onReschedule={memoizedHandlers.onReschedule}
                    onDelete={memoizedHandlers.onDelete}
                  />
                ))}
              </AnimatePresence>
              {filteredTopics.length > 5 && (
                <div className="text-center py-2">
                  <button
                    onClick={toggleShowAllFiltered}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>
                      {showAllFiltered 
                        ? 'Show less' 
                        : `And ${filteredTopics.length - 5} more ${
                            currentFilter === 'dueRevision' ? 'due revisions' : 
                            currentFilter === 'upcomingRevisions' ? 'upcoming revisions' :
                            'completed topics'
                          }...`
                      }
                    </span>
                    {showAllFiltered ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-neutral-500">
              <BookOpen className="mx-auto mb-2" size={32} />
              <p>No {currentFilter === 'dueRevision' ? 'revisions due' : 
                      currentFilter === 'upcomingRevisions' ? 'upcoming revisions' :
                      'completed topics'} found</p>
            </div>
          )}
        </div>
      )}

      {/* Empty State - All topics */}
      {topicCategories.all.length === 0 && (
        <div className="card text-center py-12">
          <BookOpen className="mx-auto mb-4 text-neutral-400" size={48} />
          <h3 className="text-lg font-medium text-neutral-800 mb-2">No Topics Added Yet</h3>
          <p className="text-neutral-600 mb-4">
            Start building your spaced repetition schedule by adding topics to revise
          </p>
          <button
            onClick={() => setIsAddingTopic(true)}
            className="btn-primary"
          >
            Add Your First Topic
          </button>
        </div>
      )}
    </div>
  );
};

export default SpacedRepetition;
