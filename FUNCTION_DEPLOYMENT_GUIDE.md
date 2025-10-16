# Function Deployment Guide

## Current Status

The Edge Functions ([gemini-assessment-agent](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/gemini-assessment-agent/index.ts) and [start-analysis](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/start-analysis/index.ts)) have been implemented but are not currently deployed to the Supabase project. This is why you're seeing CORS errors and network failures when trying to invoke them.

## Issues Identified

1. **Functions Not Deployed**: The Edge Functions exist in the codebase but haven't been deployed to the Supabase project
2. **Missing Docker**: Docker is required for local development but is not installed on this system
3. **Insufficient Privileges**: The account doesn't have privileges to link to the existing Supabase project

## Solutions

### Option 1: Deploy Functions to Supabase (Recommended)

To deploy the functions, you'll need:

1. **Supabase Account with Proper Permissions**:

   - An account with privileges to deploy functions to the project
   - The project reference ID (swssdcnuugxdosmnqwvj)

2. **Deployment Commands**:

   ```bash
   # Link to the project (requires proper permissions)
   supabase link --project-ref swssdcnuugxdosmnqwvj

   # Deploy both functions
   supabase functions deploy gemini-assessment-agent
   supabase functions deploy start-analysis
   ```

### Option 2: Set Up Local Development Environment

1. **Install Docker**:

   - Download and install Docker Desktop from https://docs.docker.com/desktop
   - Start Docker Desktop

2. **Serve Functions Locally**:
   ```bash
   # Serve functions locally for testing
   supabase functions serve
   ```

### Option 3: Manual Testing with cURL

You can test the functions manually using cURL if you have the proper authentication:

```bash
# Test gemini-assessment-agent
curl -X POST https://swssdcnuugxdosmnqwvj.supabase.co/functions/v1/gemini-assessment-agent \
  -H "Authorization: Bearer YOUR_SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"caseId": "test"}'

# Test start-analysis
curl -X POST https://swssdcnuugxdosmnqwvj.supabase.co/functions/v1/start-analysis \
  -H "Authorization: Bearer YOUR_SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -d '{"caseId": "test"}'
```

## Prerequisites for Deployment

1. **Supabase CLI**: Already installed (v2.39.2)
2. **Docker**: Required for local development
3. **Proper Account Permissions**: Required for deploying to the existing project

## Function Details

### gemini-assessment-agent

- Implements the new centralized Gemini-powered agent approach
- Uses Google's GenAI SDK for multimodal processing
- Follows a 5-phase sequential workflow

### start-analysis

- Legacy implementation with multi-agent approach
- Fallback function if gemini-assessment-agent is not available
- Maintained for backward compatibility

## Testing After Deployment

After deploying the functions, use the FunctionTest component in the application to verify they're working correctly:

1. Click "Test Gemini Function" to test the gemini-assessment-agent
2. Click "Test Start Analysis Function" to test the start-analysis function
3. Check the results for any errors

## Troubleshooting

### CORS Errors

If CORS errors persist after deployment:

1. Verify the CORS headers in both functions
2. Check that the `Access-Control-Allow-Origin` is set to `*` or the correct domain
3. Ensure the `Access-Control-Allow-Headers` includes all necessary headers

### Network Errors

If network errors persist:

1. Verify the functions are properly deployed
2. Check the Supabase project settings
3. Ensure the Supabase URL and keys are correct in the client configuration

### Authentication Issues

If authentication fails:

1. Verify the Supabase anon key in [supabaseClient.ts](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/services/supabaseClient.ts)
2. Check that the user is properly authenticated before invoking functions
3. Ensure RLS policies allow function invocation

## Next Steps

1. Obtain proper account permissions for the Supabase project
2. Install Docker for local development capabilities
3. Deploy the functions using the Supabase CLI
4. Test the functions using the FunctionTest component
