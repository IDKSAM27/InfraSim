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
  const [mobilePanel, setMobilePanel] = useState<'tools' | 'traffic' | 'metrics'>('metrics');

  const simulationResult = useMemo(
    () =>
      runSimulation({
        nodes: graph.nodes,
        edges: graph.edges,
        traffic,
      }),
    [graph.edges, graph.nodes, traffic],
  );

  const selectedNode = graph.nodes.find((node) => node.id === graph.selectedNodeId);

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">distributed systems playground</p>
          <h1>InfraSim</h1>
          <p>
            Build a request path, stress it with traffic, and watch the system reveal capacity, latency,
            and bottlenecks.
          </p>
        </div>
        <div className="header-actions">
          <Button type="button" variant="secondary" onClick={graph.resetGraph}>
            Reset scenario
          </Button>
          <Button type="button" variant="primary">
            Export design
          </Button>
        </div>
      </header>

      <nav className="mobile-panel-tabs" aria-label="Workspace panels">
        <button type="button" className={mobilePanel === 'tools' ? 'active' : ''} onClick={() => setMobilePanel('tools')}>
          Tools
        </button>
        <button
          type="button"
          className={mobilePanel === 'traffic' ? 'active' : ''}
          onClick={() => setMobilePanel('traffic')}
        >
          Traffic
        </button>
        <button
          type="button"
          className={mobilePanel === 'metrics' ? 'active' : ''}
          onClick={() => setMobilePanel('metrics')}
        >
          Metrics
        </button>
      </nav>

      <div className="workspace-grid">
        <aside
          className={[
            'workspace-sidebar workspace-sidebar--left',
            mobilePanel === 'tools' || mobilePanel === 'traffic' ? 'is-mobile-active' : '',
            `mobile-mode-${mobilePanel}`,
          ].join(' ')}
        >
          <div className="mobile-section mobile-section--tools">
            <PalettePanel onAddNode={graph.addInfrastructureNode} />
          </div>
          <div className="mobile-section mobile-section--traffic">
            <TrafficSettingsPanel traffic={traffic} onTrafficChange={setTraffic} />
          </div>
        </aside>

        <section className="workspace-canvas" aria-label="Infrastructure canvas">
          <SimulationCanvas
            nodes={graph.nodes}
            edges={graph.edges}
            selectedNodeId={graph.selectedNodeId}
            connectionSourceId={graph.connectionSourceId}
            result={simulationResult}
            onMoveNode={graph.moveNode}
            onSelectNode={graph.selectNode}
            onStartConnection={graph.startConnection}
            onFinishConnection={graph.finishConnection}
          />
        </section>

        <aside className={`workspace-sidebar workspace-sidebar--right ${mobilePanel === 'metrics' ? 'is-mobile-active' : ''}`}>
          <MetricsPanel result={simulationResult} selectedNodeLabel={selectedNode?.data.label ?? null} />
        </aside>
      </div>
    </main>
  );
}
