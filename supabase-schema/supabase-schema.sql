-- Complete Supabase Schema for Study Companion App
-- Run this in Supabase SQL Editor to set up all tables from scratch

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS countdown_timers;
DROP TABLE IF EXISTS pomodoro_cycles;
DROP TABLE IF EXISTS study_sessions;
DROP TABLE IF EXISTS clat_mock_data;
DROP TABLE IF EXISTS clat_sectional_data;
DROP TABLE IF EXISTS todo_items;
DROP TABLE IF EXISTS spaced_repetition_items;
DROP TABLE IF EXISTS pomodoro_settings;

-- 1. Pomodoro Settings (single row table)
CREATE TABLE pomodoro_settings (
    id TEXT PRIMARY KEY DEFAULT 'settings',
    study_duration INTEGER DEFAULT 25,
    current_session INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT FALSE,
    is_break BOOLEAN DEFAULT FALSE,
    sound_enabled BOOLEAN DEFAULT TRUE,
    current_topic TEXT DEFAULT 'Study Session',
    current_cycle JSONB, -- {sessions, totalDuration, startTime}
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Spaced Repetition Items
CREATE TABLE spaced_repetition_items (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,
    notes TEXT,
    study_date TIMESTAMPTZ NOT NULL,
    next_review TIMESTAMPTZ NOT NULL,
    review_count INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    missed_dates JSONB DEFAULT '[]', -- Array of missed dates
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Todo Items
CREATE TABLE todo_items (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_date TIMESTAMPTZ NOT NULL,
    due_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Study Sessions
CREATE TABLE study_sessions (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    type TEXT NOT NULL CHECK (type IN ('pomodoro', 'free-study', 'manual')),
    topic TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CLAT Sectional Data
CREATE TABLE clat_sectional_data (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    english JSONB NOT NULL,  -- {totalQuestions, attempted, correct, wrong, timeTaken}
    gk JSONB NOT NULL,       -- Current Affairs section (stored as 'gk' for backwards compatibility)
    legal JSONB NOT NULL,    -- Legal Reasoning section  
    logical JSONB NOT NULL,  -- Logical Reasoning section
    quantitative JSONB NOT NULL, -- Quantitative Techniques section
    time_taken INTEGER NOT NULL, -- Total time taken in minutes
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CLAT Mock Data  
CREATE TABLE clat_mock_data (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    total_questions INTEGER NOT NULL,
    attempted INTEGER NOT NULL,
    correct INTEGER NOT NULL,
    wrong INTEGER NOT NULL,
    time_taken INTEGER NOT NULL, -- Total time taken in minutes
    english JSONB NOT NULL,      -- Section details as JSON
    gk JSONB NOT NULL,           -- Current Affairs section (stored as 'gk')
    legal JSONB NOT NULL,        -- Legal Reasoning section
    logical JSONB NOT NULL,      -- Logical Reasoning section
    quantitative JSONB NOT NULL, -- Quantitative Techniques section
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Pomodoro Cycles
CREATE TABLE pomodoro_cycles (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    topic TEXT NOT NULL,
    total_duration INTEGER NOT NULL, -- total study time in minutes
    completed_sessions INTEGER NOT NULL DEFAULT 4, -- always 4 for completed cycles
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Countdown Timers
CREATE TABLE countdown_timers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default pomodoro settings
INSERT INTO pomodoro_settings (
    id, 
    study_duration, 
    current_session, 
    is_active, 
    is_break, 
    sound_enabled, 
    current_topic, 
    current_cycle
) VALUES (
    'settings', 
    25, 
    1, 
    false, 
    false, 
    true, 
    'Study Session', 
    null
)
ON CONFLICT (id) DO NOTHING;

-- Disable Row Level Security for all tables (for simplicity in demo)
-- Note: In production, you should enable RLS and create appropriate policies
ALTER TABLE pomodoro_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE spaced_repetition_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE todo_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE clat_sectional_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE clat_mock_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_cycles DISABLE ROW LEVEL SECURITY;
ALTER TABLE countdown_timers DISABLE ROW LEVEL SECURITY;

-- Create indexes for better performance
CREATE INDEX idx_spaced_repetition_next_review ON spaced_repetition_items(next_review);
CREATE INDEX idx_spaced_repetition_completed ON spaced_repetition_items(completed);
CREATE INDEX idx_todo_items_due_date ON todo_items(due_date);
CREATE INDEX idx_todo_items_completed ON todo_items(completed);
CREATE INDEX idx_study_sessions_date ON study_sessions(date);
CREATE INDEX idx_clat_sectional_date ON clat_sectional_data(date);
CREATE INDEX idx_clat_mock_date ON clat_mock_data(date);
CREATE INDEX idx_countdown_timers_end_date ON countdown_timers(end_date);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to relevant tables
CREATE TRIGGER update_pomodoro_settings_updated_at BEFORE UPDATE ON pomodoro_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_spaced_repetition_items_updated_at BEFORE UPDATE ON spaced_repetition_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_todo_items_updated_at BEFORE UPDATE ON todo_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
