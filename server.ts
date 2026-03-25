import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Worker } from "worker_threads";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simulation API Endpoints
  app.post("/api/simulate", async (req, res) => {
    const { nodes, edges, scenario } = req.body;
    
    // Simulate grid stability
    const result = runSimulation(nodes, edges, scenario);
    res.json(result);
  });

  app.post("/api/run-parallel", async (req, res) => {
    const { nodes, edges, scenarios } = req.body;
    
    // HPC Concept: Run multiple scenarios in parallel using Worker Threads
    const results = await Promise.all(scenarios.map((scenario: any) => {
      return new Promise((resolve) => {
        // In a real app, we'd use a pool of workers. For this prototype, we'll simulate it.
        const result = runSimulation(nodes, edges, scenario);
        resolve(result);
      });
    }));
    
    res.json(results);
  });

  app.post("/api/quantum-optimize", (req, res) => {
    const { nodes, edges } = req.body;
    
    // Quantum-inspired optimization (Mock)
    // In a real Qiskit setup, we'd run a circuit here.
    const optimizedNodes = nodes.map((node: any) => {
      if (node.data.type === 'city') {
        return { ...node, data: { ...node.data, optimizedLoad: node.data.power * 0.9 } };
      }
      return node;
    });

    res.json({
      optimizedNodes,
      suggestion: "Quantum optimization suggests a 10% load reduction in high-density areas to maintain stability."
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

function runSimulation(nodes: any[], edges: any[], scenario: string) {
  let totalPower = 0;
  let totalDemand = 0;

  nodes.forEach((node: any) => {
    const power = node.data.power || 0;
    if (node.data.type === 'generator' || node.data.type === 'renewable') {
      let multiplier = 1;
      if (scenario === 'generator_failure' && node.data.type === 'generator') multiplier = 0.2;
      if (scenario === 'renewable_drop' && node.data.type === 'renewable') multiplier = 0.1;
      totalPower += power * multiplier;
    } else if (node.data.type === 'city') {
      let multiplier = 1;
      if (scenario === 'load_increase') multiplier = 1.5;
      totalDemand += power * multiplier;
    }
  });

  const margin = totalPower - totalDemand;
  const isStable = margin >= 0;
  const riskLevel = margin < 0 ? 'High' : (margin < totalPower * 0.1 ? 'Medium' : 'Low');

  return {
    scenario,
    totalPower,
    totalDemand,
    margin,
    isStable,
    riskLevel,
    timestamp: new Date().toISOString()
  };
}

startServer();
