import { useState, useEffect, useRef } from 'react';
import Icon from '../ui/Icon';

export default function ActiveConsult({ consult, onReply, onResolve }) {
  const [replyText, setReplyText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [consult?.notes?.messages]);

  if (!consult) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex items-center justify-center text-gray-500 flex-col p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Icon name="chat-bubble-left-right" size="sm" className="text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Selecciona un paciente</h3>
        <p className="text-sm max-w-xs">
          Selecciona un paciente de la lista para ver los detalles de la consulta y comenzar el chat.
        </p>
      </div>
    );
  }

  const handleSend = () => {
    if (!replyText.trim()) return;
    onReply(consult.id, replyText);
    setReplyText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white z-10 shadow-sm">
        <div>
          <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
            {consult.users?.name}
            {consult.users?.gender && (
              <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {consult.users.age} años • {consult.users.gender}
              </span>
            )}
          </h2>
          <div className="text-sm text-blue-600 font-medium">
            {consult.specialty || 'Consulta General'}
          </div>
        </div>
        <button
          onClick={() => onResolve(consult.id)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
        >
          <Icon name="check" size="sm" />
          Finalizar Consulta
        </button>
      </div>

      {/* Triage Summary */}
      <div className="bg-yellow-50 border-b border-yellow-100 p-3 px-4 text-sm">
        <div className="flex items-start gap-2">
          <Icon name="clipboard-list" size="sm" className="text-yellow-700 mt-0.5" />
          <div>
            <span className="font-semibold text-yellow-900">Motivo: </span>
            <span className="text-yellow-800">{consult.triage?.symptoms}</span>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
        {/* Initial System Message */}
        <div className="flex justify-center">
          <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
            Consulta iniciada {new Date(consult.created_at).toLocaleString()}
          </span>
        </div>

        {consult.notes?.messages?.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.from === 'doctor' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                msg.from === 'doctor'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{msg.text}</div>
              <div
                className={`text-[10px] mt-1 text-right ${
                  msg.from === 'doctor' ? 'text-blue-100' : 'text-gray-400'
                }`}
              >
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 items-end">
          <button className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Icon name="paper-clip" size="md" />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe un mensaje, receta o indicación..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none max-h-32 min-h-[50px]"
              rows={1}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!replyText.trim()}
            className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Icon name="paper-airplane" size="md" className="transform rotate-90" />
          </button>
        </div>
      </div>
    </div>
  );
}

