import { useMemo, useState } from 'react';
import { defaultTrafficProfile } from '../../../domain/infrastructure/defaults';
import { runSimulation } from '../../../simulation/engine';
import { Button } from '../../../shared/components/Button';
import { useInfrastructureGraph } from '../hooks/useInfrastructureGraph';
import { MetricsPanel } from './MetricsPanel';
import { PalettePanel } from './PalettePanel';
import { SimulationCanvas } from './SimulationCanvas';
import { TrafficSettingsPanel } from './TrafficSettingsPanel';

export function SimulatorWorkspace() {
  const graph = useInfrastructureGraph();
  const [traffic, setTraffic] = useState(defaultTrafficProfile);

  const simulationResult = useMemo(
    () =>
      runSimulation({
        nodes: graph.nodes,
        edges: graph.edges,
        traffic,
      }),
    [graph.edges, graph.nodes, traffic],
  );

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">distributed systems playground</p>
          <h1>InfraSim</h1>
          <p>
            Design an infrastructure path, tune traffic, and inspect where the system starts to bend.
          </p>
        </div>
        <Button type="button" variant="secondary">
          Export design
        </Button>
      </header>

      <div className="workspace-grid">
        <aside className="workspace-sidebar">
          <PalettePanel onAddNode={graph.addInfrastructureNode} />
          <TrafficSettingsPanel traffic={traffic} onTrafficChange={setTraffic} />
        </aside>

        <section className="workspace-canvas" aria-label="Infrastructure canvas">
          <SimulationCanvas
            nodes={graph.nodes}
            edges={graph.edges}
            onNodesChange={graph.onNodesChange}
            onEdgesChange={graph.onEdgesChange}
            onConnect={graph.onConnect}
          />
        </section>

        <aside className="workspace-sidebar">
          <MetricsPanel result={simulationResult} />
        </aside>
      </div>
    </main>
  );
}
