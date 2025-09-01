-- Fix CLAT tables to match application requirements
-- Run this in your Supabase SQL Editor to fix the schema mismatch

-- 1. Drop existing CLAT tables (they have wrong structure)
DROP TABLE IF EXISTS clat_sectional_data;
DROP TABLE IF EXISTS clat_mock_data;

-- 2. Recreate CLAT Sectional Data table with correct structure
CREATE TABLE clat_sectional_data (
    id TEXT PRIMARY KEY,
    date TIMESTAMPTZ NOT NULL,
    english JSONB NOT NULL,  -- Store as JSON: {totalQuestions, attempted, correct, wrong, timeTaken}
    gk JSONB NOT NULL,       -- Current Affairs section (stored as 'gk' for backwards compatibility)
    legal JSONB NOT NULL,    -- Legal Reasoning section  
    logical JSONB NOT NULL,  -- Logical Reasoning section
    quantitative JSONB NOT NULL, -- Quantitative Techniques section
    time_taken INTEGER NOT NULL, -- Total time taken in minutes
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Recreate CLAT Mock Data table with correct structure  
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

-- 4. Update study_sessions table to fix type constraint
ALTER TABLE study_sessions 
ALTER COLUMN type TYPE TEXT;

-- Add a check constraint for valid session types
ALTER TABLE study_sessions 
ADD CONSTRAINT valid_session_type 
CHECK (type IN ('pomodoro', 'free-study', 'manual'));

-- 5. Disable RLS for new tables (for simplicity in this demo)
ALTER TABLE clat_sectional_data DISABLE ROW LEVEL SECURITY;
ALTER TABLE clat_mock_data DISABLE ROW LEVEL SECURITY;
