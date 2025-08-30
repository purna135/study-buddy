import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Clock, Plus, BarChart3, Target } from 'lucide-react';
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
import { calculateMarks, calculateAccuracy, getSectionWiseAnalysis, formatTime } from '../utils/clatCalculations';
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
    { key: 'quantitativeTechniques', name: 'Quantitative Techniques', color: '#8B5CF6' },
  ] as const;

  const updateSection = (sectionKey: keyof Omit<CLATSectionalData, 'id' | 'date' | 'timeTaken'>, field: keyof SectionResult, value: number) => {
    setFormData(prev => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [field]: value,
        wrong: field === 'attempted' || field === 'correct' 
          ? Math.max(0, (field === 'attempted' ? value : prev[sectionKey].attempted) - (field === 'correct' ? value : prev[sectionKey].correct))
          : field === 'wrong' ? value : prev[sectionKey].wrong,
      }
    }));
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

  const SectionInput: React.FC<{ 
    sectionKey: keyof Omit<CLATSectionalData, 'id' | 'date' | 'timeTaken'>;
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
          <div className="h-80">
            <Line data={getChartData()} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Recent Results */}
      {state.clatSectional.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <BarChart3 className="text-primary-600" size={20} />
            <span>Recent Results</span>
          </h3>
          
          <div className="space-y-4">
            {state.clatSectional.slice(-5).reverse().map((result, index) => {
              const analysis = getSectionWiseAnalysis(result);
              const totalMarks = analysis.reduce((sum, a) => sum + a.marks, 0);
              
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
                        <span>Total: {totalMarks.toFixed(2)} marks</span>
                        <span className="flex items-center space-x-1">
                          <Clock size={12} />
                          <span>{formatTime(result.timeTaken)}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {analysis.map((section, i) => (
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
                
                <div className="bg-primary-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center text-sm">
                    <span>Total Time: {calculateTotalTime()} minutes</span>
                    <span>Total Marks: {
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
                    }</span>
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
          <Calculator className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No Sectional Results Yet</h3>
          <p className="text-gray-600 mb-4">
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
