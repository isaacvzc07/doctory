import { useState, useEffect } from 'react';
import Icon from '../ui/Icon';
import { toast } from '../../lib/toast';
import { supabase } from '../../lib/supabase';

export default function ClinicalCopilot({ consult }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (consult) {
      analyzeConsultation();
    } else {
      setAnalysis(null);
    }
  }, [consult?.id, consult?.notes?.messages?.length]); // Re-analyze when messages change

  const analyzeConsultation = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) return;

      const response = await fetch('/api/copilot/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          messages: consult.notes?.messages || [],
          patientInfo: consult.users
        })
      });

      if (!response.ok) throw new Error('Failed to analyze');

      const data = await response.json();
      setAnalysis(data);
    } catch (error) {
      console.error('Copilot error:', error);
      // Silent fail for copilot to not annoy user
    } finally {
      setLoading(false);
    }
  };

  if (!consult) {
    return (
      <div className="bg-gray-50 rounded-xl border border-dashed border-gray-300 h-full flex items-center justify-center text-center p-6">
        <div className="opacity-50">
          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
            <Icon name="sparkles" size="md" className="text-gray-500" />
          </div>
          <p className="text-sm text-gray-500 font-medium">IA Copilot en espera</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-purple-50 flex items-center gap-2">
        <Icon name="sparkles" size="sm" className="text-indigo-600" />
        <h2 className="font-semibold text-gray-900">Clinical Copilot</h2>
        <span className="ml-auto text-[10px] font-bold bg-white text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100 shadow-sm">BETA</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-24 bg-gray-100 rounded-lg"></div>
            <div className="h-16 bg-gray-100 rounded-lg"></div>
            <div className="h-32 bg-gray-100 rounded-lg"></div>
          </div>
        ) : analysis ? (
          <>
            {/* Suggested Diagnosis */}
            {analysis.diagnosis && analysis.diagnosis.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Icon name="clipboard-document-list" size="xs" />
                  Posibles Diagnósticos
                </h3>
                <div className="space-y-2">
                  {analysis.diagnosis.map((diag, i) => (
                    <div key={i} className={`rounded-lg p-3 border ${i === 0 ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-gray-100 opacity-75'}`}>
                      <div className="flex justify-between items-start">
                        <span className={`font-medium text-sm ${i === 0 ? 'text-indigo-900' : 'text-gray-900'}`}>
                          {diag.name}
                        </span>
                        <span className={`text-xs bg-white px-1.5 py-0.5 rounded border ${i === 0 ? 'text-indigo-600 border-indigo-100' : 'text-gray-600 border-gray-200'}`}>
                          {Math.round(diag.probability * 100)}%
                        </span>
                      </div>
                      <p className={`text-xs mt-1 ${i === 0 ? 'text-indigo-700' : 'text-gray-600'}`}>
                        {diag.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SOAP Draft */}
            {analysis.soap && (
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Icon name="document-text" size="xs" />
                  Borrador SOAP
                </h3>
                <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                  {Object.entries(analysis.soap).map(([key, value]) => (
                    value && (
                      <div key={key} className="p-3 border-b border-gray-200 last:border-0">
                        <div className="text-xs font-bold text-gray-400 uppercase mb-1">{key}</div>
                        <p className="text-xs text-gray-700">{value}</p>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Smart Suggestions (Suggestions) */}
            {analysis.suggestions && analysis.suggestions.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Icon name="bolt" size="xs" />
                  Sugerencias
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {analysis.suggestions.map((suggestion, i) => (
                    <button 
                      key={i}
                      className="text-xs bg-white border border-gray-200 hover:border-blue-300 hover:text-blue-600 p-2 rounded-lg text-gray-600 transition-colors text-left"
                      onClick={() => {
                        navigator.clipboard.writeText(suggestion);
                        toast.success('Copiado al portapapeles');
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8 text-gray-500 text-sm">
            Esperando más información para analizar...
          </div>
        )}
      </div>
    </div>
  );
}
