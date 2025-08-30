import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, X, Calendar, AlertTriangle, Trash2, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { format, isToday, isPast, addDays } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { TodoItem } from '../types';
import StyledDatePicker from './common/StyledDatePicker';

type FilterType = 'all' | 'overdue' | 'today' | 'upcoming' | 'completed';

// Separate component for the Add Todo form to prevent re-renders
const AddTodoForm: React.FC<{
  onAddTodo: (text: string, dueDate: string) => void;
}> = React.memo(({ onAddTodo }) => {
  const [newTodo, setNewTodo] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  const handleAddTodo = useCallback(() => {
    if (newTodo.trim()) {
      onAddTodo(newTodo.trim(), newDueDate);
      setNewTodo('');
      setNewDueDate('');
    }
  }, [newTodo, newDueDate, onAddTodo]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTodo();
    }
  }, [handleAddTodo]);

  return (
    <div className="card">
      <div className="space-y-3">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            className="input-field flex-1"
            onKeyPress={handleKeyPress}
          />
          <button
            onClick={handleAddTodo}
            disabled={!newTodo.trim()}
            className="btn-primary flex items-center space-x-1 px-4"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <StyledDatePicker
            value={newDueDate}
            onChange={setNewDueDate}
            placeholder="Set due date (optional)"
            min={format(new Date(), 'yyyy-MM-dd')}
            className="flex-1"
          />
          {newDueDate && (
            <button
              onClick={() => setNewDueDate('')}
              className="text-neutral-500 hover:text-neutral-700 p-1"
              title="Clear due date"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

const TodoList: React.FC = () => {
  const { state, dispatch } = useApp();
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [showAllOverdue, setShowAllOverdue] = useState(false);
  const [showAllToday, setShowAllToday] = useState(false);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [showAllFiltered, setShowAllFiltered] = useState(false);

  // Memoized calculations to prevent unnecessary recalculations
  const todoCategories = useMemo(() => {
    const todos = state.todos;
    const completedTodos = todos.filter(todo => todo.completed);
    const pendingTodos = todos.filter(todo => !todo.completed);
    const overdueTodos = pendingTodos.filter(todo => 
      todo.dueDate && isPast(todo.dueDate) && !isToday(todo.dueDate)
    );
    const todayTodos = pendingTodos.filter(todo => 
      !todo.dueDate || isToday(todo.dueDate)
    );
    const upcomingTodos = pendingTodos.filter(todo => 
      todo.dueDate && !isToday(todo.dueDate) && !isPast(todo.dueDate)
    );

    return {
      all: todos,
      overdue: overdueTodos,
      today: todayTodos,
      upcoming: upcomingTodos,
      completed: completedTodos,
    };
  }, [state.todos]);

  // Get filtered todos based on current filter
  const filteredTodos = useMemo(() => {
    return todoCategories[currentFilter];
  }, [todoCategories, currentFilter]);

  // Toggle filter function
  const toggleFilter = useCallback((filter: FilterType) => {
    setCurrentFilter(prev => prev === filter ? 'all' : filter);
    // Reset all expansion states when switching filters
    setShowAllOverdue(false);
    setShowAllToday(false);
    setShowAllUpcoming(false);
    setShowAllCompleted(false);
    setShowAllFiltered(false);
  }, []);

  // Toggle functions for show more/less
  const toggleShowAllOverdue = useCallback(() => {
    setShowAllOverdue(prev => !prev);
  }, []);

  const toggleShowAllToday = useCallback(() => {
    setShowAllToday(prev => !prev);
  }, []);

  const toggleShowAllUpcoming = useCallback(() => {
    setShowAllUpcoming(prev => !prev);
  }, []);

  const toggleShowAllCompleted = useCallback(() => {
    setShowAllCompleted(prev => !prev);
  }, []);

  const toggleShowAllFiltered = useCallback(() => {
    setShowAllFiltered(prev => !prev);
  }, []);

  // Add todo function that the form will call
  const handleAddTodo = useCallback((text: string, dueDate: string) => {
    const todo: TodoItem = {
      id: Date.now().toString(),
      text: text,
      completed: false,
      createdDate: new Date(),
      dueDate: dueDate ? new Date(dueDate) : undefined,
    };
    
    dispatch({ type: 'ADD_TODO', payload: todo });
  }, [dispatch]);

  const toggleTodo = (todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        completed: !todo.completed,
      },
    });
  };

  const deleteTodo = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TODO', payload: id });
  }, [dispatch]);

  const rescheduleToToday = useCallback((todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        dueDate: new Date(),
      },
    });
  }, [dispatch]);

  const rescheduleToTomorrow = useCallback((todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        dueDate: addDays(new Date(), 1),
      },
    });
  }, [dispatch]);

  // Memoized TodoItem component to prevent unnecessary re-renders
  const TodoItemComponent = React.memo<{ 
    todo: TodoItem; 
    showDate?: boolean; 
    showReschedule?: boolean;
    onToggle: (todo: TodoItem) => void;
    onDelete: (id: string) => void;
    onRescheduleToday: (todo: TodoItem) => void;
    onRescheduleToTomorrow: (todo: TodoItem) => void;
  }>(({ 
    todo, 
    showDate = false, 
    showReschedule = false,
    onToggle,
    onDelete,
    onRescheduleToday,
    onRescheduleToTomorrow
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
      className={`flex items-start space-x-3 p-3 rounded-lg border ${
        todo.completed 
          ? 'bg-green-50 border-green-200'
          : todo.dueDate && isPast(todo.dueDate) && !isToday(todo.dueDate)
          ? 'bg-red-50 border-red-200'
          : 'bg-white border-gray-200'
      }`}
    >
      <button
        onClick={() => onToggle(todo)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
          todo.completed
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-gray-300 hover:border-primary-500'
        }`}
      >
        {todo.completed && <Check size={12} />}
      </button>

      <div className="flex-1 min-w-0">
        <div className={`${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
          {todo.text}
        </div>
        
        {showDate && todo.dueDate && (
          <div className={`text-xs mt-1 flex items-center space-x-1 ${
            isPast(todo.dueDate) && !isToday(todo.dueDate) && !todo.completed
              ? 'text-red-600'
              : isToday(todo.dueDate)
              ? 'text-blue-600'
              : 'text-gray-500'
          }`}>
            <Calendar size={12} />
            <span>
              {isToday(todo.dueDate) 
                ? 'Today'
                : isPast(todo.dueDate) 
                ? `Overdue: ${format(todo.dueDate, 'MMM dd')}`
                : format(todo.dueDate, 'MMM dd, yyyy')
              }
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-1">
        {showReschedule && !todo.completed && (
          <>
            <button
              onClick={() => onRescheduleToday(todo)}
              className="text-blue-600 hover:text-blue-800 p-1 text-xs bg-blue-100 rounded"
              title="Reschedule to today"
            >
              Today
            </button>
            <button
              onClick={() => onRescheduleToTomorrow(todo)}
              className="text-orange-600 hover:text-orange-800 p-1 text-xs bg-orange-100 rounded"
              title="Reschedule to tomorrow"
            >
              Tomorrow
            </button>
          </>
        )}
        
        <button
          onClick={() => onDelete(todo.id)}
          className="text-red-600 hover:text-red-800 p-1"
          title="Delete todo"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  ));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-neutral-800 mb-4">Todo List</h2>
        
        {/* Add Todo Form - Separated to prevent re-renders */}
        <AddTodoForm onAddTodo={handleAddTodo} />
      </div>

      {/* Stats & Filters */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-neutral-800">Categories</h3>
          {currentFilter !== 'all' && (
            <button
              onClick={() => setCurrentFilter('all')}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1"
            >
              <Filter size={14} />
              <span>Show All ({todoCategories.all.length})</span>
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button
            onClick={() => toggleFilter('overdue')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'overdue'
                ? 'bg-red-100 border-red-300 ring-2 ring-red-200'
                : 'bg-red-50 border-red-200 hover:bg-red-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'overdue' ? 'bg-red-600' : 'bg-red-500'
              }`}>
                <AlertTriangle className="text-white" size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-red-700">{todoCategories.overdue.length}</div>
                <div className="text-red-600 text-sm">Overdue</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => toggleFilter('today')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'today'
                ? 'bg-blue-100 border-blue-300 ring-2 ring-blue-200'
                : 'bg-blue-50 border-blue-200 hover:bg-blue-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'today' ? 'bg-blue-600' : 'bg-blue-500'
              }`}>
                <Calendar className="text-white" size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-blue-700">{todoCategories.today.length}</div>
                <div className="text-blue-600 text-sm">Today</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => toggleFilter('upcoming')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'upcoming'
                ? 'bg-yellow-100 border-yellow-300 ring-2 ring-yellow-200'
                : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'upcoming' ? 'bg-yellow-600' : 'bg-yellow-500'
              }`}>
                <Calendar className="text-white" size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-yellow-700">{todoCategories.upcoming.length}</div>
                <div className="text-yellow-600 text-sm">Upcoming</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => toggleFilter('completed')}
            className={`card transition-all duration-200 text-left hover:scale-105 hover:shadow-lg ${
              currentFilter === 'completed'
                ? 'bg-green-100 border-green-300 ring-2 ring-green-200'
                : 'bg-green-50 border-green-200 hover:bg-green-100'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg transition-colors ${
                currentFilter === 'completed' ? 'bg-green-600' : 'bg-green-500'
              }`}>
                <Check className="text-white" size={20} />
              </div>
              <div>
                <div className="text-xl font-bold text-green-700">{todoCategories.completed.length}</div>
                <div className="text-green-600 text-sm">Completed</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Filtered Todo Display */}
      {currentFilter === 'all' ? (
        // Show all categories when not filtered
        <div className="space-y-6">
          {/* Overdue Tasks */}
          {todoCategories.overdue.length > 0 && (
            <div className="card border-red-200 bg-red-50">
              <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center space-x-2">
                <AlertTriangle className="text-red-600" size={20} />
                <span>Overdue Tasks ({todoCategories.overdue.length})</span>
              </h3>
              <div className="space-y-2">
                <AnimatePresence>
                  {(showAllOverdue 
                    ? todoCategories.overdue 
                    : todoCategories.overdue.slice(0, 5)
                  ).map((todo) => (
                    <TodoItemComponent 
                      key={todo.id} 
                      todo={todo} 
                      showDate 
                      showReschedule
                      onToggle={toggleTodo}
                      onDelete={deleteTodo}
                      onRescheduleToday={rescheduleToToday}
                      onRescheduleToTomorrow={rescheduleToTomorrow}
                    />
                  ))}
                </AnimatePresence>
                {todoCategories.overdue.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllOverdue}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllOverdue 
                          ? 'Show less' 
                          : `And ${todoCategories.overdue.length - 5} more overdue tasks...`
                        }
                      </span>
                      {showAllOverdue ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Today's Tasks */}
          {todoCategories.today.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
                <Calendar className="text-blue-600" size={20} />
                <span>Today's Tasks ({todoCategories.today.length})</span>
              </h3>
              <div className="space-y-2">
                <AnimatePresence>
                  {(showAllToday 
                    ? todoCategories.today 
                    : todoCategories.today.slice(0, 5)
                  ).map((todo) => (
                    <TodoItemComponent 
                      key={todo.id} 
                      todo={todo}
                      onToggle={toggleTodo}
                      onDelete={deleteTodo}
                      onRescheduleToday={rescheduleToToday}
                      onRescheduleToTomorrow={rescheduleToTomorrow}
                    />
                  ))}
                </AnimatePresence>
                {todoCategories.today.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllToday}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllToday 
                          ? 'Show less' 
                          : `And ${todoCategories.today.length - 5} more today's tasks...`
                        }
                      </span>
                      {showAllToday ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Upcoming Tasks */}
          {todoCategories.upcoming.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
                <Calendar className="text-yellow-600" size={20} />
                <span>Upcoming Tasks ({todoCategories.upcoming.length})</span>
              </h3>
              <div className="space-y-2">
                <AnimatePresence>
                  {(showAllUpcoming 
                    ? todoCategories.upcoming 
                    : todoCategories.upcoming.slice(0, 5)
                  ).map((todo) => (
                    <TodoItemComponent 
                      key={todo.id} 
                      todo={todo} 
                      showDate
                      onToggle={toggleTodo}
                      onDelete={deleteTodo}
                      onRescheduleToday={rescheduleToToday}
                      onRescheduleToTomorrow={rescheduleToTomorrow}
                    />
                  ))}
                </AnimatePresence>
                {todoCategories.upcoming.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllUpcoming}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllUpcoming 
                          ? 'Show less' 
                          : `And ${todoCategories.upcoming.length - 5} more upcoming tasks...`
                        }
                      </span>
                      {showAllUpcoming ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Completed Tasks */}
          {todoCategories.completed.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center space-x-2">
                <Check className="text-green-600" size={20} />
                <span>Completed Tasks ({todoCategories.completed.length})</span>
              </h3>
              <div className="space-y-2">
                <AnimatePresence>
                  {(showAllCompleted 
                    ? todoCategories.completed.slice().reverse()
                    : todoCategories.completed.slice(-5).reverse()
                  ).map((todo) => (
                    <TodoItemComponent 
                      key={todo.id} 
                      todo={todo} 
                      showDate
                      onToggle={toggleTodo}
                      onDelete={deleteTodo}
                      onRescheduleToday={rescheduleToToday}
                      onRescheduleToTomorrow={rescheduleToTomorrow}
                    />
                  ))}
                </AnimatePresence>
                {todoCategories.completed.length > 5 && (
                  <div className="text-center py-2">
                    <button
                      onClick={toggleShowAllCompleted}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                    >
                      <span>
                        {showAllCompleted 
                          ? 'Show less' 
                          : `And ${todoCategories.completed.length - 5} more completed tasks...`
                        }
                      </span>
                      {showAllCompleted ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        // Show filtered todos
        <div className="card">
          <h3 className="text-lg font-bold text-neutral-800 mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {currentFilter === 'overdue' && <AlertTriangle className="text-red-600" size={20} />}
              {currentFilter === 'today' && <Calendar className="text-blue-600" size={20} />}
              {currentFilter === 'upcoming' && <Calendar className="text-yellow-600" size={20} />}
              {currentFilter === 'completed' && <Check className="text-green-600" size={20} />}
              <span className="capitalize">{currentFilter} Tasks ({filteredTodos.length})</span>
            </div>
            <button
              onClick={() => setCurrentFilter('all')}
              className="text-sm text-neutral-500 hover:text-neutral-700"
            >
              Clear Filter
            </button>
          </h3>
          
          {filteredTodos.length > 0 ? (
            <div className="space-y-2">
              <AnimatePresence>
                {(showAllFiltered 
                  ? filteredTodos 
                  : filteredTodos.slice(0, 5)
                ).map((todo) => (
                  <TodoItemComponent 
                    key={todo.id} 
                    todo={todo} 
                    showDate={currentFilter !== 'today'}
                    showReschedule={currentFilter === 'overdue'}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                    onRescheduleToday={rescheduleToToday}
                    onRescheduleToTomorrow={rescheduleToTomorrow}
                  />
                ))}
              </AnimatePresence>
              {filteredTodos.length > 5 && (
                <div className="text-center py-2">
                  <button
                    onClick={toggleShowAllFiltered}
                    className="text-primary-600 hover:text-primary-700 text-sm font-medium hover:underline transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>
                      {showAllFiltered 
                        ? 'Show less' 
                        : `And ${filteredTodos.length - 5} more ${
                            currentFilter === 'overdue' ? 'overdue tasks' : 
                            currentFilter === 'today' ? "today's tasks" :
                            currentFilter === 'upcoming' ? 'upcoming tasks' :
                            'completed tasks'
                          }...`
                      }
                    </span>
                    {showAllFiltered ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-neutral-500">
              <Calendar className="mx-auto mb-2" size={32} />
              <p>No {currentFilter} tasks found</p>
            </div>
          )}
        </div>
      )}

      {/* Empty State - All todos */}
      {todoCategories.all.length === 0 && (
        <div className="card text-center py-12">
          <Check className="mx-auto mb-4 text-neutral-400" size={48} />
          <h3 className="text-lg font-medium text-neutral-800 mb-2">No Tasks Yet</h3>
          <p className="text-neutral-600">
            Add your first task to get started with your todo list
          </p>
        </div>
      )}
    </div>
  );
};

export default TodoList;
