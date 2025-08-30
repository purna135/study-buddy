import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  Timer, 
  RefreshCw, 
  CheckSquare, 
  Calculator, 
  FileText, 
  Menu, 
  X,
  BookOpen 
} from 'lucide-react';
import { AppProvider } from './contexts/AppContext';
import Dashboard from './components/Dashboard';
import PomodoroTimer from './components/PomodoroTimer';
import SpacedRepetition from './components/SpacedRepetition';
import TodoList from './components/TodoList';
import CLATSectionalCalculator from './components/CLATSectionalCalculator';
import CLATMockCalculator from './components/CLATMockCalculator';

type ActiveTab = 'dashboard' | 'pomodoro' | 'spaced-repetition' | 'todos' | 'clat-sectional' | 'clat-mock';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  // Check if we're on desktop on mount
  React.useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: Home },
    { id: 'pomodoro', name: 'Pomodoro Timer', icon: Timer },
    { id: 'spaced-repetition', name: 'Spaced Repetition', icon: RefreshCw },
    { id: 'todos', name: 'Todo List', icon: CheckSquare },
    { id: 'clat-sectional', name: 'CLAT Sectional', icon: Calculator },
    { id: 'clat-mock', name: 'CLAT Mock', icon: FileText },
  ] as const;

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'pomodoro':
        return <PomodoroTimer />;
      case 'spaced-repetition':
        return <SpacedRepetition />;
      case 'todos':
        return <TodoList />;
      case 'clat-sectional':
        return <CLATSectionalCalculator />;
      case 'clat-mock':
        return <CLATMockCalculator />;
      default:
        return <Dashboard />;
    }
  };

  const NavItem: React.FC<{
    item: (typeof navigation)[number];
    isActive: boolean;
    onClick: () => void;
  }> = ({ item, isActive, onClick }) => {
    const Icon = item.icon;
    
    return (
      <motion.button
        onClick={onClick}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
          isActive
            ? 'bg-primary-500 text-white shadow-warm'
            : 'text-gray-600 hover:bg-primary-100 hover:text-primary-700'
        }`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Icon size={20} />
        <span className="font-medium">{item.name}</span>
      </motion.button>
    );
  };

  return (
    <AppProvider>
      <div className={`min-h-screen bg-gradient-to-br from-primary-50 to-warm-100 ${isDesktop ? 'flex' : ''}`}>
        {/* Mobile sidebar backdrop */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            x: isDesktop ? 0 : (isSidebarOpen ? 0 : -320),
          }}
          className={`${isDesktop ? 'relative' : 'fixed top-0 left-0 z-50'} h-full w-80 bg-white/90 backdrop-blur-sm border-r border-primary-200 shadow-warm`}
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary-500 rounded-lg">
                  <BookOpen className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">Study Companion</h1>
                  <p className="text-sm text-gray-600">Your personal study assistant</p>
                </div>
              </div>
              
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-2">
              {navigation.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  isActive={activeTab === item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                />
              ))}
            </nav>

            {/* Footer */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                <p className="text-sm text-primary-700 font-medium mb-2">Study Smart, Not Hard</p>
                <p className="text-xs text-primary-600">
                  Stay consistent with your spaced repetition schedule and track your progress.
                </p>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Top Navigation */}
          <header className="bg-white/80 backdrop-blur-sm border-b border-primary-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-800"
              >
                <Menu size={20} />
              </button>
              
              <div className="lg:hidden">
                <h2 className="text-lg font-semibold text-gray-800 capitalize">
                  {activeTab.replace('-', ' ')}
                </h2>
              </div>
              
              <div></div>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 p-6">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderActiveComponent()}
            </motion.div>
          </main>
        </div>
      </div>
    </AppProvider>
  );
};

export default App;
