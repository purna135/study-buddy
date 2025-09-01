import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  fullScreen?: boolean;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  error, 
  onRetry, 
  onDismiss, 
  fullScreen = false 
}) => {
  const content = (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-red-50 border border-red-200 rounded-lg p-4 ${fullScreen ? 'max-w-md w-full mx-4' : ''}`}
    >
      <div className="flex items-start space-x-3">
        <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
        <div className="flex-grow">
          <h3 className="text-red-800 font-medium mb-1">Something went wrong</h3>
          <p className="text-red-700 text-sm mb-3">{error}</p>
          
          <div className="flex space-x-2">
            {onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center space-x-1 text-sm bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700 transition-colors"
              >
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-sm text-red-600 hover:text-red-800 transition-colors"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
        
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-neutral-900 bg-opacity-50 flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return content;
};

export default ErrorDisplay;
