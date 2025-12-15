import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from './ui/Icon';
import { chatTurn } from '../lib/api';

/**
 * Global Voice AI Assistant - Floating mic button that enables voice conversations
 * Uses Deepgram for speech-to-text and ElevenLabs for text-to-speech
 */
export default function VoiceAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const audioChunksRef = useRef([]);
  const socketRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const messagesEndRef = useRef(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  const startListening = useCallback(async () => {
    try {
      setError(null);
      setTranscript('');
      
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        }
      });

      // Set up audio context for visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;

      // Start audio level monitoring
      const updateAudioLevel = () => {
        if (!analyserRef.current || !isListening) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setAudioLevel(avg / 255);
        requestAnimationFrame(updateAudioLevel);
      };

      // Connect to Deepgram WebSocket
      const deepgramApiKey = import.meta.env.VITE_DEEPGRAM_API_KEY;
      
      if (!deepgramApiKey) {
        // Fallback to browser speech recognition
        startBrowserSpeechRecognition();
        return;
      }

      socketRef.current = new WebSocket(
        `wss://api.deepgram.com/v1/listen?model=nova-2&language=es&punctuate=true&smart_format=true`,
        ['token', deepgramApiKey]
      );

      socketRef.current.onopen = () => {
        console.log('Deepgram connected');
        setIsListening(true);
        updateAudioLevel();

        // Set up media recorder to send audio chunks
        mediaRecorderRef.current = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus'
        });

        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0 && socketRef.current?.readyState === WebSocket.OPEN) {
            socketRef.current.send(event.data);
          }
        };

        mediaRecorderRef.current.start(250); // Send chunks every 250ms
      };

      socketRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.channel?.alternatives?.[0]?.transcript) {
          const newTranscript = data.channel.alternatives[0].transcript;
          if (data.is_final) {
            setTranscript(prev => prev + ' ' + newTranscript);
          }
        }
      };

      socketRef.current.onerror = (error) => {
        console.error('Deepgram error:', error);
        // Fallback to browser speech recognition
        startBrowserSpeechRecognition();
      };

      socketRef.current.onclose = () => {
        console.log('Deepgram disconnected');
      };

    } catch (err) {
      console.error('Error starting voice:', err);
      setError('No se pudo acceder al micrófono');
      startBrowserSpeechRecognition();
    }
  }, []);

  // Fallback: Browser Web Speech API
  const startBrowserSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Tu navegador no soporta reconocimiento de voz');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-MX';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setTranscript(prev => prev + ' ' + finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError('Error en reconocimiento de voz');
    };

    recognition.start();
    mediaRecorderRef.current = recognition;
    setIsListening(true);
  };

  const stopListening = useCallback(() => {
    setIsListening(false);
    setAudioLevel(0);

    if (mediaRecorderRef.current) {
      if (mediaRecorderRef.current instanceof MediaRecorder) {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream?.getTracks().forEach(track => track.stop());
      } else {
        // Browser speech recognition
        mediaRecorderRef.current.stop();
      }
      mediaRecorderRef.current = null;
    }

    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  const handleSend = useCallback(async () => {
    const userMessage = transcript.trim();
    if (!userMessage) return;

    stopListening();
    setTranscript('');
    setIsProcessing(true);

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    try {
      // Call AI chat API
      const response = await chatTurn(userMessage, messages);
      
      if (response.reply) {
        // Add AI response
        setMessages(prev => [...prev, { role: 'assistant', content: response.reply }]);
        
        // Speak the response with ElevenLabs
        await speakWithElevenLabs(response.reply);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setError('Error al procesar tu mensaje');
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Lo siento, hubo un error. ¿Podrías repetir tu pregunta?' 
      }]);
    } finally {
      setIsProcessing(false);
    }
  }, [transcript, messages, stopListening]);

  const speakWithElevenLabs = async (text) => {
    setIsSpeaking(true);
    
    try {
      // Call our backend to get ElevenLabs audio
      const response = await fetch('/api/voice/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        // Fallback to browser speech synthesis
        speakWithBrowser(text);
        return;
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setIsSpeaking(false);
        speakWithBrowser(text);
      };

      await audio.play();
    } catch (err) {
      console.error('ElevenLabs error:', err);
      speakWithBrowser(text);
    }
  };

  // Fallback: Browser speech synthesis
  const speakWithBrowser = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-MX';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    speechSynthesis.speak(utterance);
  };

  const handleMicClick = () => {
    if (isListening) {
      handleSend();
    } else {
      startListening();
    }
  };

  const handleClose = () => {
    stopListening();
    setIsOpen(false);
    setMessages([]);
    setTranscript('');
    setError(null);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className={`
          fixed bottom-6 right-6 z-50
          w-14 h-14 rounded-full
          bg-gradient-to-br from-primary-500 to-primary-600
          text-white shadow-lg shadow-primary-500/30
          flex items-center justify-center
          hover:shadow-xl hover:shadow-primary-500/40 hover:scale-105
          transition-all duration-300
          ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}
        `}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Hablar con DoctorIA"
      >
        <Icon name="microphone" size="md" />
      </motion.button>

      {/* Voice Chat Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl overflow-hidden border border-neutral-200"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Icon name="heart" size="sm" color="white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">DoctorIA</h3>
                  <p className="text-xs text-white/80">
                    {isSpeaking ? 'Hablando...' : isListening ? 'Escuchando...' : isProcessing ? 'Pensando...' : 'Listo para ayudarte'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <Icon name="x-mark" size="sm" color="white" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-64 overflow-y-auto p-4 space-y-3 bg-neutral-50">
              {messages.length === 0 && !transcript && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                    <Icon name="microphone" size="md" className="text-primary-600" />
                  </div>
                  <p className="text-sm text-neutral-600">
                    Presiona el micrófono y cuéntame tus síntomas
                  </p>
                </div>
              )}
              
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`
                    max-w-[85%] px-4 py-2.5 rounded-2xl text-sm
                    ${msg.role === 'user' 
                      ? 'bg-primary-500 text-white rounded-br-sm' 
                      : 'bg-white text-neutral-800 shadow-sm border border-neutral-100 rounded-bl-sm'
                    }
                  `}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {/* Live transcript */}
              {transcript && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-end"
                >
                  <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-primary-100 text-primary-800 text-sm">
                    {transcript}
                    <span className="inline-block w-1.5 h-4 ml-1 bg-primary-500 animate-pulse" />
                  </div>
                </motion.div>
              )}

              {/* Processing indicator */}
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm border border-neutral-100">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <div className="text-center py-2">
                  <p className="text-xs text-red-500">{error}</p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Controls */}
            <div className="p-4 bg-white border-t border-neutral-100">
              <div className="flex items-center justify-center gap-4">
                {/* Audio level indicator */}
                {isListening && (
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-primary-500 rounded-full"
                        animate={{
                          height: Math.max(8, audioLevel * 40 * (1 + Math.random() * 0.5))
                        }}
                        transition={{ duration: 0.1 }}
                      />
                    ))}
                  </div>
                )}

                {/* Main mic button */}
                <motion.button
                  onClick={handleMicClick}
                  disabled={isProcessing || isSpeaking}
                  className={`
                    w-16 h-16 rounded-full flex items-center justify-center
                    transition-all duration-300 relative
                    ${isListening 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-primary-500 hover:bg-primary-600 text-white'
                    }
                    ${(isProcessing || isSpeaking) ? 'opacity-50 cursor-not-allowed' : ''}
                    shadow-lg
                  `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isListening && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-red-500"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      style={{ opacity: 0.3 }}
                    />
                  )}
                  <Icon 
                    name={isListening ? 'stop' : 'microphone'} 
                    size="md" 
                  />
                </motion.button>

                {/* Audio level indicator (right) */}
                {isListening && (
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-primary-500 rounded-full"
                        animate={{
                          height: Math.max(8, audioLevel * 40 * (1 + Math.random() * 0.5))
                        }}
                        transition={{ duration: 0.1 }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <p className="text-center text-xs text-neutral-500 mt-3">
                {isListening 
                  ? 'Escuchando... Presiona para enviar' 
                  : isSpeaking 
                    ? 'DoctorIA está hablando...'
                    : 'Presiona para hablar'
                }
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
