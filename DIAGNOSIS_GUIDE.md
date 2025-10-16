# Diagnosis Guide for Stuck Case Processing

## Issue Description

The application is continuously polling for updates on case `871895a3-98da-4c21-9fc9-cd2e007b335e`, which suggests that the case is stuck in the processing pipeline. This is indicated by the repeated log messages:

```
App.tsx:89 Polling for updates on case 871895a3-98da-4c21-9fc9-cd2e007b335e...
```

## Possible Causes

1. **Backend Function Error**: The gemini-assessment-agent or start-analysis function may be encountering an error
2. **Case Status Not Updating**: The case status is not being properly updated through the processing pipeline
3. **Database Constraint Issues**: There may be database constraints preventing proper status updates
4. **Network/Authentication Issues**: Problems with Supabase function invocation

## Diagnostic Steps

### 1. Check Case Status in Database

Query the database to determine the current status of the case:

```sql
SELECT id, status, last_updated_at FROM cases WHERE id = '871895a3-98da-4c21-9fc9-cd2e007b335e';
```

### 2. Check Related Records

Check if related records were created properly:

```sql
-- Check if media records exist
SELECT * FROM case_media WHERE case_id = '871895a3-98da-4c21-9fc9-cd2e007b335e';

-- Check if document records exist
SELECT * FROM documents WHERE case_id = '871895a3-98da-4c21-9fc9-cd2e007b335e';

-- Check if transcripts were created
SELECT * FROM transcripts WHERE case_id = '871895a3-98da-4c21-9fc9-cd2e007b335e';

-- Check if competency analysis results exist
SELECT * FROM competency_analysis_results WHERE case_id = '871895a3-98da-4c21-9fc9-cd2e007b335e';

-- Check if assessment report was created
SELECT * FROM assessment_reports WHERE case_id = '871895a3-98da-4c21-9fc9-cd2e007b335e';
```

### 3. Check Function Logs

If possible, check the logs for the gemini-assessment-agent and start-analysis functions in the Supabase dashboard.

### 4. Test Function Invocation

Try invoking the functions manually to see if they return any errors:

```javascript
// Test gemini-assessment-agent
const { data, error } = await supabase.functions.invoke(
  "gemini-assessment-agent",
  {
    body: { caseId: "871895a3-98da-4c21-9fc9-cd2e007b335e" },
  }
);

// Test start-analysis (fallback)
const { data, error } = await supabase.functions.invoke("start-analysis", {
  body: { caseId: "871895a3-98da-4c21-9fc9-cd2e007b335e" },
});
```

## Potential Solutions

### 1. Reset Case Status

If the case is stuck in a processing state, you might need to reset its status:

```sql
UPDATE cases
SET status = 'Intake',
    last_updated_at = NOW()
WHERE id = '871895a3-98da-4c21-9fc9-cd2e007b335e';
```

### 2. Manually Trigger Analysis

After resetting the status, try manually triggering the analysis again from the UI.

### 3. Check for Missing Required Fields

Ensure all required fields for the case are properly populated, especially after our recent fix to include [user_id](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/types.ts#L96-L96).

## Prevention for Future Cases

1. **Add Timeout Mechanism**: Implement a timeout in the polling mechanism to stop polling after a certain period
2. **Add Error Status Handling**: Ensure cases are moved to an "Error" status if processing fails
3. **Improve Logging**: Add more detailed logging in the backend functions to help diagnose issues
4. **Add User Feedback**: Provide better feedback to users when processing is taking longer than expected

## Next Steps

1. Check the current status of the case in the database
2. If it's stuck in a processing state, reset the status to 'Intake'
3. Try creating a new case to verify the fix for the [user_id](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/types.ts#L96-L96) issue is working
4. Monitor the new case to ensure it progresses through the pipeline correctly
