import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Icon from '../ui/Icon';

const data = [
  { name: 'Lun', ingresos: 400 },
  { name: 'Mar', ingresos: 300 },
  { name: 'Mie', ingresos: 600 },
  { name: 'Jue', ingresos: 800 },
  { name: 'Vie', ingresos: 500 },
  { name: 'Sab', ingresos: 900 },
  { name: 'Dom', ingresos: 700 },
];

export default function FinancialAnalytics() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        {/* Card 1: Total Earnings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-500 font-medium">Ingresos Totales</p>
              <h3 className="text-3xl font-bold text-gray-900">$4,200</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg text-green-600">
              <Icon name="currency-dollar" size="md" />
            </div>
          </div>
          <div className="flex items-center text-sm">
            <span className="text-green-600 font-medium flex items-center">
              <Icon name="arrow-trending-up" size="xs" className="mr-1" />
              +12%
            </span>
            <span className="text-gray-400 ml-2">vs semana anterior</span>
          </div>
        </div>

        {/* Card 2: Pending Payout */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-500 font-medium">Próximo Pago</p>
              <h3 className="text-3xl font-bold text-gray-900">$3,850</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Icon name="calendar" size="md" />
            </div>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
          </div>
          <p className="text-xs text-gray-500">Se deposita en 2 días</p>
        </div>

        {/* Card 3: Super Doctor Status */}
        <div className="bg-gradient-to-br from-purple-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-purple-100 font-medium">Nivel Doctor</p>
              <h3 className="text-2xl font-bold">Platino</h3>
            </div>
            <div className="p-2 bg-white/20 rounded-lg text-white">
              <Icon name="star" size="md" />
            </div>
          </div>
          <div className="flex justify-between text-xs text-purple-100 mb-1">
            <span>Progreso a Diamante</span>
            <span>85%</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-2">
            <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Rendimiento Semanal</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12 }} 
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="ingresos" 
                  stroke="#4F46E5" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorIngresos)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Historial de Pagos</h3>
          <div className="space-y-4">
            {[
              { date: '15 Oct', amount: 3200, status: 'Pagado' },
              { date: '08 Oct', amount: 2800, status: 'Pagado' },
              { date: '01 Oct', amount: 3500, status: 'Pagado' },
              { date: '24 Sep', amount: 2100, status: 'Pagado' },
            ].map((payment, i) => (
              <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Icon name="check" size="xs" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Depósito SPEI</p>
                    <p className="text-xs text-gray-500">{payment.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">${payment.amount}</p>
                  <p className="text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded-full inline-block">
                    {payment.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors">
            Ver todos los movimientos
          </button>
        </div>
      </div>
    </div>
  );
}

