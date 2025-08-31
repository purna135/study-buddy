import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Calendar, 
  AlertCircle, 
  BookOpen, 
  CheckCircle2,
  Timer,
  Target,
  TrendingUp,
  Zap,
  Award,
  BarChart3
} from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { format, differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds, isToday, isPast } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { CountdownTimer } from '../types';
import { getUpcomingReviews, getPendingReviews } from '../utils/spacedRepetition';
import { formatStudyTime } from '../utils/clatCalculations';
import { getDailyStudyData, getStudyStatistics, formatDuration } from '../utils/dashboardAnalytics';
import StyledDatePicker from './common/StyledDatePicker';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Separate component for the Add Deadline form to prevent re-renders
const AddDeadlineForm: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onAddDeadline: (title: string, startDate: string, endDate: string) => void;
}> = React.memo(({ isOpen, onClose, onAddDeadline }) => {
  const [formData, setFormData] = useState({
    title: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: '',
  });

  const handleAddDeadline = useCallback(() => {
    if (formData.title && formData.endDate) {
      onAddDeadline(formData.title, formData.startDate, formData.endDate);
      setFormData({ title: '', startDate: format(new Date(), 'yyyy-MM-dd'), endDate: '' });
    }
  }, [formData, onAddDeadline]);

  const handleClose = useCallback(() => {
    onClose();
    setFormData({ title: '', startDate: format(new Date(), 'yyyy-MM-dd'), endDate: '' });
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-neutral-800 mb-4">Add New Deadline</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Deadline Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="input-field"
              placeholder="e.g., CLAT 2024, Board Exams..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Start Date
              </label>
              <StyledDatePicker
                value={formData.startDate}
                onChange={(value) => setFormData(prev => ({ ...prev, startDate: value }))}
                placeholder="Select start date"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                End Date (Deadline)
              </label>
              <StyledDatePicker
                value={formData.endDate}
                onChange={(value) => setFormData(prev => ({ ...prev, endDate: value }))}
                placeholder="Select deadline"
                min={formData.startDate}
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleAddDeadline}
              className="btn-primary flex-1"
              disabled={!formData.title || !formData.endDate}
            >
              Add Deadline
            </button>
            <button
              onClick={handleClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

interface DashboardProps {
  onNavigateToTab: (tab: 'dashboard' | 'pomodoro' | 'spaced-repetition' | 'todos' | 'clat-sectional' | 'clat-mock') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigateToTab }) => {
  const { state, dispatch } = useApp();
  const [isCountdownModalOpen, setIsCountdownModalOpen] = useState(false);

  const upcomingRevisions = getUpcomingReviews(state.spacedRepetition);
  const pendingRevisions = getPendingReviews(state.spacedRepetition);
  
  // Combined overdue and today's tasks, sorted by due date (older to newer)
  const urgentTasks = useMemo(() => {
    const combinedTasks = [
      ...state.todos.filter(todo => 
        !todo.completed && todo.dueDate && (isPast(todo.dueDate) || isToday(todo.dueDate))
      ),
      ...state.todos.filter(todo => 
        !todo.completed && !todo.dueDate
      )
    ];
    
    return combinedTasks.sort((a, b) => {
      // Tasks with no due date go to the end
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      
      // Sort by due date (older first)
      return a.dueDate.getTime() - b.dueDate.getTime();
    });
  }, [state.todos]);

  const handleAddDeadline = useCallback((title: string, startDate: string, endDate: string) => {
    dispatch({
      type: 'ADD_COUNTDOWN_TIMER',
      payload: {
        id: Date.now().toString(),
        title,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });
    setIsCountdownModalOpen(false);
  }, [dispatch]);

  const removeCountdownTimer = useCallback((id: string) => {
    dispatch({
      type: 'DELETE_COUNTDOWN_TIMER',
      payload: id,
    });
  }, [dispatch]);

  const CompactCountdownTimer: React.FC<{ timer: CountdownTimer }> = ({ timer }) => {
    const [timeLeft, setTimeLeft] = useState<{
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
      const updateCountdown = () => {
        const now = new Date();
        const end = new Date(timer.endDate);
        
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
    }, [timer.endDate]);

    const formatCompactTime = () => {
      const parts = [];
      if (timeLeft.days > 0) parts.push(`${timeLeft.days}d`);
      if (timeLeft.hours > 0 || timeLeft.days > 0) parts.push(`${timeLeft.hours}h`);
      if (timeLeft.minutes > 0 || timeLeft.hours > 0 || timeLeft.days > 0) parts.push(`${timeLeft.minutes}m`);
      parts.push(`${timeLeft.seconds}s`);
      return parts.join(' ');
    };

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-3 hover:shadow-md transition-all"
      >
        <div className="flex items-center justify-between">
          {/* Timer Info */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <Timer className="text-white" size={16} />
            </div>
            <div>
              <div className="font-bold text-gray-800 text-base">{timer.title}</div>
              <div className="text-xs text-neutral-600">
                Due {format(timer.endDate, 'MMM dd, yyyy')}
              </div>
            </div>
          </div>

          {/* Countdown Display */}
          <div className="flex items-center space-x-3">
            <div className="font-mono text-lg font-bold text-red-600 bg-white/80 px-3 py-1 rounded-lg">
              {formatCompactTime()}
            </div>
            <button
              onClick={() => removeCountdownTimer(timer.id)}
              className="text-red-600 hover:text-red-800 hover:bg-red-100 p-1 rounded transition-colors"
              title="Remove deadline"
            >
              ✕
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const UltraCompactTimer: React.FC<{ timer: CountdownTimer }> = ({ timer }) => {
    const [timeLeft, setTimeLeft] = useState<{
      days: number;
      hours: number;
      minutes: number;
      seconds: number;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
      const updateCountdown = () => {
        const now = new Date();
        const end = new Date(timer.endDate);
        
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
    }, [timer.endDate]);

    const formatCompactTime = () => {
      const parts = [];
      if (timeLeft.days > 0) parts.push(`${timeLeft.days}d`);
      if (timeLeft.hours > 0 || timeLeft.days > 0) parts.push(`${timeLeft.hours}h`);
      if (timeLeft.minutes > 0 || timeLeft.hours > 0 || timeLeft.days > 0) parts.push(`${timeLeft.minutes}m`);
      parts.push(`${timeLeft.seconds}s`);
      return parts.join(' ');
    };

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-3 hover:shadow-sm transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Timer className="text-red-600" size={14} />
            <div>
              <div className="font-semibold text-gray-800 text-base">{timer.title}</div>
              <div className="text-xs text-neutral-600">{format(timer.endDate, 'MMM dd')}</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="font-mono text-sm font-bold text-red-600 bg-white/80 px-2 py-1 rounded">
              {formatCompactTime()}
            </div>
            <button
              onClick={() => removeCountdownTimer(timer.id)}
              className="text-red-600 hover:text-red-800 hover:bg-red-100 w-6 h-6 rounded text-xs flex items-center justify-center transition-colors"
              title="Remove deadline"
            >
              ✕
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const CountdownTimersDisplay: React.FC = () => {
    if (state.countdownTimers.length === 0) return null;

    const timerCount = state.countdownTimers.length;
    
    // Adaptive layout based on number of deadlines
    const getGridLayout = () => {
      if (timerCount === 1) return 'grid-cols-1';                    // Single deadline - full width
      if (timerCount === 2) return 'grid-cols-1 lg:grid-cols-2';    // Two deadlines - side by side
      if (timerCount <= 4) return 'grid-cols-1 lg:grid-cols-2';     // 3-4 deadlines - compact layout
      return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';           // 5+ deadlines - ultra-compact
    };

    const useUltraCompact = timerCount > 4;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
            <Timer className="text-red-600" size={20} />
            <span>Active Deadlines</span>
            <span className="text-sm font-normal text-gray-500">
              ({timerCount})
            </span>
          </h3>
        </div>
        
        <div className={`grid ${getGridLayout()} gap-2`}>
          {state.countdownTimers.map((timer) => (
            useUltraCompact ? (
              <UltraCompactTimer key={timer.id} timer={timer} />
            ) : (
              <CompactCountdownTimer key={timer.id} timer={timer} />
            )
          ))}
        </div>
      </div>
    );
  };

    const StudyAnalyticsSection: React.FC = () => {
    const dailyData = getDailyStudyData(state, 14);
    const statistics = getStudyStatistics(state);

    const chartData = useMemo(() => ({
      labels: dailyData.map(d => d.date),
      datasets: [
        {
          label: 'Daily Study Time',
          data: dailyData.map(d => d.studyTime / 60), // Convert to hours
          borderColor: 'rgb(234, 179, 8)', // primary-500
          backgroundColor: 'rgba(234, 179, 8, 0.1)', // primary-500 with transparency
          fill: true,
          tension: 0.4,
          pointBackgroundColor: 'rgb(234, 179, 8)',
          pointBorderColor: 'rgb(161, 98, 7)', // primary-600
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    }), [dailyData]);

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false, // Hide legend for cleaner look
        },
        title: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const hours = context.parsed.y;
              const totalMinutes = Math.round(hours * 60);
              const fullHours = Math.floor(totalMinutes / 60);
              const minutes = totalMinutes % 60;
              return `${fullHours}h ${minutes}m study time`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Hours',
            color: 'rgb(115, 115, 115)', // neutral-500
          },
          grid: {
            color: 'rgba(115, 115, 115, 0.1)',
          },
          ticks: {
            color: 'rgb(115, 115, 115)',
            callback: function(value: any) {
              const numValue = Number(value);
              // For values less than 1 hour, show in minutes
              if (numValue < 1 && numValue > 0) {
                const minutes = Math.round(numValue * 60);
                return `${minutes}m`;
              }
              // For 1 hour and above, show in hours (rounded to avoid decimals)
              if (numValue >= 1) {
                const roundedHours = Math.round(numValue * 10) / 10; // Round to 1 decimal place
                return roundedHours % 1 === 0 ? `${Math.round(roundedHours)}h` : `${roundedHours}h`;
              }
              return '0';
            },
            // Dynamic step size based on data range
            maxTicksLimit: 8, // Limit number of ticks for clean display
          },
          afterDataLimits: function(scale: any) {
            // Dynamic step size and range based on max value
            const maxValue = scale.max;
            if (maxValue <= 0.5) {
              // For sessions up to 30 minutes: show full 30min context with 5-minute intervals
              scale.options.ticks.stepSize = 0.083; // 5 minutes (5/60)
              scale.max = 0.5; // Always show up to 30 minutes for context
            } else if (maxValue <= 2) {
              // For sessions 30 minutes to 2 hours: 10-minute intervals
              scale.options.ticks.stepSize = 0.167; // 10 minutes
            } else if (maxValue <= 6) {
              // For sessions 2-6 hours: 30-minute intervals  
              scale.options.ticks.stepSize = 0.5; // 30 minutes
            } else {
              // For longer sessions: 1-hour intervals
              scale.options.ticks.stepSize = 1; // 1 hour
            }
          }
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: 'rgb(115, 115, 115)',
            maxTicksLimit: 7, // Show fewer labels for cleaner look
          },
        },
      },
    };

    return (
      <div className="card bg-gradient-to-r from-primary-50 to-warm-50 border-primary-200">
        <div className="grid grid-cols-1 lg:grid-cols-8 gap-6">
          {/* Left Side: Heading + Chart */}
          <div className="lg:col-span-6">
            {/* Heading Section */}
            <div className="mb-3">
              <h3 className="text-lg font-bold text-primary-800 flex items-center space-x-2">
                <BarChart3 className="text-primary-600" size={20} />
                <span>Study Analytics</span>
              </h3>
              <p className="text-primary-700 text-sm">Your learning progress over the last 14 days</p>
            </div>
            
            {/* Chart Section */}
            <div className="bg-white/60 p-4 rounded-lg border border-primary-200/50">
              <div className="h-64">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Right Side: Statistics matching left side height */}
          <div className="lg:col-span-2">
            <div className="flex flex-col justify-between space-y-1" style={{ height: '340px' }}>
              {/* Total Study Time */}
              <div className="bg-white/60 p-2 rounded-lg border border-primary-200/50 flex-grow flex items-center">
                <div className="flex items-center space-x-3 w-full">
                  <div className="p-2 bg-primary-600 rounded-lg shrink-0">
                    <BookOpen className="text-white" size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-primary-800">
                      {formatStudyTime(statistics.totalStudyTime)}
                    </div>
                    <div className="text-primary-700 text-sm">Total Study Time</div>
                  </div>
                </div>
              </div>

              {/* Current Streak */}
              <div className="bg-white/60 p-2 rounded-lg border border-primary-200/50 flex-grow flex items-center">
                <div className="flex items-center space-x-3 w-full">
                  <div className="p-2 bg-orange-500 rounded-lg shrink-0">
                    <Zap className="text-white" size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-orange-700">
                      {statistics.currentStreak} {statistics.currentStreak === 1 ? 'day' : 'days'}
                    </div>
                    <div className="text-orange-600 text-sm">Current Streak</div>
                  </div>
                </div>
              </div>

              {/* Average Daily Time */}
              <div className="bg-white/60 p-2 rounded-lg border border-primary-200/50 flex-grow flex items-center">
                <div className="flex items-center space-x-3 w-full">
                  <div className="p-2 bg-blue-500 rounded-lg shrink-0">
                    <TrendingUp className="text-white" size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-blue-700">
                      {formatDuration(statistics.averageDailyTime)}
                    </div>
                    <div className="text-blue-600 text-sm">Daily Average</div>
                  </div>
                </div>
              </div>

              {/* Task Completion Rate */}
              <div className="bg-white/60 p-2 rounded-lg border border-primary-200/50 flex-grow flex items-center">
                <div className="flex items-center space-x-3 w-full">
                  <div className="p-2 bg-green-500 rounded-lg shrink-0">
                    <Award className="text-white" size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-green-700">
                      {statistics.taskCompletionRate}%
                    </div>
                    <div className="text-green-600 text-sm">Task Success</div>
                  </div>
                </div>
              </div>

              {/* Sessions Info */}
              <div className="bg-white/60 p-2 rounded-lg border border-primary-200/50 flex-grow flex items-center">
                <div className="flex items-center space-x-3 w-full">
                  <div className="p-2 bg-purple-500 rounded-lg shrink-0">
                    <Target className="text-white" size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-lg font-bold text-purple-700">
                      {statistics.totalSessions}
                    </div>
                    <div className="text-purple-600 text-sm">
                      Sessions • Avg {formatDuration(statistics.averageSessionLength)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TaskSummary: React.FC = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-purple-50 border-purple-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500 rounded-lg">
              <AlertCircle className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-purple-700">{upcomingRevisions.length}</div>
              <div className="text-purple-600 text-sm">Due Revisions</div>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Calendar className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-blue-700">{pendingRevisions.length}</div>
              <div className="text-blue-600 text-sm">Scheduled Revisions</div>
            </div>
          </div>
        </div>

        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <AlertCircle className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-red-700">{urgentTasks.length}</div>
              <div className="text-red-600 text-sm">Urgent Tasks</div>
            </div>
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <Target className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-green-700">{state.todos.filter(t => t.completed).length}</div>
              <div className="text-green-600 text-sm">Completed Tasks</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const QuickRevisionsList: React.FC = () => {
    if (upcomingRevisions.length === 0) return null;

    return (
      <div className="card border-purple-200 bg-purple-50">
        <h3 className="text-lg font-bold text-purple-800 mb-3 flex items-center space-x-2">
          <AlertCircle className="text-purple-600" size={20} />
          <span>Revisions Due Today</span>
        </h3>
        
        <div className="space-y-2">
          {upcomingRevisions.slice(0, 5).map((revision) => (
            <motion.div
              key={revision.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-white/70 rounded-lg"
            >
              <div>
                <div className="font-medium text-gray-800">{revision.topic}</div>
                <div className="text-sm text-gray-600">
                  Revisions: {revision.reviewCount}/8 • Due {format(revision.nextReview, 'MMM dd')}
                </div>
              </div>
              <div className="text-red-600">
                <Clock size={16} />
              </div>
            </motion.div>
          ))}
          
          {upcomingRevisions.length > 5 && (
            <div className="text-center py-2">
              <button
                onClick={() => onNavigateToTab('spaced-repetition')}
                className="text-gray-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors"
              >
                And {upcomingRevisions.length - 5} more revisions - View all in Spaced Repetition →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const UrgentTasksList: React.FC = () => {
    if (urgentTasks.length === 0) return null;

    return (
      <div className="card border-green-200 bg-green-50">
        <h3 className="text-lg font-bold text-green-800 mb-3 flex items-center space-x-2">
          <AlertCircle className="text-green-600" size={20} />
          <span>Task List</span>
        </h3>
        
        <div className="space-y-2">
          {urgentTasks.slice(0, 5).map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center space-x-3 p-3 bg-white/70 rounded-lg"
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
                <div className={`${
                  todo.dueDate && isPast(todo.dueDate) && !isToday(todo.dueDate) 
                    ? 'text-red-800 font-medium' 
                    : todo.dueDate && isToday(todo.dueDate)
                    ? 'text-green-800 font-medium'
                    : 'text-gray-800'
                }`}>
                  {todo.text}
                </div>
                {todo.dueDate && (
                  <div className={`text-sm ${
                    isPast(todo.dueDate) && !isToday(todo.dueDate)
                      ? 'text-red-700 font-medium' 
                      : isToday(todo.dueDate)
                      ? 'text-green-700 font-medium'
                      : 'text-gray-700'
                  }`}>
                    {isPast(todo.dueDate) && !isToday(todo.dueDate) && 'Overdue: '}
                    {isToday(todo.dueDate) && 'Due Today: '}
                    {format(todo.dueDate, 'MMM dd, yyyy')}
                  </div>
                )}
                {!todo.dueDate && (
                  <div className="text-sm text-gray-500">No due date</div>
                )}
              </div>
            </motion.div>
          ))}
          
          {urgentTasks.length > 5 && (
            <div className="text-center py-2">
              <button
                onClick={() => onNavigateToTab('todos')}
                className="text-gray-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors"
              >
                And {urgentTasks.length - 5} more tasks - View all in Todo List →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Study Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your study progress overview.</p>
        </div>
        
        <button
          onClick={() => setIsCountdownModalOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Clock size={20} />
          <span>Add Deadline</span>
        </button>
      </div>

      {/* Task Summary */}
      <TaskSummary />

      {/* Study Analytics Section */}
      <StudyAnalyticsSection />

      {/* Countdown Timers */}
      <CountdownTimersDisplay />

      {/* Content Grid - Adaptive Layout */}
      {(upcomingRevisions.length > 0 || urgentTasks.length > 0) && (
        <div className={`grid gap-4 ${
          upcomingRevisions.length > 0 && urgentTasks.length > 0 
            ? 'grid-cols-1 lg:grid-cols-2' 
            : 'grid-cols-1'
        }`}>
          <QuickRevisionsList />
          <UrgentTasksList />
        </div>
      )}

      {/* Upcoming Revisions Preview */}
      {pendingRevisions.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center space-x-2">
            <Calendar className="text-blue-600" size={20} />
            <span>Upcoming Revisions</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingRevisions.slice(0, 6).map((revision) => (
              <motion.div
                key={revision.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
              >
                <div className="font-medium text-gray-800">{revision.topic}</div>
                <div className="text-sm text-gray-600 mt-1">
                  Revisions: {revision.reviewCount}/8
                </div>
                <div className="text-sm text-blue-600 mt-1">
                  {format(revision.nextReview, 'MMM dd, yyyy')}
                </div>
              </motion.div>
            ))}
          </div>
          
          {pendingRevisions.length > 6 && (
            <div className="text-center py-2 mt-4">
              <button
                onClick={() => onNavigateToTab('spaced-repetition')}
                className="text-gray-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors"
              >
                And {pendingRevisions.length - 6} more scheduled revisions - View all in Spaced Repetition →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add Deadline Form - Isolated Component */}
      <AddDeadlineForm 
        isOpen={isCountdownModalOpen}
        onClose={() => setIsCountdownModalOpen(false)}
        onAddDeadline={handleAddDeadline}
      />

      {/* Empty State */}
      {upcomingRevisions.length === 0 && urgentTasks.length === 0 && pendingRevisions.length === 0 && (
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
