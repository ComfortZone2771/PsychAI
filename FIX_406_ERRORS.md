# How to Fix the 406 Errors

The 406 errors you're seeing are caused by missing database tables and policies in your Supabase project. Even though the tables appear in your schema, they may not be created in the actual database with proper security policies. Here's exactly what you need to do to fix this:

## Step 1: Run the SQL Commands

1. Go to your Supabase dashboard: https://app.supabase.com/project/ynvxmnlnswkpankwgetw
2. In the left sidebar, click on "SQL Editor"
3. Copy the entire contents of the [schema.sql](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/schema.sql) file
4. Paste it into the SQL Editor
5. Click "Run" to execute all the commands

This will create or verify:

- The `organizations` table
- The `profiles` table
- All necessary Row Level Security (RLS) policies
- Functions and triggers for proper data access and automatic profile creation
- A default organization

## Step 2: Verify Tables Were Created

After running the SQL commands, verify the tables were created:

```sql
-- Check if tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles', 'organizations');

-- Check if your user exists in auth.users
SELECT id, email FROM auth.users;
```

## Step 3: Test Automatic Profile Creation

The schema now includes a trigger that automatically creates a profile when a user signs up. To test this:

1. Sign out of the application if you're currently signed in
2. Sign up with a new account
3. Check if a profile was automatically created:

```sql
SELECT * FROM public.profiles;
```

If you're using an existing account that doesn't have a profile, you can manually create one:

```sql
INSERT INTO public.profiles (id, first_name, last_name, email, organization_id)
SELECT
    'YOUR_USER_ID',  -- Replace with your actual user ID from auth.users
    'Your First Name',
    'Your Last Name',
    'your-email@example.com',
    (SELECT id FROM public.organizations LIMIT 1)
WHERE NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = 'YOUR_USER_ID'
);
```

## Step 4: Set Up Storage Policies (Optional but Recommended)

For file uploads to work properly, you'll also need to set up storage policies:

1. In your Supabase dashboard, go to "Storage"
2. For each bucket (media and documents), add the following policies:

For media bucket:

```sql
CREATE POLICY "Allow org members to manage media"
ON storage.objects FOR ALL
USING (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1]);
```

For documents bucket:

```sql
CREATE POLICY "Allow org members to manage documents"
ON storage.objects FOR ALL
USING (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1]);
```

## Step 5: Refresh the Application

After running these commands:

1. Refresh your browser at http://localhost:3000
2. Sign out and sign back in if you were already logged in
3. The 406 errors should be resolved

## What This Fixes

- Profile loading (header dropdown will show your information)
- Case listing and management
- All database operations that were failing due to missing tables or policies
- File uploads and storage access
- Organization-based data isolation
- Automatic profile creation for new users

The application should work completely after these steps. The automatic profile creation means new users will no longer encounter 406 errors immediately after signing up.
