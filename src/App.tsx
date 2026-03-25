/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LayoutGrid, Activity, BarChart3, Settings, Zap } from 'lucide-react';
import GridBuilder from './components/GridBuilder';
import Dashboard from './components/Dashboard';
import SimulationPanel from './components/SimulationPanel';

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-[#0a0a0a] text-white font-sans">
        {/* Sidebar */}
        <aside className="w-64 border-r border-white/10 bg-[#0f0f0f] p-6 flex flex-col gap-8">
          <div className="flex items-center gap-3 px-2">
            <Zap className="w-8 h-8 text-[#00ff00]" />
            <h1 className="text-xl font-bold tracking-tight">SmartGrid HPC</h1>
          </div>
          
          <nav className="flex flex-col gap-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 transition-colors group">
              <LayoutGrid className="w-5 h-5 text-white/50 group-hover:text-[#00ff00]" />
              <span className="font-medium">Grid Builder</span>
            </Link>
            <Link to="/simulation" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 transition-colors group">
              <Activity className="w-5 h-5 text-white/50 group-hover:text-[#00ff00]" />
              <span className="font-medium">Simulation</span>
            </Link>
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 transition-colors group">
              <BarChart3 className="w-5 h-5 text-white/50 group-hover:text-[#00ff00]" />
              <span className="font-medium">Dashboard</span>
            </Link>
          </nav>

          <div className="mt-auto">
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 transition-colors w-full group">
              <Settings className="w-5 h-5 text-white/50 group-hover:text-[#00ff00]" />
              <span className="font-medium">Settings</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-[#0a0a0a]">
          <Routes>
            <Route path="/" element={<GridBuilder />} />
            <Route path="/simulation" element={<SimulationPanel />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

