import type { ChangeEvent } from 'react';
import type { LoadBalancingStrategy, TrafficProfile } from '../../../domain/infrastructure/types';
import { Panel } from '../../../shared/components/Panel';

type TrafficSettingsPanelProps = {
  traffic: TrafficProfile;
  onTrafficChange: (traffic: TrafficProfile) => void;
};

const strategies: LoadBalancingStrategy[] = ['round-robin', 'least-connections', 'weighted', 'random'];

export function TrafficSettingsPanel({ traffic, onTrafficChange }: TrafficSettingsPanelProps) {
  function updateNumberField(field: keyof Omit<TrafficProfile, 'strategy'>) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      onTrafficChange({
        ...traffic,
        [field]: Number(event.target.value),
      });
    };
  }

  return (
    <Panel title="Traffic profile">
      <div className="form-grid">
        <label>
          <span>Requests / second</span>
          <input
            min={0}
            type="number"
            value={traffic.requestsPerSecond}
            onChange={updateNumberField('requestsPerSecond')}
          />
        </label>
        <label>
          <span>Read traffic</span>
          <input min={0} max={100} type="number" value={traffic.readPercent} onChange={updateNumberField('readPercent')} />
        </label>
        <label>
          <span>Payload size KB</span>
          <input min={1} type="number" value={traffic.payloadKb} onChange={updateNumberField('payloadKb')} />
        </label>
        <label>
          <span>Cache hit %</span>
          <input
            min={0}
            max={100}
            type="number"
            value={traffic.cacheHitPercent}
            onChange={updateNumberField('cacheHitPercent')}
          />
        </label>
        <label>
          <span>Balancing strategy</span>
          <select
            value={traffic.strategy}
            onChange={(event) =>
              onTrafficChange({
                ...traffic,
                strategy: event.target.value as LoadBalancingStrategy,
              })
            }
          >
            {strategies.map((strategy) => (
              <option key={strategy} value={strategy}>
                {strategy}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Panel>
  );
}
