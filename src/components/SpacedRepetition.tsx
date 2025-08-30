import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, CheckCircle2, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { format, isToday, isPast } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { createSpacedRepetitionItem, markReviewComplete, rescheduleReview, getUpcomingReviews, getPendingReviews } from '../utils/spacedRepetition';
import StyledDatePicker from './common/StyledDatePicker';

const SpacedRepetition: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  const [studyDate, setStudyDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const upcomingReviews = getUpcomingReviews(state.spacedRepetition);
  const pendingReviews = getPendingReviews(state.spacedRepetition);
  const completedTopics = state.spacedRepetition.filter(item => item.completed);

  const addTopic = () => {
    if (newTopic.trim()) {
      const item = createSpacedRepetitionItem(newTopic.trim(), new Date(studyDate));
      dispatch({ type: 'ADD_SPACED_REPETITION', payload: item });
      setNewTopic('');
      setIsAddingTopic(false);
    }
  };

  const completeReview = (item: any) => {
    const updatedItem = markReviewComplete(item);
    dispatch({ type: 'UPDATE_SPACED_REPETITION', payload: updatedItem });
  };

  const rescheduleItem = (item: any) => {
    const updatedItem = rescheduleReview(item, new Date());
    dispatch({ type: 'UPDATE_SPACED_REPETITION', payload: updatedItem });
  };

  const deleteItem = (id: string) => {
    dispatch({ type: 'DELETE_SPACED_REPETITION', payload: id });
  };

  const getStatusColor = (item: any) => {
    if (item.completed) return 'text-green-600';
    if (isPast(item.nextReview) || isToday(item.nextReview)) return 'text-red-600';
    return 'text-blue-600';
  };

  const getStatusIcon = (item: any) => {
    if (item.completed) return <CheckCircle2 size={16} className="text-green-600" />;
    if (isPast(item.nextReview) || isToday(item.nextReview)) return <AlertCircle size={16} className="text-red-600" />;
    return <Clock size={16} className="text-blue-600" />;
  };

  const ReviewItem: React.FC<{ item: any; showActions?: boolean }> = ({ item, showActions = true }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`p-4 rounded-lg border-l-4 ${
        item.completed 
          ? 'bg-green-50 border-green-500'
          : isPast(item.nextReview) || isToday(item.nextReview)
          ? 'bg-red-50 border-red-500'
          : 'bg-blue-50 border-blue-500'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(item)}
            <h4 className="font-medium text-gray-800">{item.topic}</h4>
          </div>
          
          <div className="text-sm text-gray-600 space-y-1">
            <div className="flex items-center space-x-4">
              <span>Study Date: {format(item.studyDate, 'MMM dd, yyyy')}</span>
              <span className={getStatusColor(item)}>
                Next Review: {format(item.nextReview, 'MMM dd, yyyy')}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span>Reviews: {item.reviewCount}/8</span>
              {item.missedDates.length > 0 && (
                <span className="text-red-600">Missed: {item.missedDates.length}</span>
              )}
            </div>
          </div>
        </div>

        {showActions && !item.completed && (
          <div className="flex items-center space-x-2 ml-4">
            {(isPast(item.nextReview) || isToday(item.nextReview)) && (
              <>
                <button
                  onClick={() => completeReview(item)}
                  className="btn-primary text-xs px-3 py-1"
                >
                  Complete
                </button>
                <button
                  onClick={() => rescheduleItem(item)}
                  className="btn-secondary text-xs px-3 py-1"
                >
                  Reschedule
                </button>
              </>
            )}
            <button
              onClick={() => deleteItem(item.id)}
              className="text-red-600 hover:text-red-800 p-1"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Spaced Repetition</h2>
        <button
          onClick={() => setIsAddingTopic(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Topic</span>
        </button>
      </div>

      {/* Add Topic Modal */}
      <AnimatePresence>
        {isAddingTopic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setIsAddingTopic(false)}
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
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
                  <h4 className="font-medium text-gray-800 mb-2">Review Schedule</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>Day 1, 3, 5, 7, 14, 21, 28, 30</div>
                    <div className="text-xs">First review will be scheduled for tomorrow</div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={addTopic}
                    className="btn-primary flex-1"
                    disabled={!newTopic.trim()}
                  >
                    Add Topic
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingTopic(false);
                      setNewTopic('');
                    }}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <AlertCircle className="text-white" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-red-700">{upcomingReviews.length}</div>
              <div className="text-red-600">Due for Review</div>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Calendar className="text-white" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-700">{pendingReviews.length}</div>
              <div className="text-blue-600">Upcoming Reviews</div>
            </div>
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <CheckCircle2 className="text-white" size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-green-700">{completedTopics.length}</div>
              <div className="text-green-600">Completed Topics</div>
            </div>
          </div>
        </div>
      </div>

      {/* Due for Review */}
      {upcomingReviews.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <AlertCircle className="text-red-600" size={20} />
            <span>Due for Review ({upcomingReviews.length})</span>
          </h3>
          <div className="space-y-3">
            {upcomingReviews.map((item) => (
              <ReviewItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Reviews */}
      {pendingReviews.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Calendar className="text-blue-600" size={20} />
            <span>Upcoming Reviews ({pendingReviews.length})</span>
          </h3>
          <div className="space-y-3">
            {pendingReviews.slice(0, 5).map((item) => (
              <ReviewItem key={item.id} item={item} showActions={false} />
            ))}
            {pendingReviews.length > 5 && (
              <div className="text-center text-gray-500 text-sm py-2">
                And {pendingReviews.length - 5} more...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completed Topics */}
      {completedTopics.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <CheckCircle2 className="text-green-600" size={20} />
            <span>Completed Topics ({completedTopics.length})</span>
          </h3>
          <div className="space-y-3">
            {completedTopics.slice(0, 3).map((item) => (
              <ReviewItem key={item.id} item={item} showActions={false} />
            ))}
            {completedTopics.length > 3 && (
              <div className="text-center text-gray-500 text-sm py-2">
                And {completedTopics.length - 3} more completed...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {state.spacedRepetition.length === 0 && (
        <div className="card text-center py-12">
          <Calendar className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No Topics Added Yet</h3>
          <p className="text-gray-600 mb-4">
            Start building your spaced repetition schedule by adding topics to review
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
