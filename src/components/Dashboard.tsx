import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { TrendingUp, TrendingDown, Activity, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SimulationResult } from '../lib/supabase';
import { supabase } from '../lib/supabase';

export default function Dashboard() {
  const [history, setHistory] = useState<SimulationResult[]>([]);
  const [nodes, setNodes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch Grid Nodes
        const { data: gridData } = await supabase
          .from('grids')
          .select('*')
          .eq('id', 'default-grid')
          .single();

        if (gridData) {
          setNodes(gridData.nodes || []);
        } else {
          const savedNodes = localStorage.getItem('smart-grid-nodes');
          if (savedNodes) setNodes(JSON.parse(savedNodes));
        }

        // Fetch History
        const { data: historyData } = await supabase
          .from('simulation_results')
          .select('*')
          .order('timestamp', { ascending: false })
          .limit(20);

        if (historyData) {
          setHistory(historyData.map(item => ({
            ...item,
            totalPower: item.total_power,
            totalDemand: item.total_demand,
            isStable: item.is_stable,
            riskLevel: item.risk_level
          })));
        } else {
          const savedHistory = localStorage.getItem('simulation-history');
          if (savedHistory) setHistory(JSON.parse(savedHistory));
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const chartData = history.slice().reverse().map((res, i) => ({
    name: `Sim ${i + 1}`,
    power: res.totalPower,
    demand: res.totalDemand,
    margin: res.margin
  }));

  const nodeStats = {
    generators: nodes.filter(n => n.data.type === 'generator').length,
    cities: nodes.filter(n => n.data.type === 'city').length,
    renewables: nodes.filter(n => n.data.type === 'renewable').length,
    substations: nodes.filter(n => n.data.type === 'substation').length,
    totalPower: nodes.reduce((acc, n) => acc + (n.data.type !== 'city' ? n.data.power : 0), 0),
    totalDemand: nodes.reduce((acc, n) => acc + (n.data.type === 'city' ? n.data.power : 0), 0)
  };

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Grid Analytics Dashboard</h2>
          <p className="text-white/50">Real-time stability metrics and historical performance</p>
        </div>
        <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#00ff00]" />
          System Status: <span className="text-[#00ff00]">Active</span>
        </div>
      </header>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Generation" 
          value={`${nodeStats.totalPower} MW`} 
          icon={<Zap className="w-5 h-5 text-[#00ff00]" />} 
          trend="+12% from last hour"
          trendUp={true}
        />
        <MetricCard 
          title="Grid Demand" 
          value={`${nodeStats.totalDemand} MW`} 
          icon={<TrendingUp className="w-5 h-5 text-[#3b82f6]" />} 
          trend="+5% from last hour"
          trendUp={true}
        />
        <MetricCard 
          title="Active Nodes" 
          value={nodes.length.toString()} 
          icon={<Activity className="w-5 h-5 text-[#f59e0b]" />} 
          trend={`${nodeStats.generators} Gen | ${nodeStats.substations} Sub | ${nodeStats.cities} Cities`}
        />
        <MetricCard 
          title="Stability Rating" 
          value={history[0]?.isStable ? 'Stable' : 'Unstable'} 
          icon={history[0]?.isStable ? <CheckCircle2 className="w-5 h-5 text-[#00ff00]" /> : <AlertTriangle className="w-5 h-5 text-[#ef4444]" />} 
          trend={history[0]?.riskLevel ? `${history[0].riskLevel} Risk Level` : 'No Data'}
          trendUp={history[0]?.isStable}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#0f0f0f] border border-white/10 p-8 rounded-2xl flex flex-col gap-6">
          <h3 className="text-xl font-bold">Power vs Demand History</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00ff00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00ff00" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="power" stroke="#00ff00" fillOpacity={1} fill="url(#colorPower)" strokeWidth={2} />
                <Area type="monotone" dataKey="demand" stroke="#3b82f6" fillOpacity={1} fill="url(#colorDemand)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0f0f0f] border border-white/10 p-8 rounded-2xl flex flex-col gap-6">
          <h3 className="text-xl font-bold">Stability Margin (MW)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: '12px' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="margin">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.margin >= 0 ? '#00ff00' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent History Table */}
      <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h3 className="text-xl font-bold">Recent Simulation History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-widest font-bold">
              <tr>
                <th className="px-6 py-4">Scenario</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Supply</th>
                <th className="px-6 py-4">Demand</th>
                <th className="px-6 py-4">Margin</th>
                <th className="px-6 py-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {history.map((res, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium">{res.scenario.replace('_', ' ').toUpperCase()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${res.isStable ? 'bg-[#00ff00]/10 text-[#00ff00]' : 'bg-[#ef4444]/10 text-[#ef4444]'}`}>
                      {res.isStable ? 'Stable' : 'Unstable'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">{res.totalPower} MW</td>
                  <td className="px-6 py-4 text-sm">{res.totalDemand} MW</td>
                  <td className={`px-6 py-4 text-sm font-bold ${res.margin >= 0 ? 'text-[#00ff00]' : 'text-[#ef4444]'}`}>
                    {res.margin > 0 ? '+' : ''}{res.margin}
                  </td>
                  <td className="px-6 py-4 text-xs text-white/30">{new Date(res.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend, trendUp }: { title: string, value: string, icon: React.ReactNode, trend: string, trendUp?: boolean }) {
  return (
    <div className="bg-[#0f0f0f] border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="p-2 bg-white/5 rounded-lg border border-white/10">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-white/50 text-sm font-medium">{title}</p>
        <h4 className="text-2xl font-bold mt-1">{value}</h4>
      </div>
      <p className={`text-xs font-medium ${trendUp === undefined ? 'text-white/30' : trendUp ? 'text-[#00ff00]' : 'text-[#ef4444]'}`}>
        {trend}
      </p>
    </div>
  );
}
