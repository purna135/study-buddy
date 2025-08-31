import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, Droplets, Volume2, VolumeX, Edit3 } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { playSessionComplete, playBreakComplete, playCycleComplete } from '../utils/sound';

const PomodoroTimer: React.FC = () => {
  const { state, dispatch } = useApp();
  const { pomodoro } = state;
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [newDuration, setNewDuration] = useState(pomodoro.studyDuration);
  const [showHydrationReminder, setShowHydrationReminder] = useState(false);
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [topicInput, setTopicInput] = useState(pomodoro.currentTopic || 'Study Session');
  // Use global state for cycle tracking to persist on refresh
  const currentCycle = pomodoro.currentCycle;

  // Keep topic input in sync with state
  useEffect(() => {
    setTopicInput(pomodoro.currentTopic || 'Study Session');
  }, [pomodoro.currentTopic]);

  const calculateBreakDuration = useCallback((studyDuration: number, sessionCount: number): number => {
    if (sessionCount === 4) {
      // Long break after 4 sessions: (study time × 4) × 0.2
      return Math.round((studyDuration * 4) * 0.2);
    }
    // Short break: study time × 0.2
    return Math.round(studyDuration * 0.2);
  }, []);

  const resetTimer = useCallback(() => {
    const duration = pomodoro.isBreak 
      ? calculateBreakDuration(pomodoro.studyDuration, pomodoro.currentSession)
      : pomodoro.studyDuration;
    
    dispatch({
      type: 'SET_POMODORO',
      payload: {
        timeLeft: duration * 60,
        isActive: false,
      },
    });
  }, [pomodoro.isBreak, pomodoro.studyDuration, pomodoro.currentSession, dispatch, calculateBreakDuration]);

  const startTimer = useCallback(() => {
    // Initialize cycle tracking if starting a new study session
    if (!pomodoro.isBreak && pomodoro.currentSession === 1 && !currentCycle) {
      dispatch({
        type: 'SET_POMODORO',
        payload: {
          currentCycle: {
            sessions: 0,
            totalDuration: 0,
            startTime: new Date(),
          },
        },
      });
    }
    
    dispatch({
      type: 'SET_POMODORO',
      payload: { isActive: true },
    });
  }, [dispatch, pomodoro.isBreak, pomodoro.currentSession, currentCycle]);

  const pauseTimer = useCallback(() => {
    dispatch({
      type: 'SET_POMODORO',
      payload: { isActive: false },
    });
  }, [dispatch]);

  const completeSession = useCallback(() => {
    let nextSession = pomodoro.currentSession;
    let isBreak = !pomodoro.isBreak;
    let isCycleComplete = false;

    if (!pomodoro.isBreak) {
      // Completed a study session
      dispatch({
        type: 'ADD_STUDY_SESSION',
        payload: {
          id: Date.now().toString(),
          date: new Date(),
          duration: pomodoro.studyDuration,
          type: 'pomodoro',
          topic: pomodoro.currentTopic || 'Study Session',
        },
      });
      
      // Update cycle tracking
      if (currentCycle) {
        const updatedCycle = {
          ...currentCycle,
          sessions: currentCycle.sessions + 1,
          totalDuration: currentCycle.totalDuration + pomodoro.studyDuration,
        };
        
        dispatch({
          type: 'SET_POMODORO',
          payload: { currentCycle: updatedCycle },
        });

        // Check if 4 sessions completed
        if (updatedCycle.sessions === 4) {
          // Add completed pomodoro cycle
          dispatch({
            type: 'ADD_POMODORO_CYCLE',
            payload: {
              id: Date.now().toString(),
              date: updatedCycle.startTime,
              topic: pomodoro.currentTopic || 'Study Session',
              totalDuration: updatedCycle.totalDuration,
              completedSessions: 4,
            },
          });
          dispatch({
            type: 'SET_POMODORO',
            payload: { currentCycle: null },
          }); // Reset cycle tracking
          isCycleComplete = true;
        }
      }
      
      // Play appropriate sound for study session completion
      if (pomodoro.soundEnabled) {
        if (isCycleComplete) {
          playCycleComplete(); // Special celebration sound for completing full cycle!
        } else {
          playSessionComplete(); // Regular study session completion
        }
      }
      
      // Show hydration reminder
      setShowHydrationReminder(true);
    } else {
      // Completed a break
      if (pomodoro.soundEnabled) {
        playBreakComplete(); // Gentle sound for break completion
      }
      
      if (pomodoro.currentSession === 4) {
        // Reset to session 1 after long break
        nextSession = 1;
        isBreak = false;
      } else {
        // Increment session count
        nextSession = pomodoro.currentSession + 1;
        isBreak = false;
      }
    }

    const newDuration = isBreak 
      ? calculateBreakDuration(pomodoro.studyDuration, nextSession)
      : pomodoro.studyDuration;

    dispatch({
      type: 'SET_POMODORO',
      payload: {
        currentSession: nextSession,
        isBreak,
        timeLeft: newDuration * 60,
        isActive: false,
      },
    });
  }, [pomodoro, dispatch, calculateBreakDuration, currentCycle]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (pomodoro.isActive && pomodoro.timeLeft > 0) {
      interval = setInterval(() => {
        dispatch({
          type: 'SET_POMODORO',
          payload: {
            timeLeft: pomodoro.timeLeft - 1,
          },
        });
      }, 1000);
    } else if (pomodoro.timeLeft === 0) {
      completeSession();
    }

    return () => clearInterval(interval);
  }, [pomodoro.isActive, pomodoro.timeLeft, dispatch, completeSession]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    const totalDuration = pomodoro.isBreak
      ? calculateBreakDuration(pomodoro.studyDuration, pomodoro.currentSession) * 60
      : pomodoro.studyDuration * 60;
    return ((totalDuration - pomodoro.timeLeft) / totalDuration) * 100;
  };

  const updateSettings = () => {
    dispatch({
      type: 'SET_POMODORO',
      payload: {
        studyDuration: newDuration,
        timeLeft: newDuration * 60,
        isActive: false,
        isBreak: false,
        currentSession: 1,
      },
    });
    setIsSettingsOpen(false);
    dispatch({
      type: 'SET_POMODORO',
      payload: { currentCycle: null },
    }); // Reset cycle when changing settings
  };

  const toggleSound = useCallback(() => {
    const newSoundState = !pomodoro.soundEnabled;
    dispatch({
      type: 'SET_POMODORO',
      payload: { soundEnabled: newSoundState },
    });
    
    // Play a preview sound when enabling to show the improvement
    if (newSoundState) {
      setTimeout(() => {
        playSessionComplete(); // Preview the beautiful new sound!
      }, 100);
    }
  }, [dispatch, pomodoro.soundEnabled]);

  const saveTopic = useCallback(() => {
    const newTopic = topicInput.trim() || 'Study Session';
    dispatch({
      type: 'SET_POMODORO',
      payload: { currentTopic: newTopic },
    });
    setTopicInput(newTopic);
    setIsEditingTopic(false);
  }, [dispatch, topicInput]);

  const cancelTopicEdit = useCallback(() => {
    setTopicInput(pomodoro.currentTopic);
    setIsEditingTopic(false);
  }, [pomodoro.currentTopic]);

  const circumference = 2 * Math.PI * 90;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (getProgress() / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="card max-w-md mx-auto">
        <div className="text-center">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              {pomodoro.isBreak ? 'Break Time' : 'Focus Time'}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleSound}
                className={`p-2 transition-colors ${
                  pomodoro.soundEnabled 
                    ? 'text-primary-600 hover:text-primary-700' 
                    : 'text-gray-400 hover:text-gray-500'
                }`}
              >
                {pomodoro.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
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
                <span>{pomodoro.currentTopic || 'Study Session'}</span>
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
              {formatTime(pomodoro.timeLeft)}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              Session {pomodoro.currentSession}/4
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <button
            onClick={pomodoro.isActive ? pauseTimer : startTimer}
            className="btn-primary flex items-center space-x-2 px-8"
          >
            {pomodoro.isActive ? <Pause size={20} /> : <Play size={20} />}
            <span>{pomodoro.isActive ? 'Pause' : 'Start'}</span>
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
                {pomodoro.isBreak ? 
                  (pomodoro.currentSession === 4 ? 'Long Break' : 'Short Break') : 
                  'Study Session'
                }
              </div>
            </div>
            <div className="text-right">
              <div className="text-gray-600">Next Break</div>
              <div className="font-semibold">
                {pomodoro.isBreak ? 
                  'Study Time' : 
                  `${calculateBreakDuration(pomodoro.studyDuration, pomodoro.currentSession)} min`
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
            {state.pomodoroCycles.slice(-5).reverse().map((cycle) => (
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
