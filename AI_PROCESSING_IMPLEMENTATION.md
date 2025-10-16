# AI Processing Implementation Details

## Overview

This document details the implementation of actual AI processing capabilities in the PsychAI Medico-Legal Report Writer application, specifically focusing on the enhancement of the [processEvidenceFiles](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/_utils/gemini.ts#L24-L180) function to use real Gemini API calls instead of mock data.

## Key Changes Made

### 1. Enhanced [processEvidenceFiles](file:///Users/comfort.skosanagmail.com/Downloads/psychai_-medico-legal-report-writer/supabase/functions/_utils/gemini.ts#L24-L180) Function

#### Media File Processing (Audio/Video)

- **File Retrieval**: Downloads media files from Supabase storage using the storage API
- **File Conversion**: Converts Blob data to ArrayBuffer and then to Uint8Array for processing
- **Gemini File API Integration**:
  - Uploads files to Gemini's File API using `ai.files.upload()`
  - Implements polling mechanism to wait for file processing completion
  - Handles file processing states (PROCESSING, FAILED, COMPLETE)
- **Transcription**: Uses `ai.models.generateContent()` with fileData references to transcribe audio/video content
- **Database Updates**: Saves transcripts to the transcripts table and updates media file status
- **Cleanup**: Deletes uploaded files from Gemini's File API after processing

#### Document Processing (PDFs, etc.)

- **Size-Based Processing**:
  - For files < 20MB: Uses inline data processing with base64 encoding
  - For files >= 20MB: Uses Gemini's File API similar to media files
- **Text Extraction**: Uses `ai.models.generateContent()` to extract text content from documents
- **Structure Preservation**: Prompts designed to preserve document structure and headings
- **Database Updates**: Saves extracted text to documents table and updates document status

### 2. Error Handling and Robustness

- **Comprehensive Error Handling**: Try-catch blocks for each file processing operation
- **Graceful Degradation**: Continues processing other files even if one fails
- **Status Updates**: Updates file status to 'Error' in database when processing fails
- **Logging**: Detailed console logging for debugging and monitoring

### 3. Performance Considerations

- **Concurrent Processing**: Processes files sequentially to avoid overwhelming the API
- **File Cleanup**: Automatically deletes files from Gemini's File API after processing
- **Polling Mechanism**: Implements 5-second polling for file processing status checks

## Technical Implementation Details

### File Processing Workflow

```typescript
// For each media file:
1. Download from Supabase storage
2. Convert to Blob
3. Upload to Gemini File API
4. Poll for processing completion
5. Generate transcription using ai.models.generateContent()
6. Save results to database
7. Delete file from Gemini File API
```

### API Usage Examples

#### Media File Transcription

```typescript
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: [
    "Please provide a detailed transcript of all spoken content...",
    {
      fileData: {
        mimeType: uploadedFile.mimeType,
        fileUri: uploadedFile.uri,
      },
    },
  ],
});
```

#### Document Text Extraction

```typescript
// For smaller files:
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: [
    "Please extract all text content from this document...",
    {
      inlineData: {
        mimeType: docData.type,
        data: base64Data,
      },
    },
  ],
});

// For larger files:
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: [
    "Please extract all text content from this document...",
    {
      fileData: {
        mimeType: uploadedFile.mimeType,
        fileUri: uploadedFile.uri,
      },
    },
  ],
});
```

## Dependencies and Requirements

### Required Environment Variables

- `GEMINI_API_KEY`: API key for accessing Gemini models

### Supported File Types

- **Audio/Video**: All formats supported by Gemini's File API
- **Documents**: PDF, DOC, DOCX, and other text-based formats

### Size Limitations

- **Inline Processing**: Files under 20MB
- **File API Processing**: Files up to 2GB (Gemini's limit)

## Testing Considerations

### Unit Testing

- Mock Supabase storage downloads
- Mock Gemini API responses
- Test error handling paths
- Validate database update operations

### Integration Testing

- Test with actual audio/video files
- Test with various document formats
- Validate transcript and text extraction quality
- Verify database state after processing

## Future Enhancements

### 1. Parallel Processing

- Implement concurrent file processing for better performance
- Add queue management for large batches

### 2. Advanced Features

- Speaker diarization for multi-speaker audio
- Structured data extraction from documents
- Image content analysis in documents

### 3. Monitoring and Analytics

- Processing time metrics
- Quality scoring for transcriptions
- Error rate tracking

## Security Considerations

### Data Privacy

- Files are automatically deleted from Gemini's File API after processing
- No persistent storage of user data on Gemini's servers
- All processing happens securely through API calls

### Access Control

- File processing is scoped to authenticated users only
- Database operations are protected by RLS policies
- API keys are securely managed through environment variables

This implementation provides a robust foundation for multimodal AI processing while maintaining security, performance, and reliability.
