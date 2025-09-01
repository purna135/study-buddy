import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, Droplets, Volume2, VolumeX, Edit3 } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { playSessionComplete, playBreakComplete, playCycleComplete } from '../utils/sound';

interface TimerState {
  timeLeft: number;
  isActive: boolean;
  isBreak: boolean;
  currentSession: number;
  studyDuration: number;
  currentTopic: string;
  soundEnabled: boolean;
  cycleStartTime: Date | null;
  cycleSessions: number;
  cycleTotalDuration: number;
}

const PomodoroTimer: React.FC = () => {
  const { state, savePomodoroSettings, addStudySession, addPomodoroCycle } = useApp();
  
  // Loading state to prevent premature initialization
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Local timer state - initialize with null to force localStorage check
  const [timer, setTimer] = useState<TimerState | null>(null);

  // UI state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newDuration, setNewDuration] = useState(25);
  const [showHydrationReminder, setShowHydrationReminder] = useState(false);
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [topicInput, setTopicInput] = useState('Study Session');

  // Load timer state from localStorage on mount
  useEffect(() => {
    const savedTimer = localStorage.getItem('pomodoroTimer');
    
    if (savedTimer) {
      try {
        const parsed = JSON.parse(savedTimer);

        setTimer({
          ...parsed,
          isActive: false, // Always start paused when returning
          cycleStartTime: parsed.cycleStartTime ? new Date(parsed.cycleStartTime) : null,
        });
        setTopicInput(parsed.currentTopic || 'Study Session');
        setNewDuration(parsed.studyDuration || 25);
      } catch (error) {
        console.error('Failed to load timer state:', error);
        // Initialize with default state if loading fails
        setTimer({
          timeLeft: state.pomodoro.studyDuration * 60,
          isActive: false,
          isBreak: false,
          currentSession: 1,
          studyDuration: state.pomodoro.studyDuration,
          currentTopic: state.pomodoro.currentTopic || 'Study Session',
          soundEnabled: state.pomodoro.soundEnabled,
          cycleStartTime: null,
          cycleSessions: 0,
          cycleTotalDuration: 0,
        });
      }
    } else {
      // No saved state - initialize with default
      setTimer({
        timeLeft: state.pomodoro.studyDuration * 60,
        isActive: false,
        isBreak: false,
        currentSession: 1,
        studyDuration: state.pomodoro.studyDuration,
        currentTopic: state.pomodoro.currentTopic || 'Study Session',
        soundEnabled: state.pomodoro.soundEnabled,
        cycleStartTime: null,
        cycleSessions: 0,
        cycleTotalDuration: 0,
      });
      setTopicInput(state.pomodoro.currentTopic || 'Study Session');
      setNewDuration(state.pomodoro.studyDuration);
    }
    
    setIsLoaded(true);
  }, [state.pomodoro]);

  // Save timer state to localStorage whenever it changes
  useEffect(() => {
    if (timer && isLoaded) {
      const timeoutId = setTimeout(() => {

        localStorage.setItem('pomodoroTimer', JSON.stringify(timer));
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [timer, isLoaded]);

  // Save settings to database when they change (but not on initial load)
  // Use separate state to track previous values and prevent unnecessary saves
  const [lastSavedSettings, setLastSavedSettings] = useState<{
    studyDuration: number;
    currentTopic: string;
    soundEnabled: boolean;
  } | null>(null);

  useEffect(() => {
    if (timer && isLoaded) {
      const currentSettings = {
        studyDuration: timer.studyDuration,
        currentTopic: timer.currentTopic,
        soundEnabled: timer.soundEnabled,
      };

      // Only save if settings actually changed
      if (!lastSavedSettings || 
          lastSavedSettings.studyDuration !== currentSettings.studyDuration ||
          lastSavedSettings.currentTopic !== currentSettings.currentTopic ||
          lastSavedSettings.soundEnabled !== currentSettings.soundEnabled) {
        
        // Debounce database calls to prevent rapid-fire saves
        const timeoutId = setTimeout(() => {
          savePomodoroSettings(currentSettings);
          setLastSavedSettings(currentSettings);
        }, 500); // 500ms debounce

        return () => clearTimeout(timeoutId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer?.studyDuration, timer?.currentTopic, timer?.soundEnabled, isLoaded]);



  // Cleanup on unmount
  useEffect(() => {
    return () => {
      setTimer(prev => prev ? { ...prev, isActive: false } : null);
    };
  }, []);

  // Main timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timer && timer.isActive && timer.timeLeft > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev ? {
          ...prev,
          timeLeft: Math.max(0, prev.timeLeft - 1)
        } : null);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer?.isActive, timer?.timeLeft]);

  const calculateBreakDuration = (studyDuration: number, sessionCount: number): number => {
    if (sessionCount === 4) {
      return Math.round((studyDuration * 4) * 0.2); // Long break
    }
    return Math.round(studyDuration * 0.2); // Short break
  };

  const handleTimerComplete = async () => {
    if (!timer) return;
    
    let nextSession = timer.currentSession;
    let isBreak = !timer.isBreak;
    let isCycleComplete = false;

    if (!timer.isBreak) {
      // Completed a study session - save to database
      await addStudySession({
        id: Date.now().toString(),
        date: new Date(),
        duration: timer.studyDuration,
        type: 'pomodoro',
        topic: timer.currentTopic,
      });
      
      // Update cycle tracking
      const newCycleSessions = timer.cycleSessions + 1;
      const newCycleTotalDuration = timer.cycleTotalDuration + timer.studyDuration;
      
      // Check if 4 sessions completed
      if (newCycleSessions === 4) {
        // Save completed cycle to database
        await addPomodoroCycle({
          id: Date.now().toString(),
          date: timer.cycleStartTime || new Date(),
          topic: timer.currentTopic,
          totalDuration: newCycleTotalDuration,
          completedSessions: 4,
        });
        
        isCycleComplete = true;
        
        // Reset cycle
        setTimer(prev => prev ? {
          ...prev,
          cycleStartTime: null,
          cycleSessions: 0,
          cycleTotalDuration: 0,
        } : null);
      } else {
        // Update cycle progress
        setTimer(prev => prev ? {
          ...prev,
          cycleSessions: newCycleSessions,
          cycleTotalDuration: newCycleTotalDuration,
        } : null);
      }
      
      // Play sounds
      if (timer.soundEnabled) {
        if (isCycleComplete) {
          playCycleComplete();
        } else {
          playSessionComplete();
        }
      }
      
      setShowHydrationReminder(true);
    } else {
      // Completed a break
      if (timer.soundEnabled) {
        playBreakComplete();
      }
      
      if (timer.currentSession === 4) {
        nextSession = 1;
        isBreak = false;
      } else {
        nextSession = timer.currentSession + 1;
        isBreak = false;
      }
    }

    const newDuration = isBreak 
      ? calculateBreakDuration(timer.studyDuration, nextSession)
      : timer.studyDuration;

    setTimer(prev => prev ? {
      ...prev,
      currentSession: nextSession,
      isBreak,
      timeLeft: newDuration * 60,
      isActive: false,
    } : null);
  };

  // Handle timer completion
  useEffect(() => {
    if (timer && timer.timeLeft === 0 && timer.isActive) {
      handleTimerComplete();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer?.timeLeft, timer?.isActive]);

  const startTimer = () => {
    if (!timer) return;
    
    setTimer(prev => {
      if (!prev) return null;
      const newState = { ...prev, isActive: true };
      
      // Initialize cycle if starting first session
      if (!prev.isBreak && prev.currentSession === 1 && !prev.cycleStartTime) {
        newState.cycleStartTime = new Date();
        newState.cycleSessions = 0;
        newState.cycleTotalDuration = 0;
      }
      
      return newState;
    });
  };

  const pauseTimer = () => {
    setTimer(prev => prev ? { ...prev, isActive: false } : null);
  };

  const resetTimer = () => {
    if (!timer) return;
    
    const duration = timer.isBreak 
      ? calculateBreakDuration(timer.studyDuration, timer.currentSession)
      : timer.studyDuration;
    
    setTimer(prev => prev ? {
      ...prev,
      timeLeft: duration * 60,
      isActive: false,
    } : null);
  };

  const updateSettings = async () => {
    if (!timer) return;
    
    setTimer(prev => prev ? {
      ...prev,
      studyDuration: newDuration,
      timeLeft: newDuration * 60,
      isActive: false,
      isBreak: false,
      currentSession: 1,
      cycleStartTime: null,
      cycleSessions: 0,
      cycleTotalDuration: 0,
    } : null);
    
    setIsSettingsOpen(false);
  };

  const toggleSound = () => {
    if (!timer) return;
    
    setTimer(prev => prev ? { ...prev, soundEnabled: !prev.soundEnabled } : null);
    
    if (!timer.soundEnabled) {
      setTimeout(() => playSessionComplete(), 100);
    }
  };

  const saveTopic = () => {
    const newTopic = topicInput.trim() || 'Study Session';
    setTimer(prev => prev ? { ...prev, currentTopic: newTopic } : null);
    setTopicInput(newTopic);
    setIsEditingTopic(false);
  };

  const cancelTopicEdit = () => {
    if (!timer) return;
    setTopicInput(timer.currentTopic);
    setIsEditingTopic(false);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    if (!timer) return 0;
    
    const totalDuration = timer.isBreak
      ? calculateBreakDuration(timer.studyDuration, timer.currentSession) * 60
      : timer.studyDuration * 60;
    return ((totalDuration - timer.timeLeft) / totalDuration) * 100;
  };

  // Show loading state while timer is being initialized
  if (!timer || !isLoaded) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading timer...</p>
      </div>
    );
  }

  const circumference = 2 * Math.PI * 90;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (getProgress() / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="card max-w-md mx-auto">
        <div className="text-center">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {timer.isBreak ? 'Break Time' : 'Focus Time'}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleSound}
                className={`p-2 transition-colors ${
                  timer.soundEnabled 
                    ? 'text-primary-600 hover:text-primary-700' 
                    : 'text-gray-400 hover:text-gray-500'
                }`}
              >
                {timer.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <Settings size={20} />
              </button>
            </div>
          </div>

          {/* Topic Display/Edit */}
          <div className="mb-6">
            {isEditingTopic ? (
              <div className="flex items-center space-x-2 justify-center">
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTopic();
                    if (e.key === 'Escape') cancelTopicEdit();
                  }}
                  className="input-field text-center text-lg font-medium"
                  placeholder="Study Session"
                  autoFocus
                />
                <button
                  onClick={saveTopic}
                  className="text-green-600 hover:text-green-700"
                >
                  ✓
                </button>
                <button
                  onClick={cancelTopicEdit}
                  className="text-red-600 hover:text-red-700"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingTopic(true)}
                className="flex items-center justify-center space-x-2 mx-auto text-lg font-medium text-gray-700 hover:text-primary-600 transition-colors group bg-white/30 px-4 py-2 rounded-lg border border-gray-200/50 hover:border-primary-300"
              >
                <span>{timer.currentTopic}</span>
                <Edit3 size={16} className="text-gray-400 group-hover:text-primary-600 transition-colors" />
              </button>
            )}
          </div>
        </div>

        {/* Circular Progress */}
        <div className="relative w-48 h-48 mx-auto mb-6">
          <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="rgba(255, 220, 139, 0.3)"
              strokeWidth="12"
              fill="transparent"
            />
            <motion.circle
              cx="100"
              cy="100"
              r="90"
              stroke="#ffdc8b"
              strokeWidth="12"
              fill="transparent"
              strokeLinecap="round"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.5 }}
              style={{
                strokeDasharray,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-mono font-bold text-gray-800">
              {formatTime(timer.timeLeft)}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              Session {timer.currentSession}/4
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <button
            onClick={timer.isActive ? pauseTimer : startTimer}
            className="btn-primary flex items-center space-x-2 px-8"
          >
            {timer.isActive ? <Pause size={20} /> : <Play size={20} />}
            <span>{timer.isActive ? 'Pause' : 'Start'}</span>
          </button>
          
          <button
            onClick={resetTimer}
            className="btn-secondary flex items-center space-x-2"
          >
            <RotateCcw size={20} />
            <span>Reset</span>
          </button>
        </div>

        {/* Session Info */}
        <div className="bg-primary-50 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-600">Current Phase</div>
              <div className="font-semibold">
                {timer.isBreak ? 
                  (timer.currentSession === 4 ? 'Long Break' : 'Short Break') : 
                  'Study Session'
                }
              </div>
            </div>
            <div className="text-right">
              <div className="text-gray-600">Next Break</div>
              <div className="font-semibold">
                {timer.isBreak ? 
                  'Study Time' : 
                  `${calculateBreakDuration(timer.studyDuration, timer.currentSession)} min`
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setIsSettingsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-sm w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4">Timer Settings</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Study Duration (minutes)
                </label>
                <input
                  type="number"
                  value={newDuration}
                  onChange={(e) => setNewDuration(parseInt(e.target.value) || 25)}
                  className="input-field"
                  min="1"
                  max="120"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Break will be {Math.round(newDuration * 0.2)} minutes
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={updateSettings}
                  className="btn-primary flex-1"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hydration Reminder */}
      <AnimatePresence>
        {showHydrationReminder && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-4 right-4 bg-blue-500 text-white p-4 rounded-lg shadow-lg max-w-sm z-50"
          >
            <div className="flex items-center space-x-3">
              <Droplets className="text-blue-200" size={24} />
              <div>
                <div className="font-medium">Stay Hydrated!</div>
                <div className="text-sm text-blue-200">
                  Don't forget to drink a glass of water
                </div>
              </div>
              <button
                onClick={() => setShowHydrationReminder(false)}
                className="text-blue-200 hover:text-white"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pomodoro Session History */}
      {state.pomodoroCycles.length > 0 && (
        <div className="card max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-neutral-800 mb-4 flex items-center space-x-2">
            <Play className="text-primary-600" size={20} />
            <span>Completed Pomodoro Cycles</span>
          </h3>
          <div className="space-y-3">
            {state.pomodoroCycles.slice(0, 5).map((cycle) => (
              <motion.div
                key={cycle.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium text-neutral-800">{cycle.topic}</div>
                      <div className="text-sm text-neutral-600">
                        {format(cycle.date, 'MMM dd, yyyy • h:mm a')}
                      </div>
                    </div>
                    <div className="text-sm text-neutral-600 mt-1">
                      {cycle.completedSessions} sessions • {cycle.totalDuration} minutes total
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary-600">{cycle.totalDuration}m</div>
                    <div className="text-xs text-neutral-500">Study Time</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {state.pomodoroCycles.length > 5 && (
            <div className="text-center mt-3 text-neutral-500 text-sm">
              Showing latest 5 cycles • {state.pomodoroCycles.length} total completed
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PomodoroTimer;