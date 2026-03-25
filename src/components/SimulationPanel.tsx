import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, AlertTriangle, CheckCircle2, Zap, TrendingUp, TrendingDown, Cpu, Sparkles, Activity } from 'lucide-react';
import { SimulationResult } from '../lib/supabase';
import { supabase } from '../lib/supabase';

export default function SimulationPanel() {
  const [nodes, setNodes] = useState<any[]>([]);
  const [edges, setEdges] = useState<any[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [parallelResults, setParallelResults] = useState<SimulationResult[]>([]);
  const [optimizationSuggestion, setOptimizationSuggestion] = useState<string | null>(null);

  useEffect(() => {
    const loadGrid = async () => {
      try {
        const { data, error } = await supabase
          .from('grids')
          .select('*')
          .eq('id', 'default-grid')
          .single();

        if (data && !error) {
          setNodes(data.nodes || []);
          setEdges(data.edges || []);
        } else {
          const savedNodes = localStorage.getItem('smart-grid-nodes');
          const savedEdges = localStorage.getItem('smart-grid-edges');
          if (savedNodes) setNodes(JSON.parse(savedNodes));
          if (savedEdges) setEdges(JSON.parse(savedEdges));
        }
      } catch (err) {
        console.error('Error loading grid for simulation:', err);
      }
    };
    loadGrid();
  }, []);

  const runSimulation = async (scenario: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/simulate', { nodes, edges, scenario });
      setResult(response.data);
      
      // Save result to Supabase
      const { error } = await supabase
        .from('simulation_results')
        .insert({
          scenario: response.data.scenario,
          total_power: response.data.totalPower,
          total_demand: response.data.totalDemand,
          margin: response.data.margin,
          is_stable: response.data.isStable,
          risk_level: response.data.riskLevel,
          timestamp: response.data.timestamp
        });

      if (error) console.error('Error saving to Supabase:', error);

      // Save result to local storage for dashboard fallback
      const history = JSON.parse(localStorage.getItem('simulation-history') || '[]');
      localStorage.setItem('simulation-history', JSON.stringify([response.data, ...history].slice(0, 20)));
    } catch (error) {
      console.error('Error running simulation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const runParallel = async () => {
    setIsLoading(true);
    try {
      const scenarios = ['normal', 'load_increase', 'generator_failure', 'renewable_drop'];
      const response = await axios.post('/api/run-parallel', { nodes, edges, scenarios });
      setParallelResults(response.data);
    } catch (error) {
      console.error('Error running parallel simulation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const runQuantumOptimization = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/quantum-optimize', { nodes, edges });
      setOptimizationSuggestion(response.data.suggestion);
    } catch (error) {
      console.error('Error running quantum optimization:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto flex flex-col gap-8">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">Simulation Control Center</h2>
        <p className="text-white/50">Execute real-time grid stability analysis and HPC scenarios</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Simulation Controls */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <div className="bg-[#0f0f0f] border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#00ff00]" />
              Single Scenario
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => runSimulation('normal')}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors group"
              >
                <span className="font-medium">Normal Load</span>
                <Play className="w-4 h-4 text-[#00ff00] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button 
                onClick={() => runSimulation('load_increase')}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors group"
              >
                <span className="font-medium">Peak Load (+50%)</span>
                <TrendingUp className="w-4 h-4 text-[#3b82f6] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button 
                onClick={() => runSimulation('generator_failure')}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors group"
              >
                <span className="font-medium">Generator Failure</span>
                <AlertTriangle className="w-4 h-4 text-[#ef4444] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
              <button 
                onClick={() => runSimulation('renewable_drop')}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors group"
              >
                <span className="font-medium">Renewable Drop</span>
                <TrendingDown className="w-4 h-4 text-[#f59e0b] opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>

          <div className="bg-[#0f0f0f] border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="font-bold flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#3b82f6]" />
              HPC & Quantum
            </h3>
            <button 
              onClick={runParallel}
              className="w-full bg-[#3b82f6] text-white p-3 rounded-xl font-bold hover:bg-[#2563eb] transition-colors flex items-center justify-center gap-2"
            >
              <Activity className="w-4 h-4" />
              Run Parallel Scenarios
            </button>
            <button 
              onClick={runQuantumOptimization}
              className="w-full border border-[#a855f7] text-[#a855f7] p-3 rounded-xl font-bold hover:bg-[#a855f7]/10 transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Quantum Optimization
            </button>
          </div>
        </div>

        {/* Results Display */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {isLoading ? (
            <div className="bg-[#0f0f0f] border border-white/10 p-12 rounded-2xl flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 border-4 border-[#00ff00] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-white/50 font-medium">Processing Simulation Data...</p>
            </div>
          ) : result ? (
            <div className={`bg-[#0f0f0f] border p-8 rounded-2xl flex flex-col gap-6 ${result.isStable ? 'border-[#00ff00]/30' : 'border-[#ef4444]/30'}`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-2xl ${result.isStable ? 'bg-[#00ff00]/10 text-[#00ff00]' : 'bg-[#ef4444]/10 text-[#ef4444]'}`}>
                    {result.isStable ? <CheckCircle2 className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold">{result.isStable ? 'Grid Stable' : 'Grid Unstable'}</h4>
                    <p className="text-white/50">Scenario: {result.scenario.replace('_', ' ').toUpperCase()}</p>
                  </div>
                </div>
                <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                  result.riskLevel === 'Low' ? 'bg-[#00ff00]/20 text-[#00ff00]' : 
                  result.riskLevel === 'Medium' ? 'bg-[#f59e0b]/20 text-[#f59e0b]' : 
                  'bg-[#ef4444]/20 text-[#ef4444]'
                }`}>
                  {result.riskLevel} Risk
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <p className="text-white/50 text-sm mb-1">Total Supply</p>
                  <p className="text-2xl font-bold text-[#00ff00]">{result.totalPower} MW</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <p className="text-white/50 text-sm mb-1">Total Demand</p>
                  <p className="text-2xl font-bold text-[#3b82f6]">{result.totalDemand} MW</p>
                </div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <p className="text-white/50 text-sm mb-1">Stability Margin</p>
                <p className={`text-2xl font-bold ${result.margin >= 0 ? 'text-[#00ff00]' : 'text-[#ef4444]'}`}>
                  {result.margin > 0 ? '+' : ''}{result.margin} MW
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#0f0f0f] border border-white/10 p-12 rounded-2xl flex flex-col items-center justify-center gap-4">
              <Activity className="w-12 h-12 text-white/20" />
              <p className="text-white/50 font-medium">Select a scenario to begin simulation</p>
            </div>
          )}

          {optimizationSuggestion && (
            <div className="bg-[#a855f7]/10 border border-[#a855f7]/30 p-6 rounded-2xl flex items-start gap-4 animate-in fade-in slide-in-from-bottom-4">
              <Sparkles className="w-6 h-6 text-[#a855f7] shrink-0 mt-1" />
              <div>
                <h5 className="font-bold text-[#a855f7]">Quantum Optimization Result</h5>
                <p className="text-white/80 mt-1 leading-relaxed">{optimizationSuggestion}</p>
              </div>
            </div>
          )}

          {parallelResults.length > 0 && (
            <div className="bg-[#0f0f0f] border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
              <h4 className="font-bold flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#3b82f6]" />
                Parallel HPC Results
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {parallelResults.map((res, i) => (
                  <div key={i} className={`p-3 rounded-xl border flex items-center justify-between ${res.isStable ? 'bg-[#00ff00]/5 border-[#00ff00]/20' : 'bg-[#ef4444]/5 border-[#ef4444]/20'}`}>
                    <span className="text-xs font-medium truncate">{res.scenario.replace('_', ' ').toUpperCase()}</span>
                    {res.isStable ? <CheckCircle2 className="w-4 h-4 text-[#00ff00]" /> : <AlertTriangle className="w-4 h-4 text-[#ef4444]" />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
