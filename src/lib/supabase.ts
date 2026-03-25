import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// These values should be set in the AI Studio Secrets panel
const supabaseUrl = (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_URL : import.meta.env.VITE_SUPABASE_URL) || 'https://placeholder.supabase.co';
const supabaseKey = (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_ANON_KEY : import.meta.env.VITE_SUPABASE_ANON_KEY) || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

export interface GridNode {
  id: string;
  type: 'generator' | 'substation' | 'city' | 'renewable';
  power: number;
  label: string;
  position: { x: number; y: number };
}

export interface GridEdge {
  id: string;
  source: string;
  target: string;
  capacity: number;
}

export interface SimulationResult {
  id?: string;
  scenario: string;
  totalPower: number;
  totalDemand: number;
  margin: number;
  isStable: boolean;
  riskLevel: 'Low' | 'Medium' | 'High';
  timestamp: string;
}
