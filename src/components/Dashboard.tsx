import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Calendar, 
  AlertCircle, 
  BookOpen, 
  Settings,
  CheckCircle2,
  Timer,
  Target
} from 'lucide-react';
import { format, differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds, isToday, isPast } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { getUpcomingReviews, getPendingReviews } from '../utils/spacedRepetition';
import { formatStudyTime } from '../utils/clatCalculations';

const Dashboard: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isCountdownModalOpen, setIsCountdownModalOpen] = useState(false);
  const [countdownForm, setCountdownForm] = useState({
    title: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: '',
  });

  const upcomingReviews = getUpcomingReviews(state.spacedRepetition);
  const pendingReviews = getPendingReviews(state.spacedRepetition);
  const overdueTodos = state.todos.filter(todo => 
    !todo.completed && todo.dueDate && isPast(todo.dueDate) && !isToday(todo.dueDate)
  );
  const todayTodos = state.todos.filter(todo => 
    !todo.completed && (!todo.dueDate || isToday(todo.dueDate))
  );

  const setCountdownTimer = () => {
    if (countdownForm.title && countdownForm.endDate) {
      dispatch({
        type: 'SET_COUNTDOWN_TIMER',
        payload: {
          title: countdownForm.title,
          startDate: new Date(countdownForm.startDate),
          endDate: new Date(countdownForm.endDate),
        },
      });
      setIsCountdownModalOpen(false);
      setCountdownForm({ title: '', startDate: format(new Date(), 'yyyy-MM-dd'), endDate: '' });
    }
  };

  const CountdownDisplay: React.FC = () => {
    const [timeLeft, setTimeLeft] = useState<{
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
      if (!state.countdownTimer) return;

      const updateCountdown = () => {
        const now = new Date();
        const end = new Date(state.countdownTimer!.endDate);
        
        if (now >= end) {
          setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
          return;
        }

        const days = differenceInDays(end, now);
        const hours = differenceInHours(end, now) % 24;
        const minutes = differenceInMinutes(end, now) % 60;
        const seconds = differenceInSeconds(end, now) % 60;

        setTimeLeft({ days, hours, minutes, seconds });
      };

      updateCountdown();
      const interval = setInterval(updateCountdown, 1000);

      return () => clearInterval(interval);
    }, [state.countdownTimer]);

    if (!state.countdownTimer) return null;

    return (
      <div className="card bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center space-x-2">
            <Timer className="text-red-600" size={20} />
            <span>{state.countdownTimer.title}</span>
          </h3>
          <button
            onClick={() => dispatch({ type: 'SET_COUNTDOWN_TIMER', payload: null })}
            className="text-red-600 hover:text-red-800 text-sm"
          >
            Remove
          </button>
        </div>
        
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-white/70 p-3 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{timeLeft.days}</div>
            <div className="text-sm text-gray-600">Days</div>
          </div>
          <div className="bg-white/70 p-3 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{timeLeft.hours}</div>
            <div className="text-sm text-gray-600">Hours</div>
          </div>
          <div className="bg-white/70 p-3 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{timeLeft.minutes}</div>
            <div className="text-sm text-gray-600">Minutes</div>
          </div>
          <div className="bg-white/70 p-3 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{timeLeft.seconds}</div>
            <div className="text-sm text-gray-600">Seconds</div>
          </div>
        </div>
        
        <div className="text-center text-sm text-gray-600 mt-3">
          Until {format(state.countdownTimer.endDate, 'MMM dd, yyyy')}
        </div>
      </div>
    );
  };

  const StudyTimeDisplay: React.FC = () => {
    return (
      <div className="card bg-gradient-to-r from-primary-50 to-warm-50 border-primary-200">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-primary-500 rounded-lg">
            <BookOpen className="text-white" size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-primary-700">
              {formatStudyTime(state.totalStudyTime)}
            </div>
            <div className="text-primary-600">Total Study Time</div>
            <div className="text-sm text-gray-600">
              {state.studySessions.length} study sessions completed
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TaskSummary: React.FC = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <AlertCircle className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-red-700">{upcomingReviews.length}</div>
              <div className="text-red-600 text-sm">Due Reviews</div>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Calendar className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-blue-700">{pendingReviews.length}</div>
              <div className="text-blue-600 text-sm">Scheduled Reviews</div>
            </div>
          </div>
        </div>

        <div className="card bg-orange-50 border-orange-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-500 rounded-lg">
              <AlertCircle className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-orange-700">{overdueTodos.length}</div>
              <div className="text-orange-600 text-sm">Overdue Tasks</div>
            </div>
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <Target className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-green-700">{todayTodos.length}</div>
              <div className="text-green-600 text-sm">Today's Tasks</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const QuickReviewsList: React.FC = () => {
    if (upcomingReviews.length === 0) return null;

    return (
      <div className="card border-red-200 bg-red-50">
        <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center space-x-2">
          <AlertCircle className="text-red-600" size={20} />
          <span>Reviews Due Today</span>
        </h3>
        
        <div className="space-y-3">
          {upcomingReviews.slice(0, 5).map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-white/70 rounded-lg"
            >
              <div>
                <div className="font-medium text-gray-800">{review.topic}</div>
                <div className="text-sm text-gray-600">
                  Review {review.reviewCount + 1}/8 • Due {format(review.nextReview, 'MMM dd')}
                </div>
              </div>
              <div className="text-red-600">
                <Clock size={16} />
              </div>
            </motion.div>
          ))}
          
          {upcomingReviews.length > 5 && (
            <div className="text-center text-gray-600 text-sm py-2">
              And {upcomingReviews.length - 5} more reviews due...
            </div>
          )}
        </div>
      </div>
    );
  };

  const TodayTasksList: React.FC = () => {
    if (todayTodos.length === 0) return null;

    return (
      <div className="card">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
          <Target className="text-green-600" size={20} />
          <span>Today's Tasks</span>
        </h3>
        
        <div className="space-y-3">
          {todayTodos.slice(0, 5).map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
            >
              <button
                onClick={() => dispatch({
                  type: 'UPDATE_TODO',
                  payload: { ...todo, completed: true },
                })}
                className="w-5 h-5 rounded-full border-2 border-gray-300 hover:border-green-500 flex items-center justify-center transition-colors"
              >
                {todo.completed && <CheckCircle2 size={12} className="text-green-500" />}
              </button>
              <div className="flex-1">
                <div className="text-gray-800">{todo.text}</div>
                {todo.dueDate && (
                  <div className="text-sm text-gray-600">
                    Due: {format(todo.dueDate, 'MMM dd, yyyy')}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          
          {todayTodos.length > 5 && (
            <div className="text-center text-gray-600 text-sm py-2">
              And {todayTodos.length - 5} more tasks for today...
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Study Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your study progress overview.</p>
        </div>
        
        {!state.countdownTimer && (
          <button
            onClick={() => setIsCountdownModalOpen(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Clock size={20} />
            <span>Set Deadline</span>
          </button>
        )}
      </div>

      {/* Study Time Display */}
      <StudyTimeDisplay />

      {/* Countdown Timer */}
      <CountdownDisplay />

      {/* Task Summary */}
      <TaskSummary />

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickReviewsList />
        <TodayTasksList />
      </div>

      {/* Upcoming Reviews Preview */}
      {pendingReviews.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Calendar className="text-blue-600" size={20} />
            <span>Upcoming Reviews</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingReviews.slice(0, 6).map((review) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
              >
                <div className="font-medium text-gray-800">{review.topic}</div>
                <div className="text-sm text-gray-600 mt-1">
                  Review {review.reviewCount + 1}/8
                </div>
                <div className="text-sm text-blue-600 mt-1">
                  {format(review.nextReview, 'MMM dd, yyyy')}
                </div>
              </motion.div>
            ))}
          </div>
          
          {pendingReviews.length > 6 && (
            <div className="text-center text-gray-600 text-sm py-2 mt-4">
              And {pendingReviews.length - 6} more scheduled reviews...
            </div>
          )}
        </div>
      )}

      {/* Set Countdown Modal */}
      <AnimatePresence>
        {isCountdownModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setIsCountdownModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4">Set Deadline Timer</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deadline Title
                  </label>
                  <input
                    type="text"
                    value={countdownForm.title}
                    onChange={(e) => setCountdownForm(prev => ({ ...prev, title: e.target.value }))}
                    className="input-field"
                    placeholder="e.g., CLAT 2024, Board Exams..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={countdownForm.startDate}
                      onChange={(e) => setCountdownForm(prev => ({ ...prev, startDate: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={countdownForm.endDate}
                      onChange={(e) => setCountdownForm(prev => ({ ...prev, endDate: e.target.value }))}
                      className="input-field"
                      min={countdownForm.startDate}
                    />
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={setCountdownTimer}
                    className="btn-primary flex-1"
                    disabled={!countdownForm.title || !countdownForm.endDate}
                  >
                    Set Timer
                  </button>
                  <button
                    onClick={() => {
                      setIsCountdownModalOpen(false);
                      setCountdownForm({ title: '', startDate: format(new Date(), 'yyyy-MM-dd'), endDate: '' });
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

      {/* Empty State */}
      {upcomingReviews.length === 0 && todayTodos.length === 0 && pendingReviews.length === 0 && (
        <div className="card text-center py-12">
          <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">Ready to Start Studying!</h3>
          <p className="text-gray-600">
            Add some topics for spaced repetition and tasks to see them here
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
