# Database Setup for Missing Tables

This directory contains scripts to set up Row Level Security (RLS) and policies for your Supabase database.

## Files

- [safe_rls_setup.sql](safe_rls_setup.sql) - **Recommended**: A safe script that only enables RLS and sets up policies without affecting existing data
- [setup_missing_tables.sql](setup_missing_tables.sql) - A comprehensive script that creates tables if they don't exist and sets up RLS
- [fix_pgrst106_error.sql](fix_pgrst106_error.sql) - **NEW**: Fixes the "The schema must be one of the following: api" error
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Updated troubleshooting guide

## Understanding the Difference

### safe_rls_setup.sql (Recommended for RLS issues)

- **Does NOT drop or recreate existing tables**
- Only enables RLS on tables that don't have it
- Only creates policies if they don't exist
- Safe to run on databases with existing data
- Preserves all your existing seeded definitions

### setup_missing_tables.sql (Alternative)

- Uses `CREATE TABLE IF NOT EXISTS` (won't drop existing tables)
- But more comprehensive in setting up the entire structure

### fix_pgrst106_error.sql (NEW - For Schema Issues)

- Creates an `api` schema and views that point to your `public` tables
- Fixes the "The schema must be one of the following: api" error
- Does not affect your existing data

## What These Scripts Do

1. Enable Row Level Security (RLS) on all tables
2. Set up proper RLS policies for data isolation
3. Create automatic profile creation when users sign up
4. Add triggers to automatically update timestamps
5. Create helper functions for organization management
6. Fix schema access issues by creating api views

## How to Use (Recommended Safe Approach)

1. Go to your Supabase dashboard: https://app.supabase.com/project/ynvxmnlnswkpankwgetw
2. Navigate to the SQL Editor
3. Copy and paste the contents of [safe_rls_setup.sql](safe_rls_setup.sql)
4. Run the script

## How to Use (For Schema Error Fix)

If you're seeing the "The schema must be one of the following: api" error:

1. Go to your Supabase dashboard: https://app.supabase.com/project/ynvxmnlnswkpankwgetw
2. Navigate to the SQL Editor
3. Copy and paste the contents of [fix_pgrst106_error.sql](fix_pgrst106_error.sql)
4. Run the script

## How to Use (Alternative Comprehensive Approach)

If you prefer the more comprehensive approach:

1. Go to your Supabase dashboard: https://app.supabase.com/project/ynvxmnlnswkpankwgetw
2. Navigate to the SQL Editor
3. Copy and paste the contents of [setup_missing_tables.sql](setup_missing_tables.sql)
4. Run the script

## After Running Either Script

1. Visit http://localhost:3000
2. Sign out and sign back in (or sign up with a new account)
3. The 406 errors should now be resolved

## Troubleshooting

If you encounter any syntax errors when running the scripts, please let me know the exact error message and I can provide a fix.
