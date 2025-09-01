import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// You'll need to replace these with your actual Supabase project credentials
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';


if (supabaseUrl === 'YOUR_SUPABASE_URL' || supabaseKey === 'YOUR_SUPABASE_ANON_KEY') {
  console.warn('⚠️ Supabase credentials not found. Please set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in your .env file');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database table names
export const TABLES = {
  SPACED_REPETITION: 'spaced_repetition_items',
  TODOS: 'todo_items', 
  STUDY_SESSIONS: 'study_sessions',
  CLAT_SECTIONAL: 'clat_sectional_data',
  CLAT_MOCK: 'clat_mock_data',
  POMODORO_SETTINGS: 'pomodoro_settings',
  POMODORO_CYCLES: 'pomodoro_cycles',
  COUNTDOWN_TIMERS: 'countdown_timers',
} as const;
