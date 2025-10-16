import React from 'react';

// FIX: The Medico-Legal feature is out of scope for the current project.
// This component's implementation has been removed to resolve compilation errors
// related to missing types (e.g., MedicoLegalReport), constants, and services,
// aligning with the project's focus on Assessment Cases only.
const ReportWriter: React.FC = () => {
    return (
        <div className="p-8 text-center text-theme-secondary border-2 border-dashed border-theme-border rounded-lg">
            <h3 className="font-semibold text-lg">Medico-Legal Report Writer</h3>
            <p className="text-sm">This feature is not implemented in the current project scope.</p>
        </div>
    );
};

export default ReportWriter;
