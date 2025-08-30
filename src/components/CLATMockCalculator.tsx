import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, TrendingUp, Clock, Target, Plus, BarChart3, Award } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { useApp } from '../contexts/AppContext';
import { CLATMockData, SectionResult } from '../types';
import { calculateMarks, calculateAccuracy, getPerformanceAnalysis, getSectionWiseAnalysis, formatTime } from '../utils/clatCalculations';
import { format } from 'date-fns';

const CLATMockCalculator: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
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

  const updateOverall = (field: keyof Pick<CLATMockData, 'totalQuestions' | 'attempted' | 'correct' | 'wrong' | 'timeTaken'>, value: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      wrong: field === 'attempted' || field === 'correct' 
        ? Math.max(0, (field === 'attempted' ? value : prev.attempted) - (field === 'correct' ? value : prev.correct))
        : field === 'wrong' ? value : prev.wrong,
    }));
  };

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
    
    return {
      labels: recentData.map(d => format(d.date, 'MMM dd')),
      datasets: [
        {
          label: 'Overall Score',
          data: recentData.map(d => calculateMarks(d.correct, d.wrong)),
          borderColor: '#3B82F6',
          backgroundColor: '#3B82F620',
          fill: false,
          tension: 0.4,
        },
        {
          label: 'Accuracy %',
          data: recentData.map(d => calculateAccuracy(d.correct, d.attempted)),
          borderColor: '#10B981',
          backgroundColor: '#10B98120',
          fill: false,
          tension: 0.4,
          yAxisID: 'y1',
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

  const SectionInput: React.FC<{ 
    sectionKey: keyof CLATMockData['sections'];
    sectionName: string;
    data: SectionResult;
  }> = ({ sectionKey, sectionName, data }) => (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h4 className="font-medium text-gray-800 mb-3">{sectionName}</h4>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Total</label>
          <input
            type="number"
            value={data.totalQuestions}
            onChange={(e) => updateSection(sectionKey, 'totalQuestions', parseInt(e.target.value) || 0)}
            className="input-field text-sm"
            min="0"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Attempted</label>
          <input
            type="number"
            value={data.attempted}
            onChange={(e) => updateSection(sectionKey, 'attempted', parseInt(e.target.value) || 0)}
            className="input-field text-sm"
            min="0"
            max={data.totalQuestions}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Correct</label>
          <input
            type="number"
            value={data.correct}
            onChange={(e) => updateSection(sectionKey, 'correct', parseInt(e.target.value) || 0)}
            className="input-field text-sm"
            min="0"
            max={data.attempted}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Wrong</label>
          <input
            type="number"
            value={data.wrong}
            readOnly
            className="input-field text-sm bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Time (min)</label>
          <input
            type="number"
            value={data.timeTaken}
            onChange={(e) => updateSection(sectionKey, 'timeTaken', parseInt(e.target.value) || 0)}
            className="input-field text-sm"
            min="0"
          />
        </div>
      </div>
      
      <div className="mt-2 flex justify-between text-xs text-gray-600">
        <span>Marks: {calculateMarks(data.correct, data.wrong).toFixed(2)}</span>
        <span>Accuracy: {calculateAccuracy(data.correct, data.attempted).toFixed(1)}%</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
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
      {state.clatMock.length > 1 && (
        <div className="card">
          <div className="h-80">
            <Line data={getChartData()} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Recent Results */}
      {state.clatMock.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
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
                  className="bg-gray-50 p-4 rounded-lg"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-medium text-gray-800">
                        {format(result.date, 'MMM dd, yyyy')}
                      </div>
                      <div className="text-sm text-gray-600 flex items-center space-x-4">
                        <span>{marks.toFixed(2)} marks ({accuracy.toFixed(1)}% accuracy)</span>
                        <span className="flex items-center space-x-1">
                          <Clock size={12} />
                          <span>{formatTime(result.timeTaken)}</span>
                        </span>
                        <span>{result.attempted}/{result.totalQuestions} attempted</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {sectionAnalysis.map((section, i) => (
                      <div key={i} className="text-center p-2 bg-white rounded">
                        <div className="text-xs text-gray-600 mb-1">{section.section}</div>
                        <div className="font-bold text-gray-800">{section.marks.toFixed(1)}</div>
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
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-6">Add Mock Test Result</h3>
              
              <div className="space-y-6">
                {/* Overall Performance */}
                <div className="bg-primary-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-3">Overall Performance</h4>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Total Questions</label>
                      <input
                        type="number"
                        value={formData.totalQuestions}
                        onChange={(e) => updateOverall('totalQuestions', parseInt(e.target.value) || 0)}
                        className="input-field text-sm"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Attempted</label>
                      <input
                        type="number"
                        value={formData.attempted}
                        onChange={(e) => updateOverall('attempted', parseInt(e.target.value) || 0)}
                        className="input-field text-sm"
                        min="0"
                        max={formData.totalQuestions}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Correct</label>
                      <input
                        type="number"
                        value={formData.correct}
                        onChange={(e) => updateOverall('correct', parseInt(e.target.value) || 0)}
                        className="input-field text-sm"
                        min="0"
                        max={formData.attempted}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Wrong</label>
                      <input
                        type="number"
                        value={formData.wrong}
                        readOnly
                        className="input-field text-sm bg-gray-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Time (min)</label>
                      <input
                        type="number"
                        value={formData.timeTaken}
                        onChange={(e) => updateOverall('timeTaken', parseInt(e.target.value) || 0)}
                        className="input-field text-sm"
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-2 flex justify-between text-sm font-medium">
                    <span>Total Marks: {calculateMarks(formData.correct, formData.wrong).toFixed(2)}</span>
                    <span>Accuracy: {calculateAccuracy(formData.correct, formData.attempted).toFixed(1)}%</span>
                  </div>
                </div>

                {/* Section-wise Performance */}
                <div>
                  <h4 className="font-medium text-gray-800 mb-3">Section-wise Performance</h4>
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
          <FileText className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No Mock Results Yet</h3>
          <p className="text-gray-600 mb-4">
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
