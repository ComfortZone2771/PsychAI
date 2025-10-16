# How to Get Your Supabase Anon Key

## Steps to Get Your Anon Key

1. **Go to the Supabase Dashboard**:

   - Visit https://supabase.com/dashboard
   - Sign in to your account

2. **Select Your Project**:

   - Find and click on the "PsychAI_db" project (ynvxmnlnswkpankwgetw)

3. **Navigate to Project Settings**:

   - In the left sidebar, scroll down to the bottom
   - Click on "Project Settings" (gear icon)

4. **Find API Settings**:

   - In the Project Settings menu, click on "API"

5. **Copy the Anon Key**:

   - Under the "Project API keys" section, you'll see two keys:
     - `anon` public key (this is what we need)
     - `service_role` secret key (keep this private)
   - Copy the `anon` public key

6. **Update the Configuration**:
   - Open [/Users/comfort.skosanagmail.com/Downloads/psychai\_-medico-legal-report-writer/services/supabaseClient.ts](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/services/supabaseClient.ts)
   - Replace `YOUR_ANON_KEY_HERE` with the copied anon key

## Alternative Method Using Supabase CLI

If you prefer to use the CLI, you can try:

```bash
# This might work if you have the proper permissions
supabase link --project-ref ynvxmnlnswkpankwgetw
supabase secrets list --project-ref ynvxmnlnswkpankwgetw
```

## Setting Environment Variables (Recommended)

For better security, you can set the anon key as an environment variable:

1. Create a `.env` file in the project root:

   ```bash
   echo "VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here" > .env
   ```

2. Update [supabaseClient.ts](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/services/supabaseClient.ts) to use the environment variable:

   ```typescript
   import { createClient } from "@supabase/supabase-js";

   const supabaseUrl = "https://ynvxmnlnswkpankwgetw.supabase.co";
   const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

   export const supabase = createClient(supabaseUrl, supabaseAnonKey);
   ```

## After Updating the Key

1. Save the changes to [supabaseClient.ts](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/services/supabaseClient.ts)
2. Restart the development server:
   ```bash
   npm run dev
   ```
3. Test the functions using the FunctionTest component (click "Show Function Test" in the top-right corner)

## Troubleshooting

If you still encounter issues:

1. **Verify Functions Deployment**:

   - Check that both functions were deployed successfully
   - Visit https://supabase.com/dashboard/project/ynvxmnlnswkpankwgetw/functions to see your deployed functions

2. **Check CORS Settings**:

   - Ensure your localhost URL (http://localhost:3001) is allowed in the CORS settings

3. **Verify Database Schema**:
   - Make sure the database tables exist and have the correct structure

## Next Steps

Once you've updated the anon key:

1. Test both functions using the FunctionTest component
2. Create a new assessment case
3. Verify that the AI processing pipeline works correctly
