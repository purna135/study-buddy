import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, X, Calendar, AlertTriangle, Trash2 } from 'lucide-react';
import { format, isToday, isPast, addDays } from 'date-fns';
import { useApp } from '../contexts/AppContext';
import { TodoItem } from '../types';

const TodoList: React.FC = () => {
  const { state, dispatch } = useApp();
  const [newTodo, setNewTodo] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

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

  const addTodo = () => {
    if (newTodo.trim()) {
      const todo: TodoItem = {
        id: Date.now().toString(),
        text: newTodo.trim(),
        completed: false,
        createdDate: new Date(),
        dueDate: newDueDate ? new Date(newDueDate) : undefined,
      };
      
      dispatch({ type: 'ADD_TODO', payload: todo });
      setNewTodo('');
      setNewDueDate('');
    }
  };

  const toggleTodo = (todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        completed: !todo.completed,
      },
    });
  };

  const deleteTodo = (id: string) => {
    dispatch({ type: 'DELETE_TODO', payload: id });
  };

  const rescheduleToToday = (todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        dueDate: new Date(),
      },
    });
  };

  const rescheduleToTomorrow = (todo: TodoItem) => {
    dispatch({
      type: 'UPDATE_TODO',
      payload: {
        ...todo,
        dueDate: addDays(new Date(), 1),
      },
    });
  };

  const TodoItemComponent: React.FC<{ 
    todo: TodoItem; 
    showDate?: boolean; 
    showReschedule?: boolean;
  }> = ({ 
    todo, 
    showDate = false, 
    showReschedule = false 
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
        onClick={() => toggleTodo(todo)}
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
              onClick={() => rescheduleToToday(todo)}
              className="text-blue-600 hover:text-blue-800 p-1 text-xs bg-blue-100 rounded"
              title="Reschedule to today"
            >
              Today
            </button>
            <button
              onClick={() => rescheduleToTomorrow(todo)}
              className="text-orange-600 hover:text-orange-800 p-1 text-xs bg-orange-100 rounded"
              title="Reschedule to tomorrow"
            >
              Tomorrow
            </button>
          </>
        )}
        
        <button
          onClick={() => deleteTodo(todo.id)}
          className="text-red-600 hover:text-red-800 p-1"
          title="Delete todo"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Todo List</h2>
        
        {/* Add Todo */}
        <div className="card">
          <div className="space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="Add a new task..."
                className="input-field flex-1"
                onKeyPress={(e) => e.key === 'Enter' && addTodo()}
              />
              <button
                onClick={addTodo}
                disabled={!newTodo.trim()}
                className="btn-primary flex items-center space-x-1 px-4"
              >
                <Plus size={16} />
                <span>Add</span>
              </button>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="input-field text-sm"
                min={format(new Date(), 'yyyy-MM-dd')}
              />
              {newDueDate && (
                <button
                  onClick={() => setNewDueDate('')}
                  className="text-gray-500 hover:text-gray-700 p-1"
                  title="Clear due date"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <AlertTriangle className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-red-700">{overdueTodos.length}</div>
              <div className="text-red-600 text-sm">Overdue</div>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <Calendar className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-blue-700">{todayTodos.length}</div>
              <div className="text-blue-600 text-sm">Today</div>
            </div>
          </div>
        </div>

        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-500 rounded-lg">
              <Calendar className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-yellow-700">{upcomingTodos.length}</div>
              <div className="text-yellow-600 text-sm">Upcoming</div>
            </div>
          </div>
        </div>

        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <Check className="text-white" size={20} />
            </div>
            <div>
              <div className="text-xl font-bold text-green-700">{completedTodos.length}</div>
              <div className="text-green-600 text-sm">Completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overdue Tasks */}
      {overdueTodos.length > 0 && (
        <div className="card border-red-200 bg-red-50">
          <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center space-x-2">
            <AlertTriangle className="text-red-600" size={20} />
            <span>Overdue Tasks ({overdueTodos.length})</span>
          </h3>
          <div className="space-y-2">
            <AnimatePresence>
              {overdueTodos.map((todo) => (
                <TodoItemComponent 
                  key={todo.id} 
                  todo={todo} 
                  showDate 
                  showReschedule 
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Today's Tasks */}
      {todayTodos.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Calendar className="text-blue-600" size={20} />
            <span>Today's Tasks ({todayTodos.length})</span>
          </h3>
          <div className="space-y-2">
            <AnimatePresence>
              {todayTodos.map((todo) => (
                <TodoItemComponent key={todo.id} todo={todo} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Upcoming Tasks */}
      {upcomingTodos.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Calendar className="text-yellow-600" size={20} />
            <span>Upcoming Tasks ({upcomingTodos.length})</span>
          </h3>
          <div className="space-y-2">
            <AnimatePresence>
              {upcomingTodos.slice(0, 5).map((todo) => (
                <TodoItemComponent 
                  key={todo.id} 
                  todo={todo} 
                  showDate 
                />
              ))}
            </AnimatePresence>
            {upcomingTodos.length > 5 && (
              <div className="text-center text-gray-500 text-sm py-2">
                And {upcomingTodos.length - 5} more upcoming tasks...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completed Tasks */}
      {completedTodos.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
            <Check className="text-green-600" size={20} />
            <span>Completed Tasks ({completedTodos.length})</span>
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <AnimatePresence>
              {completedTodos.slice(-10).reverse().map((todo) => (
                <TodoItemComponent 
                  key={todo.id} 
                  todo={todo} 
                  showDate 
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Empty State */}
      {todos.length === 0 && (
        <div className="card text-center py-12">
          <Check className="mx-auto mb-4 text-gray-400" size={48} />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No Tasks Yet</h3>
          <p className="text-gray-600">
            Add your first task to get started with your todo list
          </p>
        </div>
      )}
    </div>
  );
};

export default TodoList;
