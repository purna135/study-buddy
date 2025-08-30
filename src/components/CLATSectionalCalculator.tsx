import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Clock, Plus, BarChart3, Target, Award } from 'lucide-react';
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
} from 'chart.js';
import { useApp } from '../contexts/AppContext';
import { CLATSectionalData, SectionResult } from '../types';
import { calculateMarks, calculateAccuracy, getPerformanceAnalysis, getSectionWiseAnalysis, getComprehensiveAnalysis, formatTime } from '../utils/clatCalculations';
import { format } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const CLATSectionalCalculator: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const formRef = React.useRef<HTMLDivElement>(null);
  const scrollPositionRef = React.useRef<number>(0);
  const [formData, setFormData] = useState<Omit<CLATSectionalData, 'id' | 'date'>>({
    english: { totalQuestions: 7, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    currentAffairs: { totalQuestions: 10, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    legalReasoning: { totalQuestions: 10, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    logicalReasoning: { totalQuestions: 8, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    quantitativeTechniques: { totalQuestions: 5, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    timeTaken: 0,
  });

  const sections = [
    { key: 'english', name: 'English', color: '#3B82F6' },
    { key: 'currentAffairs', name: 'Current Affairs', color: '#10B981' },
    { key: 'legalReasoning', name: 'Legal Reasoning', color: '#F59E0B' },
    { key: 'logicalReasoning', name: 'Logical Reasoning', color: '#EF4444' },
    { key: 'quantitativeTechniques', name: 'Quantitative', color: '#8B5CF6' },
  ] as const;

  const updateSection = React.useCallback((sectionKey: keyof Omit<CLATSectionalData, 'id' | 'date' | 'timeTaken'>, field: keyof SectionResult, value: number) => {
    // Preserve scroll position before any state update
    if (formRef.current) {
      scrollPositionRef.current = formRef.current.scrollTop;
    }
    
    setFormData(prev => {
      // Check if value is actually changing to prevent unnecessary re-renders
      const currentValue = prev[sectionKey][field];
      if (currentValue === value) {
        return prev; // No change, return same state to prevent re-render
      }
      
      const newWrong = field === 'attempted' || field === 'correct' 
        ? Math.max(0, (field === 'attempted' ? value : prev[sectionKey].attempted) - (field === 'correct' ? value : prev[sectionKey].correct))
        : field === 'wrong' ? value : prev[sectionKey].wrong;
      
      return {
        ...prev,
        [sectionKey]: {
          ...prev[sectionKey],
          [field]: value,
          wrong: newWrong,
        }
      };
    });
  }, []);

  // Optimized real-time calculation using useMemo to prevent unnecessary re-renders
  const calculatedTotalTime = React.useMemo(() => {
    return [
      formData.english,
      formData.currentAffairs,
      formData.legalReasoning,
      formData.logicalReasoning,
      formData.quantitativeTechniques,
    ].reduce((total, section) => total + section.timeTaken, 0);
  }, [formData.english.timeTaken, formData.currentAffairs.timeTaken, formData.legalReasoning.timeTaken, formData.logicalReasoning.timeTaken, formData.quantitativeTechniques.timeTaken]);

  // Only update formData when calculated time actually changes
  React.useEffect(() => {
    if (formData.timeTaken !== calculatedTotalTime) {
      // Preserve scroll position before update
      if (formRef.current) {
        scrollPositionRef.current = formRef.current.scrollTop;
      }
      
      setFormData(prev => ({
        ...prev,
        timeTaken: calculatedTotalTime,
      }));
    }
  }, [calculatedTotalTime, formData.timeTaken]);

  // Restore scroll position after ANY render that might have been caused by state updates
  React.useEffect(() => {
    if (formRef.current && scrollPositionRef.current > 0) {
      requestAnimationFrame(() => {
        if (formRef.current) {
          formRef.current.scrollTop = scrollPositionRef.current;
          scrollPositionRef.current = 0; // Reset after restore
        }
      });
    }
  });

  // Additional scroll restoration that runs after any component update
  React.useLayoutEffect(() => {
    if (formRef.current && scrollPositionRef.current > 0) {
      formRef.current.scrollTop = scrollPositionRef.current;
    }
  });

  // Keep the manual trigger for additional onBlur events
  const updateTotalTime = () => {
    // This is now just for any manual triggers if needed
  };

  const calculateTotalTime = (): number => {
    const sections = [
      formData.english,
      formData.currentAffairs,
      formData.legalReasoning,
      formData.logicalReasoning,
      formData.quantitativeTechniques,
    ];
    
    return sections.reduce((total, section) => total + section.timeTaken, 0);
  };

  const saveSectionalData = () => {
    const totalTime = calculateTotalTime();
    const data: CLATSectionalData = {
      ...formData,
      id: Date.now().toString(),
      date: new Date(),
      timeTaken: totalTime,
    };
    
    dispatch({ type: 'ADD_CLAT_SECTIONAL', payload: data });
    setIsFormOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      english: { totalQuestions: 7, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      currentAffairs: { totalQuestions: 10, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      legalReasoning: { totalQuestions: 10, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      logicalReasoning: { totalQuestions: 8, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      quantitativeTechniques: { totalQuestions: 5, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      timeTaken: 0,
    });
  };

  const getChartData = () => {
    const recentData = state.clatSectional.slice(-10);
    
    return {
      labels: recentData.map(d => format(d.date, 'MMM dd')),
      datasets: sections.map(section => ({
        label: section.name,
        data: recentData.map(d => calculateMarks(d[section.key].correct, d[section.key].wrong)),
        borderColor: section.color,
        backgroundColor: section.color + '20',
        fill: false,
        tension: 0.4,
      })),
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Sectional Performance Trend',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Marks',
        },
      },
    },
  };

  // Smart input component that maintains focus during typing
  const SmartNumberInput: React.FC<{
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    placeholder?: string;
    className?: string;
    readOnly?: boolean;
    onBlur?: () => void;
  }> = ({ value, onChange, min = 0, max, placeholder = "0", className = "", readOnly = false, onBlur }) => {
    const [localValue, setLocalValue] = useState(value === 0 ? '' : value.toString());
    const [isFocused, setIsFocused] = useState(false);

    // Update local value when external value changes (but not when focused)
    React.useEffect(() => {
      if (!isFocused) {
        setLocalValue(value === 0 ? '' : value.toString());
      }
    }, [value, isFocused]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      setLocalValue(inputValue);
      
      // Real-time calculation: Update parent state immediately for live feedback
      if (inputValue === '') {
        onChange(0);
      } else {
        const numValue = parseFloat(inputValue);
        if (!isNaN(numValue)) {
          const intValue = Math.floor(Math.abs(numValue));
          const constrainedValue = Math.max(min, max !== undefined ? Math.min(max, intValue) : intValue);
          onChange(constrainedValue);
        }
      }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      e.target.select();
    };

    const handleBlur = () => {
      setIsFocused(false);
      
      // Now process and update the actual value
      let numValue = 0;
      if (localValue !== '') {
        numValue = parseFloat(localValue);
        if (isNaN(numValue)) {
          numValue = 0;
        } else {
          numValue = Math.floor(Math.abs(numValue));
          numValue = Math.max(min, max !== undefined ? Math.min(max, numValue) : numValue);
        }
      }
      
      onChange(numValue);
      setLocalValue(numValue === 0 ? '' : numValue.toString());
      
      // Call additional onBlur if provided
      if (onBlur) {
        onBlur();
      }
    };

    return (
      <input
        type="number"
        value={localValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={`input-field text-sm ${className}`}
        min={min}
        max={max}
        placeholder={placeholder}
        readOnly={readOnly}
      />
    );
  };

  const SectionInput: React.FC<{
    sectionKey: keyof Omit<CLATSectionalData, 'id' | 'date' | 'timeTaken'>;
    sectionName: string;
    data: SectionResult;
  }> = ({ sectionKey, sectionName, data }) => (
    <div className="bg-neutral-50 p-4 rounded-lg">
      <h4 className="font-medium text-neutral-800 mb-3">{sectionName}</h4>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Total</label>
          <SmartNumberInput
            value={data.totalQuestions}
            onChange={(val) => updateSection(sectionKey, 'totalQuestions', val)}
            min={0}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Attempted</label>
          <SmartNumberInput
            value={data.attempted}
            onChange={(val) => updateSection(sectionKey, 'attempted', val)}
            min={0}
            max={data.totalQuestions}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Correct</label>
          <SmartNumberInput
            value={data.correct}
            onChange={(val) => updateSection(sectionKey, 'correct', val)}
            min={0}
            max={data.attempted}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Wrong</label>
          <SmartNumberInput
            value={data.wrong}
            onChange={() => {}} // Read-only
            readOnly={true}
            className="bg-neutral-100"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Time (min)</label>
          <SmartNumberInput
            value={data.timeTaken}
            onChange={(val) => updateSection(sectionKey, 'timeTaken', val)}
            min={0}
            onBlur={updateTotalTime}
          />
        </div>
      </div>
      
      <div className="mt-2 flex justify-between text-xs text-neutral-600">
        <span>Marks: {calculateMarks(data.correct, data.wrong).toFixed(2)}</span>
        <span>Accuracy: {calculateAccuracy(data.correct, data.attempted).toFixed(1)}%</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-neutral-800 flex items-center space-x-2">
          <Calculator className="text-primary-600" size={24} />
          <span>CLAT Sectional Calculator</span>
        </h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Result</span>
        </button>
      </div>

      {/* Stats */}
      {state.clatSectional.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-5 md:grid-cols-3 gap-4">
          {sections.map(section => {
            const latestResult = state.clatSectional[state.clatSectional.length - 1];
            const sectionData = latestResult[section.key];
            const marks = calculateMarks(sectionData.correct, sectionData.wrong);
            const accuracy = calculateAccuracy(sectionData.correct, sectionData.attempted);
            
            return (
              <div key={section.key} className="card" style={{ borderLeftColor: section.color, borderLeftWidth: '4px' }}>
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: section.color + '20' }}>
                    <Target className="text-gray-700" size={20} />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-gray-800">{marks.toFixed(1)}</div>
                    <div className="text-sm text-gray-600">{section.name}</div>
                    <div className="text-xs text-gray-500">{accuracy.toFixed(1)}% accuracy</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Chart */}
      {state.clatSectional.length > 1 && (
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
            <BarChart3 className="text-primary-600" size={20} />
            <span>Sectional Performance Trend</span>
          </h3>
          <div className="w-full" style={{ height: '400px' }}>
            <Line data={getChartData()} options={{
              ...chartOptions,
              responsive: true,
              maintainAspectRatio: false,
            }} />
          </div>
        </div>
      )}

      {/* Recent Results */}
      {state.clatSectional.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
            <BarChart3 className="text-primary-600" size={20} />
            <span>Recent Results</span>
          </h3>
          
          <div className="space-y-4">
            {state.clatSectional.slice(-5).reverse().map((result, index) => {
              const analysis = getSectionWiseAnalysis(result);
              const totalMarks = analysis.reduce((sum, a) => sum + a.marks, 0);
              const totalAttempted = Object.values(result).reduce((sum, section) => {
                return typeof section === 'object' && 'attempted' in section ? sum + section.attempted : sum;
              }, 0);
              const totalCorrect = Object.values(result).reduce((sum, section) => {
                return typeof section === 'object' && 'correct' in section ? sum + section.correct : sum;
              }, 0);
              const performanceAnalysis = getPerformanceAnalysis(
                totalCorrect, 
                totalAttempted, 
                result.timeTaken, 
                40, // Total sectional questions (approximately)
                60  // Target time for sectional (1 hour)
              );
              
              return (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-neutral-50 p-4 rounded-lg"
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="text-sm">
                      <span className="font-medium text-neutral-800">
                        {format(result.date, 'MMM dd, yyyy')}
                      </span>
                      <span className="text-neutral-600 mx-2">•</span>
                      <span className="text-neutral-600">
                        {format(result.date, 'h:mm a')}
                      </span>
                    </div>
                    <div className="text-sm text-right flex items-center space-x-2">
                      <span className="font-medium text-neutral-800">
                        {totalMarks.toFixed(2)} marks
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className="text-neutral-600 flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{formatTime(result.timeTaken)}</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
                    {analysis.map((section, i) => (
                      <div key={i} className="text-center p-2 bg-white rounded">
                        <div className="text-xs text-neutral-600 mb-1">{section.section}</div>
                        <div className="font-bold text-neutral-800">{section.marks.toFixed(1)}</div>
                        <div className={`text-xs ${
                          section.performance === 'excellent' ? 'text-green-600' :
                          section.performance === 'good' ? 'text-blue-600' :
                          section.performance === 'needs-improvement' ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {section.accuracy.toFixed(1)}%
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Enhanced Comprehensive Analysis */}
                  {(() => {
                    const comprehensiveAnalysis = getComprehensiveAnalysis(result);
                    return (
                      <div className="space-y-4">
                        {/* Overall Performance Card */}
                        <div className={`bg-gradient-to-r p-4 rounded-lg text-white ${
                          comprehensiveAnalysis.overallStatus === 'excellent' ? 'from-green-500 to-green-600' :
                          comprehensiveAnalysis.overallStatus === 'good' ? 'from-blue-500 to-blue-600' :
                          comprehensiveAnalysis.overallStatus === 'average' ? 'from-yellow-500 to-yellow-600' :
                          comprehensiveAnalysis.overallStatus === 'needs-improvement' ? 'from-orange-500 to-orange-600' :
                          'from-red-500 to-red-600'
                        }`}>
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold text-lg">Overall Performance</h4>
                            <div className="text-right">
                              <div className="text-2xl font-bold">{comprehensiveAnalysis.overallGrade}</div>
                              <div className="text-sm opacity-90">{comprehensiveAnalysis.overallScore} marks</div>
                            </div>
                          </div>
                          <div className="text-sm opacity-90">
                            {comprehensiveAnalysis.overallAccuracy.toFixed(1)}% accuracy • {comprehensiveAnalysis.overallStatus.replace('-', ' ')}
                          </div>
                        </div>

                        {/* Subject Rankings */}
                        <div className="bg-neutral-50 p-4 rounded-lg">
                          <h4 className="font-semibold text-neutral-800 mb-3 flex items-center space-x-2">
                            <Target size={16} className="text-primary-600" />
                            <span>Subject Performance Rankings</span>
                          </h4>
                          <div className="space-y-2">
                            {comprehensiveAnalysis.subjects
                              .sort((a, b) => a.rank - b.rank)
                              .map((subject, index) => (
                                <div key={subject.subject} className="flex items-center justify-between p-2 bg-white rounded">
                                  <div className="flex items-center space-x-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                                      index === 0 ? 'bg-yellow-500' :
                                      index === 1 ? 'bg-gray-400' :
                                      index === 2 ? 'bg-amber-600' :
                                      'bg-neutral-400'
                                    }`}>
                                      {subject.rank}
                                    </div>
                                    <div>
                                      <div className="font-medium text-neutral-800">{subject.subject}</div>
                                      <div className="text-xs text-neutral-600">
                                        {subject.marks.toFixed(1)} marks • {subject.accuracy.toFixed(1)}% accuracy
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                                    subject.status === 'excellent' ? 'bg-green-100 text-green-700' :
                                    subject.status === 'good' ? 'bg-blue-100 text-blue-700' :
                                    subject.status === 'average' ? 'bg-yellow-100 text-yellow-700' :
                                    subject.status === 'needs-improvement' ? 'bg-orange-100 text-orange-700' :
                                    'bg-red-100 text-red-700'
                                  }`}>
                                    {subject.grade}
                                  </div>
                                </div>
                              ))
                            }
                          </div>
                        </div>

                        {/* Key Insights */}
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <h4 className="font-semibold text-blue-800 mb-3 flex items-center space-x-2">
                            <Award size={16} className="text-blue-600" />
                            <span>Key Insights</span>
                          </h4>
                          <div className="space-y-2">
                            {comprehensiveAnalysis.keyInsights.map((insight, i) => (
                              <div key={i} className="flex items-start space-x-2">
                                <span className="text-blue-500 mt-1">•</span>
                                <span className="text-sm text-blue-700">{insight}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Study Plan & Time Allocation */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-purple-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-purple-800 mb-3">📚 Recommended Study Plan</h4>
                            <div className="space-y-2">
                              {comprehensiveAnalysis.studyPlan.map((plan, i) => (
                                <div key={i} className="text-sm text-purple-700 flex items-start space-x-1">
                                  <span className="text-purple-500 mt-1">•</span>
                                  <span>{plan}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-green-50 p-4 rounded-lg">
                            <h4 className="font-semibold text-green-800 mb-3">⏰ Time Allocation</h4>
                            <div className="space-y-2">
                              {comprehensiveAnalysis.timeAllocation.map((allocation, i) => (
                                <div key={i} className="flex items-center justify-between">
                                  <span className="text-sm text-green-700">{allocation.subject}</span>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-16 bg-green-200 rounded-full h-2 relative">
                                      <div 
                                        className="bg-green-600 h-2 rounded-full" 
                                        style={{ width: `${(allocation.percentage / 60) * 100}%` }}
                                      />
                                    </div>
                                    <span className="text-xs font-medium text-green-800">{allocation.percentage}%</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Next Steps */}
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <h4 className="font-semibold text-orange-800 mb-3 flex items-center space-x-2">
                            <Target size={16} className="text-orange-600" />
                            <span>Next Steps</span>
                          </h4>
                          <div className="space-y-2">
                            {comprehensiveAnalysis.nextSteps.map((step, i) => (
                              <div key={i} className="flex items-start space-x-2">
                                <span className="text-orange-500 mt-1">•</span>
                                <span className="text-sm text-orange-700">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Subject-Specific Recommendations */}
                        <div className="bg-neutral-50 p-4 rounded-lg">
                          <h4 className="font-semibold text-neutral-800 mb-3">🎯 Subject-Specific Recommendations</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {comprehensiveAnalysis.subjects
                              .filter(subject => subject.recommendations.length > 0)
                              .map((subject, i) => (
                                <div key={i} className="bg-white p-3 rounded border-l-4" style={{ borderLeftColor: sections.find(s => s.name === subject.subject)?.color || '#ccc' }}>
                                  <div className="font-medium text-neutral-800 mb-2">{subject.subject}</div>
                                  <div className="space-y-1">
                                    {subject.recommendations.slice(0, 2).map((rec, j) => (
                                      <div key={j} className="text-xs text-neutral-600 flex items-start space-x-1">
                                        <span className="text-neutral-400 mt-1">•</span>
                                        <span>{rec}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))
                            }
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Result Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setIsFormOpen(false)}
          >
            <motion.div
              ref={formRef}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-6">Add Sectional Result</h3>
              
              <div className="space-y-4">
                {sections.map(section => (
                  <SectionInput
                    key={section.key}
                    sectionKey={section.key}
                    sectionName={section.name}
                    data={formData[section.key]}
                  />
                ))}
                
                <div className="bg-primary-100 p-4 rounded-lg border-2 border-primary-300">
                  <div className="flex items-center space-x-2 mb-3">
                    <h4 className="font-medium text-primary-800">Summary</h4>
                    <span className="text-xs bg-primary-200 text-primary-700 px-2 py-1 rounded-full">
                      Auto-calculated
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/70 p-3 rounded-lg text-center">
                      <div className="text-lg font-bold text-primary-800">{calculateTotalTime()}</div>
                      <div className="text-sm text-primary-700">Total Minutes</div>
                    </div>
                    <div className="bg-white/70 p-3 rounded-lg text-center">
                      <div className="text-lg font-bold text-primary-800">{
                        (() => {
                          const sections = [
                            formData.english,
                            formData.currentAffairs,
                            formData.legalReasoning,
                            formData.logicalReasoning,
                            formData.quantitativeTechniques,
                          ];
                          const totalMarks = sections.reduce((total, section) => 
                            total + calculateMarks(section.correct, section.wrong), 0
                          );
                          return totalMarks.toFixed(2);
                        })()
                      }</div>
                      <div className="text-sm text-primary-700">Total Marks</div>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={saveSectionalData}
                    className="btn-primary flex-1"
                  >
                    Save Result
                  </button>
                  <button
                    onClick={() => {
                      setIsFormOpen(false);
                      resetForm();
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
      {state.clatSectional.length === 0 && (
        <div className="card text-center py-12">
          <Calculator className="mx-auto mb-4 text-neutral-400" size={48} />
          <h3 className="text-lg font-medium text-neutral-800 mb-2">No Sectional Results Yet</h3>
          <p className="text-neutral-600 mb-4">
            Start tracking your CLAT sectional performance by adding your first result
          </p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary"
          >
            Add Your First Result
          </button>
        </div>
      )}
    </div>
  );
};

export default CLATSectionalCalculator;
