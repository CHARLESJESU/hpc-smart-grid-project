import React, { useCallback, useState, useEffect } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Controls, 
  Connection, 
  Edge, 
  Node, 
  useNodesState, 
  useEdgesState,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Zap, Home, Factory, Sun, Save, Plus, GitBranch, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function GridBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const onSelectionChange = useCallback(({ nodes: selectedNodes }: { nodes: Node[] }) => {
    setSelectedNodeId(selectedNodes.length > 0 ? selectedNodes[0].id : null);
  }, []);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || null;

  const updateNodeData = (id: string, newData: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              ...newData,
            },
          };
        }
        return node;
      })
    );
  };

  const onConnect = useCallback((params: Connection) => {
    if (params.source === params.target) return;
    setEdges((eds) => addEdge({ 
      ...params, 
      animated: true, 
      markerEnd: { type: MarkerType.ArrowClosed, color: '#00ff00' },
      style: { stroke: '#00ff00' } 
    }, eds));
  }, [setEdges]);

  const deleteSelected = useCallback(() => {
    setNodes((nds) => nds.filter((node) => !node.selected));
    setEdges((eds) => eds.filter((edge) => !edge.selected));
  }, [setNodes, setEdges]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (document.activeElement?.tagName !== 'INPUT') {
          deleteSelected();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteSelected]);

  const addNode = (type: string) => {
    const id = `node-${Date.now()}`;
    let power = 0;
    let borderColor = '#fff';

    switch (type) {
      case 'generator': power = 400; borderColor = '#00ff00'; break;
      case 'city': power = 200; borderColor = '#3b82f6'; break;
      case 'renewable': power = 300; borderColor = '#f59e0b'; break;
      case 'substation': power = 0; borderColor = '#a855f7'; break;
    }

    const newNode: Node = {
      id,
      type: 'default',
      data: { 
        label: `${type.charAt(0).toUpperCase() + type.slice(1)} ${id.slice(-4)}${type !== 'substation' ? ` (${power} MW)` : ''}`, 
        type, 
        power 
      },
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      style: { background: '#1a1a1a', color: '#fff', border: `1px solid ${borderColor}` }
    };
    setNodes((nds) => nds.concat(newNode));
  };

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
        console.error('Error loading grid from Supabase:', err);
      }
    };
    loadGrid();
  }, [setNodes, setEdges]);

  const saveGrid = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('grids')
        .upsert({ 
          id: 'default-grid', 
          name: 'Default Grid',
          nodes, 
          edges, 
          updated_at: new Date().toISOString() 
        });

      if (error) throw error;
      localStorage.setItem('smart-grid-nodes', JSON.stringify(nodes));
      localStorage.setItem('smart-grid-edges', JSON.stringify(edges));
      alert('Grid saved to Supabase successfully!');
    } catch (error) {
      console.error('Error saving grid:', error);
      alert('Failed to save to Supabase.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <header className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f0f0f]">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Grid Builder</h2>
          <p className="text-white/50 text-sm">Design your smart grid topology</p>
        </div>
        
        <div className="flex gap-3">
          <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
            <button onClick={() => addNode('generator')} className="p-2 hover:bg-white/10 rounded-md transition-colors flex items-center gap-2">
              <Factory className="w-4 h-4 text-[#00ff00]" />
              <span className="text-xs font-medium">Generator</span>
            </button>
            <button onClick={() => addNode('substation')} className="p-2 hover:bg-white/10 rounded-md transition-colors flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#a855f7]" />
              <span className="text-xs font-medium">Substation</span>
            </button>
            <button onClick={() => addNode('city')} className="p-2 hover:bg-white/10 rounded-md transition-colors flex items-center gap-2">
              <Home className="w-4 h-4 text-[#3b82f6]" />
              <span className="text-xs font-medium">City</span>
            </button>
            <button onClick={() => addNode('renewable')} className="p-2 hover:bg-white/10 rounded-md transition-colors flex items-center gap-2">
              <Sun className="w-4 h-4 text-[#f59e0b]" />
              <span className="text-xs font-medium">Renewable</span>
            </button>
          </div>
          
          <button 
            onClick={deleteSelected}
            className="flex items-center gap-2 bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2 rounded-lg font-medium hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>

          <button 
            onClick={saveGrid}
            disabled={isSaving}
            className="flex items-center gap-2 bg-[#00ff00] text-black px-4 py-2 rounded-lg font-bold hover:bg-[#00cc00] transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Grid'}
          </button>
        </div>
      </header>

      <div className="flex-1 bg-[#0a0a0a] flex relative overflow-hidden">
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onSelectionChange={onSelectionChange}
            fitView
          >
            <Background color="#333" gap={20} />
            <Controls />
          </ReactFlow>
        </div>

        {/* Properties Sidebar */}
        {selectedNode && (
          <div className="w-80 border-l border-white/10 bg-[#0f0f0f] p-6 flex flex-col gap-6 animate-in slide-in-from-right transition-all">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Node Properties</h3>
              <button 
                onClick={() => setSelectedNodeId(null)}
                className="text-white/50 hover:text-white"
              >
                <Plus className="w-4 h-4 rotate-45" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-white/50">Label</label>
                <input 
                  type="text"
                  value={selectedNode.data.label.split(' (')[0]}
                  onChange={(e) => {
                    const newName = e.target.value;
                    const powerSuffix = selectedNode.data.type !== 'substation' ? ` (${selectedNode.data.power} MW)` : '';
                    updateNodeData(selectedNode.id, { label: `${newName}${powerSuffix}` });
                  }}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:border-[#00ff00] transition-colors"
                />
              </div>

              {selectedNode.data.type !== 'substation' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-white/50">
                    {selectedNode.data.type === 'city' ? 'Demand (MW)' : 'Supply (MW)'}
                  </label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="number"
                      value={selectedNode.data.power}
                      onChange={(e) => {
                    const newPower = parseInt(e.target.value) || 0;
                    const baseLabel = selectedNode.data.label.split(' (')[0];
                    updateNodeData(selectedNode.id, { 
                      power: newPower,
                      label: `${baseLabel} (${newPower} MW)`
                    });
                  }}
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:outline-none focus:border-[#00ff00] transition-colors"
                    />
                    <Zap className={`w-5 h-5 ${
                      selectedNode.data.type === 'city' ? 'text-[#3b82f6]' : 
                      selectedNode.data.type === 'generator' ? 'text-[#00ff00]' : 'text-[#f59e0b]'
                    }`} />
                  </div>
                  <p className="text-[10px] text-white/30 italic">
                    {selectedNode.data.type === 'city' 
                      ? 'The amount of power this city consumes from the grid.' 
                      : 'The amount of power this source contributes to the grid.'}
                  </p>
                </div>
              )}

              <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/50">Type:</span>
                  <span className="text-xs font-bold uppercase text-[#00ff00]">{selectedNode.data.type}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/50">ID:</span>
                  <span className="text-xs font-mono">{selectedNode.id}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
