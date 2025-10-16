# Troubleshooting Guide

This guide addresses common issues you might encounter with the application, particularly related to authentication, profiles, and database access.

## 1. 406 Errors When Fetching Profiles/Cases

### Problem

You're seeing 406 errors when trying to fetch profiles or cases.

### Solution

This typically means the required tables don't have Row Level Security (RLS) enabled or don't have the proper policies set up. Follow these steps:

1. Run the SQL commands in [safe_rls_setup.sql](safe_rls_setup.sql) to safely enable RLS and set up policies without affecting existing data
2. Ensure Row Level Security (RLS) policies are applied correctly

### Verification Steps

```sql
-- Check if RLS is enabled on key tables
SELECT relname, relrowsecurity
FROM pg_class
WHERE relname IN ('profiles', 'organizations', 'cases', 'case_media', 'documents');

-- Check existing policies
SELECT polname, polrelid::regclass
FROM pg_policy
WHERE polrelid::regclass::text IN ('profiles', 'organizations', 'cases');
```

## 2. PGRST106 Error: "The schema must be one of the following: api"

### Problem

You're seeing an error message like:

```
{code: 'PGRST106', details: null, hint: null, message: 'The schema must be one of the following: api'}
```

### Solution

This means PostgREST is configured to only allow access to the `api` schema, but your tables are in the `public` schema. Run the fix script:

1. Run the SQL commands in [fix_pgrst106_error.sql](fix_pgrst106_error.sql) to create views in the `api` schema
2. This creates views that point to your `public` tables

### Verification Steps

```sql
-- Check if api schema exists
SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'api';

-- Check if views exist in api schema
SELECT table_name FROM information_schema.views WHERE table_schema = 'api';
```

## 3. PGRST116 Error: "JSON object requested, multiple (or no) rows returned"

### Problem

You're seeing an error message like:

```
{code: 'PGRST116', details: 'The result contains 0 rows', hint: null, message: 'JSON object requested, multiple (or no) rows returned'}
```

### Solution

This error occurs when using `.single()` to fetch a record that doesn't exist (like a profile for a new user). The application now handles this by:

1. Using `.maybeSingle()` instead of `.single()` to gracefully handle missing records
2. Prompting users to create a profile if one doesn't exist
3. Providing a clear UI flow for profile creation

No additional action is needed - this is now handled automatically by the application.

## 4. Authentication Issues

### Problem

Authentication seems to work but you can't access certain data.

### Solution

Ensure your user has:

1. A profile entry in the profiles table
2. An associated organization
3. Proper RLS policies applied

With the updated schema, profiles should be automatically created when users sign up. If you're still having issues:

### Verification Steps

```sql
-- Check if your user exists in auth.users
SELECT id, email FROM auth.users WHERE id = auth.uid();

-- Check if your user has a profile
SELECT * FROM public.profiles WHERE id = auth.uid();

-- If no profile exists, the automatic creation trigger may not be working
-- You can manually create one:
INSERT INTO public.profiles (id, first_name, last_name, email, organization_id)
VALUES (
    auth.uid(),
    'First',
    'Last',
    'your-email@example.com',
    (SELECT id FROM public.organizations LIMIT 1)
);
```

## 5. RLS Policy Issues

### Problem

You're getting permission denied errors even though you're authenticated.

### Solution

Check that RLS policies are properly defined and applied:

### Verification Steps

```sql
-- Check existing policies
SELECT * FROM pg_policy WHERE polrelid IN (
    SELECT oid FROM pg_class WHERE relname IN ('profiles', 'organizations', 'cases', 'case_media', 'documents', 'transcripts', 'assessment_reports', 'competency_analysis_results', 'indicator_score_items', 'document_chunks')
);

-- Recreate policies if needed using commands from safe_rls_setup.sql
```

## 6. Edge Function CORS Issues

### Problem

Edge functions are returning CORS errors.

### Solution

1. Ensure you're using the correct project URL where functions are deployed
2. Check that the function is properly deployed
3. Verify CORS settings in your Supabase project

### Verification Steps

1. Test the edge function directly in the Supabase dashboard
2. Check browser console for specific CORS error messages
3. Confirm the SUPABASE_URL in your client matches where functions are deployed

## 7. Automatic Profile Creation Not Working

### Problem

New users are signing up but profiles aren't being created automatically.

### Solution

Check that the trigger function is properly set up:

### Verification Steps

```sql
-- Check if the trigger exists
SELECT tgname, proname
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgrelid = 'auth.users'::regclass
AND tgname = 'on_auth_user_created';

-- Check if the function exists
SELECT proname FROM pg_proc WHERE proname = 'handle_new_user';

-- If missing, run the safe_rls_setup.sql file
```

## 8. Testing Your Setup

### Create Test Data

After setting up the tables, create some test data:

```sql
-- Insert a test organization (if not exists)
INSERT INTO public.organizations (name)
SELECT 'Test Organization'
WHERE NOT EXISTS (SELECT 1 FROM public.organizations WHERE name = 'Test Organization');

-- Note the organization ID and use it below:
INSERT INTO public.profiles (id, organization_id, first_name, last_name, email)
SELECT
    auth.uid(),
    (SELECT id FROM public.organizations WHERE name = 'Test Organization' LIMIT 1),
    'Test',
    'User',
    'test@example.com'
WHERE NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid());
```

## 9. Common Debugging Commands

```sql
-- Check current user
SELECT auth.uid();

-- Check if tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles', 'organizations', 'cases');

-- Check RLS status
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('profiles', 'organizations');

-- View existing policies
SELECT polname, polrelid::regclass
FROM pg_policy
WHERE polrelid::regclass::text IN ('profiles', 'organizations');

-- Check trigger functions
SELECT proname, probin FROM pg_proc WHERE proname LIKE '%handle%';

-- Check schemas
SELECT schema_name FROM information_schema.schemata;
```

If you continue to have issues, please share:

1. The exact error message
2. Which operation is failing
3. Whether you've run the setup commands
4. Any recent changes to your database or code
