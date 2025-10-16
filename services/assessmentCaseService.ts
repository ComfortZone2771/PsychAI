import { supabase, supabaseApi } from './supabaseClient';

export const startCaseAnalysis = async (caseId: string) => {
    try {
        const { data: caseData, error: caseError } = await supabaseApi
            .from('cases')
            .select(`
                id,
                status,
                candidate_name,
                company,
                media:case_media(*),
                documents(*)
            `)
            .eq('id', caseId)
            .single();

        if (caseError) throw caseError;
        if (!caseData) throw new Error('Case not found');

        const response = await fetch('/functions/v1/start-analysis', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ caseId: caseData.id }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        // Update case status to QueuedForProcessing
        const { error: updateError } = await supabaseApi
            .from('cases')
            .update({ status: 'QueuedForProcessing' })
            .eq('id', caseId);

        if (updateError) {
            console.error('Failed to update case status:', updateError);
        }

        return { success: true, data: result };
    } catch (error: any) {
        console.error('Error in startCaseAnalysis:', error);
        return { success: false, error: error.message };
    }
};

export const getCaseDiagnostics = async (caseId: string) => {
    try {
        const { data, error } = await supabaseApi.rpc('get_case_diagnostics', { case_id: caseId });
        if (error) throw error;
        return { success: true, data };
    } catch (error: any) {
        console.error('Error in getCaseDiagnostics:', error);
        return { success: false, error: error.message };
    }
};