import type { SimulationResult } from '../../../simulation/types';
import { Panel } from '../../../shared/components/Panel';
import { formatMilliseconds, formatNumber } from '../../../shared/utils/format';

type MetricsPanelProps = {
  result: SimulationResult;
};

export function MetricsPanel({ result }: MetricsPanelProps) {
  return (
    <Panel title="Simulation">
      <div className="metric-grid">
        <Metric label="Input traffic" value={`${formatNumber(result.totalRequestsPerSecond)} rps`} />
        <Metric label="Accepted" value={`${formatNumber(result.acceptedRequestsPerSecond)} rps`} />
        <Metric label="Dropped" value={`${formatNumber(result.droppedRequestsPerSecond)} rps`} />
        <Metric label="Average latency" value={formatMilliseconds(result.averageLatencyMs)} />
        <Metric label="P95 latency" value={formatMilliseconds(result.p95LatencyMs)} />
      </div>

      <div className="node-results">
        <h3>Node pressure</h3>
        {result.nodeResults.map((node) => (
          <div key={node.nodeId} className="node-result">
            <span>
              <strong>{node.label}</strong>
              <small>{node.utilizationPercent}% utilized</small>
            </span>
            <meter min={0} max={100} value={node.utilizationPercent} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

