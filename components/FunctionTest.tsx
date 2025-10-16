// components/FunctionTest.tsx
import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

const FunctionTest: React.FC = () => {
  const [testResult, setTestResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testGeminiFunction = async () => {
    setLoading(true);
    try {
      console.log('Testing gemini-assessment-agent function...');
      const { data, error } = await supabase.functions.invoke('gemini-assessment-agent', {
        body: { caseId: 'test' }
      });
      
      console.log('Response data:', data);
      console.log('Response error:', error);
      
      setTestResult({
        function: 'gemini-assessment-agent',
        data,
        error: error ? String(error) : null,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Caught error:', error);
      setTestResult({
        function: 'gemini-assessment-agent',
        data: null,
        error: error.message || String(error),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const testStartAnalysisFunction = async () => {
    setLoading(true);
    try {
      console.log('Testing start-analysis function...');
      const { data, error } = await supabase.functions.invoke('start-analysis', {
        body: { caseId: 'test' }
      });
      
      console.log('Response data:', data);
      console.log('Response error:', error);
      
      setTestResult({
        function: 'start-analysis',
        data,
        error: error ? String(error) : null,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Caught error:', error);
      setTestResult({
        function: 'start-analysis',
        data: null,
        error: error.message || String(error),
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setTestResult(null);
  };

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 shadow-lg w-96">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-red-800">Function Test</h3>
        {testResult && (
          <button 
            onClick={clearResults}
            className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Clear
          </button>
        )}
      </div>
      <p className="text-sm text-red-700 mb-3">Test Edge Functions connectivity</p>
      
      <div className="flex flex-wrap gap-2 mb-3">
        <button 
          onClick={testGeminiFunction}
          disabled={loading}
          className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? 'Testing...' : 'Test Gemini Function'}
        </button>
        
        <button 
          onClick={testStartAnalysisFunction}
          disabled={loading}
          className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? 'Testing...' : 'Test Start Analysis Function'}
        </button>
      </div>

      {testResult && (
        <div className="mt-3 text-sm">
          <div className="grid grid-cols-1 gap-2">
            <div><strong>Function:</strong> {testResult.function}</div>
            <div><strong>Timestamp:</strong> {testResult.timestamp}</div>
            <div><strong>Error:</strong> {testResult.error ? <span className="text-red-600">{testResult.error}</span> : <span className="text-green-600">None</span>}</div>
            <div><strong>Data:</strong> {testResult.data ? <pre className="bg-gray-100 p-2 mt-1 rounded text-xs overflow-auto max-h-32">{JSON.stringify(testResult.data, null, 2)}</pre> : 'None'}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FunctionTest;