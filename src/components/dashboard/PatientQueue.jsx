import Icon from '../ui/Icon';

export default function PatientQueue({ consults, selectedId, onSelect }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Icon name="users" size="sm" className="text-gray-500" />
          Pacientes
        </h2>
        <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
          {consults.length}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {consults.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No hay pacientes en espera
          </div>
        ) : (
          consults.map((consult) => (
            <div
              key={consult.id}
              onClick={() => onSelect(consult)}
              className={`p-3 rounded-lg cursor-pointer transition-all border ${
                selectedId === consult.id
                  ? 'bg-blue-50 border-blue-300 shadow-sm'
                  : 'bg-white border-gray-100 hover:border-blue-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-semibold text-gray-900 truncate pr-2">
                  {consult.users?.name || 'Paciente'}
                </span>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {new Date(consult.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <div className="text-xs text-gray-600 mb-2 line-clamp-2">
                {consult.triage?.symptoms || 'Sin síntomas descritos'}
              </div>

              <div className="flex items-center gap-2">
                {consult.red_flags?.length > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700 border border-red-200">
                    <Icon name="exclamation-circle" size="xs" />
                    Urgente
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                    Estable
                  </span>
                )}
                
                {consult.status === 'active' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">
                    Activo
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

