import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Clock, Plus, BarChart3, Award } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { useApp } from '../contexts/AppContext';
import { CLATMockData, SectionResult } from '../types';
import { calculateMarks, calculateAccuracy, getPerformanceAnalysis, getSectionWiseAnalysis, formatTime } from '../utils/clatCalculations';
import { format } from 'date-fns';

const CLATMockCalculator: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const formRef = React.useRef<HTMLDivElement>(null);
  const scrollPositionRef = React.useRef<number>(0);
  const [formData, setFormData] = useState<Omit<CLATMockData, 'id' | 'date'>>({
    totalQuestions: 120,
    attempted: 0,
    correct: 0,
    wrong: 0,
    timeTaken: 120, // 2 hours
    sections: {
      english: { totalQuestions: 28, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      currentAffairs: { totalQuestions: 35, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      legalReasoning: { totalQuestions: 35, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      logicalReasoning: { totalQuestions: 22, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      quantitativeTechniques: { totalQuestions: 13, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
    },
  });

  const sections = [
    { key: 'english', name: 'English', color: '#3B82F6' },
    { key: 'currentAffairs', name: 'Current Affairs', color: '#10B981' },
    { key: 'legalReasoning', name: 'Legal Reasoning', color: '#F59E0B' },
    { key: 'logicalReasoning', name: 'Logical Reasoning', color: '#EF4444' },
    { key: 'quantitativeTechniques', name: 'Quantitative Techniques', color: '#8B5CF6' },
  ] as const;



  const updateSection = (sectionKey: keyof CLATMockData['sections'], field: keyof SectionResult, value: number) => {
    setFormData(prev => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionKey]: {
          ...prev.sections[sectionKey],
          [field]: value,
          wrong: field === 'attempted' || field === 'correct' 
            ? Math.max(0, (field === 'attempted' ? value : prev.sections[sectionKey].attempted) - (field === 'correct' ? value : prev.sections[sectionKey].correct))
            : field === 'wrong' ? value : prev.sections[sectionKey].wrong,
        }
      }
    }));
  };

  // Optimized real-time calculation using useMemo to prevent unnecessary re-renders
  const calculatedOverallData = React.useMemo(() => {
    const sections = Object.values(formData.sections);
    return {
      totalQuestions: sections.reduce((sum, section) => sum + section.totalQuestions, 0),
      attempted: sections.reduce((sum, section) => sum + section.attempted, 0),
      correct: sections.reduce((sum, section) => sum + section.correct, 0),
      wrong: sections.reduce((sum, section) => sum + section.wrong, 0),
      timeTaken: sections.reduce((sum, section) => sum + section.timeTaken, 0),
    };
  }, [formData.sections]);

  // Only update formData when calculated values actually change
  React.useEffect(() => {
    const hasChanges = 
      formData.totalQuestions !== calculatedOverallData.totalQuestions ||
      formData.attempted !== calculatedOverallData.attempted ||
      formData.correct !== calculatedOverallData.correct ||
      formData.wrong !== calculatedOverallData.wrong ||
      formData.timeTaken !== calculatedOverallData.timeTaken;

    if (hasChanges) {
      // Preserve scroll position before update
      if (formRef.current) {
        scrollPositionRef.current = formRef.current.scrollTop;
      }
      
      setFormData(prev => ({
        ...prev,
        ...calculatedOverallData,
      }));
    }
  }, [calculatedOverallData, formData.totalQuestions, formData.attempted, formData.correct, formData.wrong, formData.timeTaken]);

  // Restore scroll position after render
  React.useEffect(() => {
    if (formRef.current && scrollPositionRef.current > 0) {
      requestAnimationFrame(() => {
        if (formRef.current) {
          formRef.current.scrollTop = scrollPositionRef.current;
        }
      });
    }
  });

  // Keep the manual trigger for additional onBlur events
  const updateOverallPerformance = () => {
    // This is now just for any manual triggers if needed
  };

  const saveMockData = () => {
    const data: CLATMockData = {
      ...formData,
      id: Date.now().toString(),
      date: new Date(),
    };
    
    dispatch({ type: 'ADD_CLAT_MOCK', payload: data });
    setIsFormOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      totalQuestions: 120,
      attempted: 0,
      correct: 0,
      wrong: 0,
      timeTaken: 120,
      sections: {
        english: { totalQuestions: 28, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
        currentAffairs: { totalQuestions: 35, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
        legalReasoning: { totalQuestions: 35, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
        logicalReasoning: { totalQuestions: 22, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
        quantitativeTechniques: { totalQuestions: 13, attempted: 0, correct: 0, wrong: 0, timeTaken: 0 },
      },
    });
  };

  const getChartData = () => {
    const recentData = state.clatMock.slice(-10);
    
    // For single entry, add a baseline point to show improvement potential
    const chartLabels = recentData.length === 1 
      ? ['Previous', format(recentData[0].date, 'MMM dd')]
      : recentData.map(d => format(d.date, 'MMM dd'));
    
    const scoreData = recentData.length === 1
      ? [0, calculateMarks(recentData[0].correct, recentData[0].wrong)]
      : recentData.map(d => calculateMarks(d.correct, d.wrong));
    
    const accuracyData = recentData.length === 1
      ? [0, calculateAccuracy(recentData[0].correct, recentData[0].attempted)]
      : recentData.map(d => calculateAccuracy(d.correct, d.attempted));
    
    return {
      labels: chartLabels,
      datasets: [
        {
          label: 'Overall Score',
          data: scoreData,
          borderColor: '#3B82F6',
          backgroundColor: '#3B82F620',
          fill: false,
          tension: 0.4,
          pointRadius: recentData.length === 1 ? [4, 8] : 4,
          pointHoverRadius: recentData.length === 1 ? [6, 10] : 6,
        },
        {
          label: 'Accuracy %',
          data: accuracyData,
          borderColor: '#10B981',
          backgroundColor: '#10B98120',
          fill: false,
          tension: 0.4,
          yAxisID: 'y1',
          pointRadius: recentData.length === 1 ? [4, 8] : 4,
          pointHoverRadius: recentData.length === 1 ? [6, 10] : 6,
        },
      ],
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
        text: 'Mock Test Performance Trend',
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Marks',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Accuracy %',
        },
        grid: {
          drawOnChartArea: false,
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
    sectionKey: keyof CLATMockData['sections'];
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
            onBlur={updateOverallPerformance}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Attempted</label>
          <SmartNumberInput
            value={data.attempted}
            onChange={(val) => updateSection(sectionKey, 'attempted', val)}
            min={0}
            max={data.totalQuestions}
            onBlur={updateOverallPerformance}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-1">Correct</label>
          <SmartNumberInput
            value={data.correct}
            onChange={(val) => updateSection(sectionKey, 'correct', val)}
            min={0}
            max={data.attempted}
            onBlur={updateOverallPerformance}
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
            onBlur={updateOverallPerformance}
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
          <FileText className="text-primary-600" size={24} />
          <span>CLAT Mock Calculator</span>
        </h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Mock Result</span>
        </button>
      </div>

      {/* Latest Performance Card */}
      {state.clatMock.length > 0 && (
        <div className="card bg-gradient-to-r from-primary-50 to-warm-50 border-primary-200">
          {(() => {
            const latest = state.clatMock[state.clatMock.length - 1];
            const marks = calculateMarks(latest.correct, latest.wrong);
            const accuracy = calculateAccuracy(latest.correct, latest.attempted);
            const analysis = getPerformanceAnalysis(latest.correct, latest.attempted, latest.timeTaken, 120, 120);
            
            return (
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                  <Award className="text-primary-600" size={20} />
                  <span>Latest Performance</span>
                  <span className="text-sm text-gray-600">({format(latest.date, 'MMM dd, yyyy')})</span>
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-700">{marks.toFixed(1)}</div>
                    <div className="text-sm text-gray-600">Total Marks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-700">{accuracy.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-700">{latest.attempted}</div>
                    <div className="text-sm text-gray-600">Attempted</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-700">{formatTime(latest.timeTaken)}</div>
                    <div className="text-sm text-gray-600">Time Taken</div>
                  </div>
                </div>
                
                <div className="bg-white/70 p-3 rounded-lg">
                  <div className="text-lg mb-2">{analysis.feedback}</div>
                  {analysis.suggestions.length > 0 && (
                    <ul className="text-sm text-gray-700 space-y-1">
                      {analysis.suggestions.map((suggestion, i) => (
                        <li key={i} className="flex items-start space-x-1">
                          <span className="text-primary-600">•</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Chart */}
      {state.clatMock.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
            <BarChart3 className="text-primary-600" size={20} />
            <span>Performance Trend</span>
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
      {state.clatMock.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
            <BarChart3 className="text-primary-600" size={20} />
            <span>Recent Mock Results</span>
          </h3>
          
          <div className="space-y-4">
            {state.clatMock.slice(-5).reverse().map((result, index) => {
              const marks = calculateMarks(result.correct, result.wrong);
              const accuracy = calculateAccuracy(result.correct, result.attempted);
              const sectionAnalysis = getSectionWiseAnalysis(result.sections);
              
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
                        {marks.toFixed(2)} marks • {accuracy.toFixed(1)}%
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className="text-neutral-600 flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{formatTime(result.timeTaken)}</span>
                      </span>
                      <span className="text-neutral-600">•</span>
                      <span className="text-neutral-600">{result.attempted}/{result.totalQuestions}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {sectionAnalysis.map((section, i) => (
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
              <h3 className="text-lg font-bold mb-6">Add Mock Test Result</h3>
              
              <div className="space-y-6">
                {/* Overall Performance - Auto-calculated from sections */}
                <div className="bg-primary-100 p-4 rounded-lg border-2 border-primary-300">
                  <div className="flex items-center space-x-2 mb-3">
                    <h4 className="font-medium text-primary-800">Overall Performance</h4>
                    <span className="text-xs bg-primary-200 text-primary-700 px-2 py-1 rounded-full">
                      Auto-calculated
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">Total Questions</label>
                      <input
                        type="number"
                        value={formData.totalQuestions}
                        readOnly
                        className="input-field text-sm bg-neutral-100 text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">Attempted</label>
                      <input
                        type="number"
                        value={formData.attempted}
                        readOnly
                        className="input-field text-sm bg-neutral-100 text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">Correct</label>
                      <input
                        type="number"
                        value={formData.correct}
                        readOnly
                        className="input-field text-sm bg-neutral-100 text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">Wrong</label>
                      <input
                        type="number"
                        value={formData.wrong}
                        readOnly
                        className="input-field text-sm bg-neutral-100 text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-700 mb-1">Time (min)</label>
                      <input
                        type="number"
                        value={formData.timeTaken}
                        readOnly
                        className="input-field text-sm bg-neutral-100 text-neutral-600"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-3 p-3 bg-white/70 rounded-lg">
                    <div className="flex justify-between text-sm font-medium text-primary-800">
                      <span>Total Marks: {calculateMarks(formData.correct, formData.wrong).toFixed(2)}</span>
                      <span>Accuracy: {calculateAccuracy(formData.correct, formData.attempted).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                {/* Section-wise Performance */}
                <div>
                  <h4 className="font-medium text-neutral-800 mb-3">Section-wise Performance</h4>
                  <div className="space-y-4">
                    {sections.map(section => (
                      <SectionInput
                        key={section.key}
                        sectionKey={section.key}
                        sectionName={section.name}
                        data={formData.sections[section.key]}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={saveMockData}
                    className="btn-primary flex-1"
                  >
                    Save Mock Result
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
      {state.clatMock.length === 0 && (
        <div className="card text-center py-12">
          <FileText className="mx-auto mb-4 text-neutral-400" size={48} />
          <h3 className="text-lg font-medium text-neutral-800 mb-2">No Mock Results Yet</h3>
          <p className="text-neutral-600 mb-4">
            Start tracking your CLAT mock test performance by adding your first result
          </p>
          <button
            onClick={() => setIsFormOpen(true)}
            className="btn-primary"
          >
            Add Your First Mock Result
          </button>
        </div>
      )}
    </div>
  );
};

export default CLATMockCalculator;
