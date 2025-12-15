import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { logger } from '../lib/logger';
import Icon from './ui/Icon';
import Button from './ui/Button';
import Card from './ui/Card';

export default function ClinicalCopilot({ activeConsult, onSmartReply }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [soapNotes, setSoapNotes] = useState({
    subjective: '',
    objective: '',
    assessment: '',
    plan: ''
  });
  const [smartReplies, setSmartReplies] = useState([]);
  const [isImageRevealed, setIsImageRevealed] = useState(false);

  // Fetch messages for the consult
  const { data: messages = [] } = useQuery({
    queryKey: ['copilot-messages', activeConsult?.id],
    queryFn: async () => {
      if (!activeConsult?.id) return [];
      
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('consult_id', activeConsult.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!activeConsult?.id,
  });

  // Analyze consultation with AI
  useEffect(() => {
    if (activeConsult && messages.length > 0) {
      setIsAnalyzing(true);
      
      const analyzeConsultation = async () => {
        try {
          const isLocal = window.location.hostname === 'localhost';
          const endpoint = isLocal 
            ? 'http://localhost:3001/api/copilot/analyze'
            : '/api/copilot/analyze';
          
          // Get auth token
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) return;

          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify({
              messages: messages.map(msg => ({
                role: msg.sender_role === 'doctor' ? 'assistant' : 'user',
                content: msg.content
              })),
              patientInfo: {
                name: activeConsult.patient?.name || 'Paciente',
                age: activeConsult.triage?.age || null,
                gender: activeConsult.triage?.sex || null
              }
            })
          });

          if (!response.ok) {
            throw new Error(`Analysis failed: ${response.status} ${response.statusText}`);
          }
          
          const analysis = await response.json();
          
          if (!analysis || typeof analysis !== 'object') {
            throw new Error('Invalid analysis response');
          }
          
          setSoapNotes(analysis.soap || {
            subjective: '',
            objective: '',
            assessment: '',
            plan: ''
          });
          setSmartReplies(analysis.suggestions || []);
        } catch (error) {
          logger.error('Error analyzing consultation:', error);
          // Fallback to empty state
          setSoapNotes({
            subjective: '',
            objective: '',
            assessment: '',
            plan: ''
          });
          setSmartReplies([]);
        } finally {
          setIsAnalyzing(false);
        }
      };

      // Debounce analysis to avoid excessive API calls
      const timer = setTimeout(analyzeConsultation, 1000);
      return () => clearTimeout(timer);
    } else {
      setSoapNotes({
        subjective: '',
        objective: '',
        assessment: '',
        plan: ''
      });
      setSmartReplies([]);
      setIsAnalyzing(false);
    }
  }, [activeConsult?.id, messages.length]);

  return (
    <div className="h-full flex flex-col bg-white border-l border-gray-200 w-80 lg:w-96">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}></div>
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Icon name="sparkles" size="sm" className="text-blue-600" />
            Clinical Copilot
          </h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Vision API Analysis */}
        {activeConsult?.has_images && messages.some(m => m.image_url) && (
          <Card className="bg-purple-50 border-purple-100">
            <div className="p-3">
              <h4 className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Icon name="eye" size="xs" /> Análisis Visual
              </h4>
              
              {messages.filter(m => m.image_url).slice(0, 1).map((msg) => (
                <div key={msg.id}>
                  <div 
                    className="relative cursor-pointer group overflow-hidden rounded-lg mb-2"
                    onClick={() => setIsImageRevealed(!isImageRevealed)}
                  >
                    <img 
                      src={msg.image_url} 
                      alt="Analysis" 
                      className={`w-full h-32 object-cover rounded-lg transition-all duration-300 ${
                        isImageRevealed ? 'filter-none' : 'blur-md'
                      }`} 
                    />
                    {!isImageRevealed && (
                       <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
                         <Icon name="eye-slash" size="sm" className="text-white drop-shadow-lg" />
                       </div>
                    )}
                  </div>

                  {msg.vision_analysis && (
                    <div className="space-y-1">
                      {msg.vision_analysis.findings?.slice(0, 1).map((finding, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">{finding}</span>
                            <span className="font-bold text-purple-700">
                              {msg.vision_analysis.confidence}%
                            </span>
                          </div>
                          <div className="w-full bg-purple-200 h-1.5 rounded-full">
                            <div 
                              className="bg-purple-600 h-1.5 rounded-full" 
                              style={{ width: `${msg.vision_analysis.confidence}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* SOAP Notes */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
            Notas SOAP (Auto-Draft)
            <Button variant="ghost" size="xs" icon="pencil">Editar</Button>
          </h4>
          
          <div className="space-y-3">
            <div className="group relative">
              <label className="text-xs font-semibold text-blue-600 mb-1 block">Subjetivo</label>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded border border-transparent hover:border-blue-200 transition-colors">
                {isAnalyzing ? <span className="animate-pulse bg-gray-200 h-4 w-3/4 block rounded"></span> : soapNotes.subjective}
              </p>
            </div>
            
            <div className="group relative">
              <label className="text-xs font-semibold text-blue-600 mb-1 block">Objetivo</label>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded border border-transparent hover:border-blue-200 transition-colors">
                {isAnalyzing ? <span className="animate-pulse bg-gray-200 h-4 w-1/2 block rounded"></span> : soapNotes.objective}
              </p>
            </div>

            <div className="group relative">
              <label className="text-xs font-semibold text-blue-600 mb-1 block">Análisis</label>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded border border-transparent hover:border-blue-200 transition-colors">
                {isAnalyzing ? <span className="animate-pulse bg-gray-200 h-4 w-2/3 block rounded"></span> : soapNotes.assessment}
              </p>
            </div>

            <div className="group relative">
              <label className="text-xs font-semibold text-blue-600 mb-1 block">Plan</label>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded border border-transparent hover:border-blue-200 transition-colors whitespace-pre-line">
                {isAnalyzing ? <span className="animate-pulse bg-gray-200 h-12 w-full block rounded"></span> : soapNotes.plan}
              </p>
            </div>
          </div>
        </div>

        {/* Smart Replies */}
        {smartReplies.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Sugerencias Rápidas</h4>
            <div className="flex flex-wrap gap-2">
              {smartReplies.map((reply, index) => (
                <button
                  key={index}
                  onClick={() => onSmartReply(reply)}
                  className="text-xs bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-50 transition-colors shadow-sm"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
