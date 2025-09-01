-- Study Companion Database Schema for Supabase
-- Run this in your Supabase SQL editor to create the tables

-- Enable Row Level Security (RLS) for all tables
-- Note: For now, we'll disable RLS for simplicity. In production, you'd want proper user authentication.

-- 1. Spaced Repetition Items
CREATE TABLE spaced_repetition_items (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,
    notes TEXT,
    study_date TIMESTAMPTZ NOT NULL,
    next_review TIMESTAMPTZ NOT NULL,
    review_count INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    missed_dates JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Todo Items  
CREATE TABLE todo_items (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    due_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Study Sessions
CREATE TABLE study_sessions (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    type TEXT NOT NULL, -- 'pomodoro' or 'manual'
    topic TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CLAT Sectional Data
CREATE TABLE clat_sectional_data (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    english INTEGER NOT NULL,
    gk INTEGER NOT NULL,
    legal INTEGER NOT NULL,
    logical INTEGER NOT NULL,
    quantitative INTEGER NOT NULL,
    total INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. CLAT Mock Data  
CREATE TABLE clat_mock_data (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    english INTEGER NOT NULL,
    gk INTEGER NOT NULL,
    legal INTEGER NOT NULL,
    logical INTEGER NOT NULL,
    quantitative INTEGER NOT NULL,
    total INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Pomodoro Settings (single row table)
CREATE TABLE pomodoro_settings (
    id TEXT PRIMARY KEY DEFAULT 'settings',
    study_duration INTEGER DEFAULT 25,
    current_session INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT FALSE,
    is_break BOOLEAN DEFAULT FALSE,
    time_left INTEGER DEFAULT 1500,
    sound_enabled BOOLEAN DEFAULT TRUE,
    current_topic TEXT DEFAULT 'Study Session',
    current_cycle JSONB,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Pomodoro Cycles
CREATE TABLE pomodoro_cycles (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    topic TEXT NOT NULL,
    total_duration INTEGER NOT NULL, -- in minutes
    completed_sessions INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Countdown Timers
CREATE TABLE countdown_timers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default pomodoro settings
INSERT INTO pomodoro_settings (id) VALUES ('settings') ON CONFLICT DO NOTHING;

-- Disable RLS for all tables (for simplicity in this demo)
-- In production, you'd want proper authentication and RLS policies
ALTER TABLE spaced_repetition_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE todo_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE clat_sectional_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE clat_mock_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_cycles DISABLE ROW LEVEL SECURITY;
ALTER TABLE countdown_timers DISABLE ROW LEVEL SECURITY;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to update updated_at automatically
CREATE TRIGGER update_spaced_repetition_items_updated_at BEFORE UPDATE ON spaced_repetition_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_todo_items_updated_at BEFORE UPDATE ON todo_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_countdown_timers_updated_at BEFORE UPDATE ON countdown_timers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pomodoro_settings_updated_at BEFORE UPDATE ON pomodoro_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
