-- Check Current Database Schema
-- Run this to see what columns actually exist in your tables

-- Check database table structures
-- Expected columns:
-- pomodoro_settings: id, study_duration, current_session, is_active, is_break, sound_enabled, current_topic, current_cycle, created_at, updated_at
-- spaced_repetition_items: id, topic, notes, study_date, next_review, review_count, completed, missed_dates, created_at, updated_at
-- todo_items: id, text, completed, created_date, due_date, created_at, updated_at
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'pomodoro_settings' 
ORDER BY ordinal_position;

-- Check all table names in your database
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;
