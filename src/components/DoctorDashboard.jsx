import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip
} from 'recharts';
import { supabase } from '../lib/supabase';
import { logger } from '../lib/logger';
import Icon from './ui/Icon';
import Badge from './ui/Badge';
import Button from './ui/Button';
import ClinicalCopilot from './ClinicalCopilot';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '../lib/toast';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showCopilot, setShowCopilot] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [revealedImages, setRevealedImages] = useState({});

  // Fetch active consults
  const { data: patientsQueue = [], isLoading: consultsLoading } = useQuery({
    queryKey: ['doctor-consults', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('consults')
        .select(`
          *,
          patient:patient_id (
            id,
            name,
            phone,
            email
          )
        `)
        .eq('doctor_id', user?.id)
        .in('status', ['assigned', 'active'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
    refetchInterval: 30000,
  });

  // Fetch messages for selected consult
  const { data: chatHistory = [] } = useQuery({
    queryKey: ['consult-messages', selectedPatient?.id],
    queryFn: async () => {
      if (!selectedPatient?.id) return [];
      
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('consult_id', selectedPatient.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedPatient?.id,
  });

  // Fetch earnings data
  const { data: earningsData = [] } = useQuery({
    queryKey: ['doctor-earnings', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('consults')
        .select('created_at, price_mxn, paid')
        .eq('doctor_id', user?.id)
        .eq('paid', true)
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Group by day
      const dailyEarnings = {};
      data?.forEach(consult => {
        const day = new Date(consult.created_at).toLocaleDateString('es-MX', { weekday: 'short' });
        if (!dailyEarnings[day]) {
          dailyEarnings[day] = 0;
        }
        dailyEarnings[day] += consult.price_mxn * 0.7; // 70% to doctor
      });

      // Convert to array format for chart
      const days = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
      return days.map(day => ({
        day,
        amount: dailyEarnings[day] || 0
      }));
    },
    enabled: !!user?.id,
  });

  const totalEarnings = earningsData.reduce((sum, day) => sum + day.amount, 0);
  const projectedEarnings = earningsData.length > 0 
    ? totalEarnings * (7 / earningsData.filter(d => d.amount > 0).length || 1)
    : 0;

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ consultId, text }) => {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          consult_id: consultId,
          sender_role: 'doctor',
          content: text,
          sender_id: user?.id
        });

      if (error) throw error;

      // Log clinical action for audit compliance
      await supabase.from('audit_trail').insert({
        actor_user_id: user?.id,
        entity: 'messages',
        entity_id: data?.[0]?.id || consultId,
        action: 'send_message',
        diff: { consult_id: consultId, message_length: text.length },
        metadata: { clinical: true }
      }).catch(err => logger.error('Audit log error:', err));

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['consult-messages', selectedPatient?.id]);
      setReplyText('');
      toast.success('Mensaje enviado');
    },
    onError: (error) => {
      toast.error('Error al enviar mensaje');
      logger.error('Send message error:', error);
    }
  });

  // Resolve consult mutation
  const resolveConsultMutation = useMutation({
    mutationFn: async (consultId) => {
      const { error } = await supabase
        .from('consults')
        .update({ 
          status: 'resolved',
          ended_at: new Date().toISOString()
        })
        .eq('id', consultId);

      if (error) throw error;

      // Log clinical action for audit compliance
      await supabase.from('audit_trail').insert({
        actor_user_id: user?.id,
        entity: 'consults',
        entity_id: consultId,
        action: 'resolve_consult',
        metadata: { clinical: true }
      }).catch(err => logger.error('Audit log error:', err));
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['doctor-consults', user?.id]);
      setSelectedPatient(null);
      toast.success('Consulta resuelta');
    },
    onError: (error) => {
      toast.error('Error al resolver consulta');
      logger.error('Resolve consult error:', error);
    }
  });

  // Set up real-time subscription
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel('doctor-consults')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'consults',
          filter: `doctor_id=eq.${user.id}`
        },
        (payload) => {
          queryClient.invalidateQueries(['doctor-consults', user.id]);
          toast.info(`Nueva consulta recibida`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);

  useEffect(() => {
    if (patientsQueue.length > 0 && !selectedPatient) {
      setSelectedPatient(patientsQueue[0]);
    }
  }, [patientsQueue, selectedPatient]);

  const toggleImageReveal = (id) => {
    setRevealedImages(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSendMessage = () => {
    if (!replyText.trim() || !selectedPatient) return;
    sendMessageMutation.mutate({
      consultId: selectedPatient.id,
      text: replyText
    });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('es-MX', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (consultsLoading && !patientsQueue.length) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] bg-gray-50 flex overflow-hidden font-sans">
      
      {/* LEFT COLUMN: Queue & Earnings (20-25%) */}
      <div className="w-80 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
        {/* Financial Dopamine Header */}
        <div className="p-4 border-b border-gray-100 bg-gradient-to-b from-white to-gray-50">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ganancias Semanales</h2>
            {earningsData.length > 0 && projectedEarnings > totalEarnings && (
              <Badge variant="success" size="xs">
                +{Math.round(((projectedEarnings - totalEarnings) / totalEarnings) * 100)}% proyectado
              </Badge>
            )}
          </div>
          {earningsData.length > 0 ? (
            <>
              <div className="h-24 w-full -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={earningsData}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-between items-end mt-[-10px]">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    ${totalEarnings.toLocaleString('es-MX')}
                  </p>
                  <p className="text-xs text-gray-500">
                    Proyectado: ${Math.round(projectedEarnings).toLocaleString('es-MX')}
                  </p>
                </div>
                <div className="text-right">
                  {/* Gamification: Super Doctor Progress */}
                  <div className="text-xs font-medium text-blue-600 mb-1">Super Doctor</div>
                  <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="w-[80%] h-full bg-blue-600 rounded-full"></div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="h-24 flex items-center justify-center text-gray-400 text-sm">
              Sin datos aún
            </div>
          )}
        </div>

        {/* Patient Queue */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-2">
            <h3 className="px-2 text-xs font-semibold text-gray-400 uppercase">
              En Espera ({patientsQueue.length})
            </h3>
            {consultsLoading ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p>Cargando...</p>
              </div>
            ) : patientsQueue.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                <Icon name="inbox" size="md" className="mx-auto mb-2 opacity-20" />
                <p>No hay consultas pendientes</p>
              </div>
            ) : (
              patientsQueue.map((consult) => (
                <div 
                  key={consult.id}
                  onClick={() => setSelectedPatient(consult)}
                  className={`p-3 rounded-xl cursor-pointer transition-all border ${
                    selectedPatient?.id === consult.id 
                      ? 'bg-blue-50 border-blue-200 shadow-sm' 
                      : 'bg-white border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-gray-900 text-sm">
                      {consult.patient?.name || 'Paciente'}
                    </span>
                    <span className="text-xs font-medium text-gray-500">
                      {formatTime(consult.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={consult.channel === 'video' ? 'warning' : 'default'} size="xs">
                      <Icon 
                        name={consult.channel === 'video' ? 'video-camera' : 'chat-bubble-left'} 
                        size="xs" 
                        className="mr-1"
                      />
                      {consult.channel === 'video' ? 'Video' : 'Chat'}
                    </Badge>
                    {consult.has_images && (
                      <Icon name="photo" size="xs" className="text-purple-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {consult.triage?.symptoms || consult.specialty || 'Consulta general'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* CENTER COLUMN: Active Consult (Flex-1) */}
      <div className="flex-1 flex flex-col bg-gray-50 relative">
        {selectedPatient ? (
          <>
            {/* Consult Header */}
            <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center shadow-sm z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                  {(selectedPatient.patient?.name || 'P').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    {selectedPatient.patient?.name || 'Paciente'}
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  </h2>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    {selectedPatient.triage?.symptoms || selectedPatient.specialty || 'Consulta'} • 
                    {new Date(selectedPatient.created_at).toLocaleDateString('es-MX')}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowCopilot(!showCopilot)}>
                  <Icon name="sparkles" className={showCopilot ? "text-blue-600" : "text-gray-400"} />
                </Button>
                <Button variant="danger" size="sm">Finalizar</Button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Icon name="chat-bubble-left" size="md" className="mx-auto mb-4 opacity-20" />
                  <p>No hay mensajes aún</p>
                </div>
              ) : (
                chatHistory.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex ${msg.sender_role === 'doctor' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm ${
                      msg.sender_role === 'doctor' 
                        ? 'bg-blue-600 text-white rounded-tr-sm' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'
                    }`}>
                      <p className="text-sm leading-relaxed mb-2">{msg.content}</p>
                      
                      {msg.image_url && (
                        <div 
                          className="relative mt-2 mb-1 cursor-pointer group overflow-hidden rounded-lg"
                          onClick={() => {
                            toggleImageReveal(msg.id);
                            // Log image view for audit compliance
                            if (!revealedImages[msg.id] && user?.id) {
                              supabase.from('audit_trail').insert({
                                actor_user_id: user.id,
                                entity: 'messages',
                                entity_id: msg.id,
                                action: 'view_image',
                                metadata: { 
                                  clinical: true,
                                  consult_id: selectedPatient?.id,
                                  image_type: 'medical'
                                }
                              }).catch(err => console.error('Audit log error:', err));
                            }
                          }}
                        >
                          <img 
                            src={msg.image_url} 
                            alt="Medical" 
                            className={`w-full max-w-xs h-48 object-cover rounded-lg transition-all duration-300 ${
                              revealedImages[msg.id] ? 'filter-none' : 'blur-md scale-105'
                            }`} 
                          />
                          
                          {!revealedImages[msg.id] && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
                              <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg mb-2">
                                <Icon name="eye-slash" size="sm" className="text-gray-700" />
                              </div>
                              <span className="text-xs font-bold text-white bg-black/50 px-2 py-1 rounded-full backdrop-blur-sm">
                                Imagen Médica Oculta (Click para revelar)
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <span className={`text-[10px] block ${msg.sender_role === 'doctor' ? 'text-blue-100' : 'text-gray-400'}`}>
                        {formatTime(msg.created_at)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="relative">
                <input 
                  type="text" 
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Escribe un mensaje o usa '/' para comandos rápidos..."
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  disabled={sendMessageMutation.isPending}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!replyText.trim() || sendMessageMutation.isPending}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:bg-blue-50 p-1 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Icon name="paper-airplane" size="sm" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col text-gray-400">
            <Icon name="inbox" size="md" className="mb-4 opacity-20" />
            <p>Selecciona un paciente para comenzar</p>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Clinical Copilot (25%) */}
      <AnimatePresence>
        {showCopilot && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="flex-shrink-0 h-full overflow-hidden"
          >
            <ClinicalCopilot 
              activeConsult={selectedPatient} 
              onSmartReply={(reply) => {
                setReplyText(reply);
                if (selectedPatient) {
                  handleSendMessage();
                }
              }} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
