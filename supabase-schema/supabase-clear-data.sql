-- Clear All Test Data from Study Companion App
-- ⚠️ WARNING: This will DELETE ALL data from your database!
-- Use this before making your app public to remove test/dummy data

-- Clear all data from all tables
DELETE FROM countdown_timers;
DELETE FROM pomodoro_cycles;
DELETE FROM study_sessions;
DELETE FROM clat_mock_data;
DELETE FROM clat_sectional_data;
DELETE FROM todo_items;
DELETE FROM spaced_repetition_items;

-- Reset pomodoro settings to defaults
UPDATE pomodoro_settings SET
    study_duration = 25,
    current_session = 1,
    is_active = FALSE,
    is_break = FALSE,
    sound_enabled = TRUE,
    current_topic = 'Study Session',
    current_cycle = NULL,
    updated_at = NOW()
WHERE id = 'settings';

-- Reset sequences (if using auto-incrementing IDs)
-- Note: We use text IDs, so this isn't needed, but keeping for reference
-- ALTER SEQUENCE IF EXISTS some_sequence_name RESTART WITH 1;

-- Verify all tables are empty
SELECT 'pomodoro_settings' as table_name, COUNT(*) as row_count FROM pomodoro_settings
UNION ALL
SELECT 'spaced_repetition_items', COUNT(*) FROM spaced_repetition_items
UNION ALL
SELECT 'todo_items', COUNT(*) FROM todo_items
UNION ALL
SELECT 'study_sessions', COUNT(*) FROM study_sessions
UNION ALL
SELECT 'clat_sectional_data', COUNT(*) FROM clat_sectional_data
UNION ALL
SELECT 'clat_mock_data', COUNT(*) FROM clat_mock_data
UNION ALL
SELECT 'pomodoro_cycles', COUNT(*) FROM pomodoro_cycles
UNION ALL
SELECT 'countdown_timers', COUNT(*) FROM countdown_timers;
