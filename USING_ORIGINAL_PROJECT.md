# Using Your Project for Full Functionality

## Current Configuration

We've switched back to using your Supabase project where the Edge Functions are deployed:

- **Project URL**: https://ynvxmnlnswkpankwgetw.supabase.co
- **Anon Key**: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inludnhtbmxuc3drcGFua3dnZXR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDcyOTA3NjksImV4cCI6MjA2Mjg2Njc2OX0.2fkg4YshTjeP3afzvl2jfWJ3mauQIPZN17sQxgKBhxE

## Current Status

With this configuration:

### Edge Functions Working

1. **Edge Functions**: gemini-assessment-agent and start-analysis are working correctly
2. **AI Processing**: Full pipeline for case processing works when tables are set up

### Tables That Need to Be Created

Your project schema includes the necessary tables but they may not be created in the database:

1. **Profiles**: For user management
2. **Organizations**: For organization scoping

Without these tables actually created in the database, you'll encounter 406 errors when trying to access user profiles or cases.

## Why This Change

We switched back to your project because:

1. The Edge Functions are deployed and working on your project
2. This provides full functionality including AI processing
3. No CORS errors will occur when invoking functions
4. You can test the complete workflow

## Setting Up Missing Tables

Before you can fully use the application, you need to create the tables that exist in your schema but aren't in the database:

1. Follow the instructions in [FIX_406_ERRORS.md](FIX_406_ERRORS.md) to run the SQL commands
2. This will create the profiles and organizations tables in your database
3. Create a test organization and user profile

## Next Steps

1. **Set Up Tables**: Run the SQL commands in [schema.sql](schema.sql) as described in [FIX_406_ERRORS.md](FIX_406_ERRORS.md)
2. **Sign Up/Sign In**: Create an account or sign in to your project
3. **Create Profile**: Ensure your user has a corresponding profile entry
4. **Test Functions**: Use the FunctionTest component to verify functions work
5. **Create Test Case**: Create a new assessment case
6. **Process Case**: Run the case through the AI processing pipeline
7. **View Results**: Check the generated reports

## Available Features (After Setting Up Tables)

With your project configuration and tables set up:

- Full authentication and user management
- Case creation and management
- File upload (media and documents)
- AI processing through Edge Functions
- Automated competency analysis
- Report generation
- All UI components and navigation

## Troubleshooting

If you encounter issues:

1. Refer to [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common solutions
2. Check that you've created the missing tables using the schema.sql file
3. Verify Row Level Security policies are applied
4. Ensure your user has a profile entry

You should now be able to use all features of the application after setting up the missing tables.
