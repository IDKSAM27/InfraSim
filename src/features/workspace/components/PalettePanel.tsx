import { infrastructureCatalog } from '../../../domain/infrastructure/catalog';
import type { InfrastructureNodeType } from '../../../domain/infrastructure/types';
import { Badge } from '../../../shared/components/Badge';
import { Panel } from '../../../shared/components/Panel';

type PalettePanelProps = {
  onAddNode: (type: InfrastructureNodeType) => void;
};

export function PalettePanel({ onAddNode }: PalettePanelProps) {
  return (
    <Panel title="Toolbox">
      <div className="tool-list">
        {infrastructureCatalog.map((item) => (
          <button key={item.type} className="tool-card" type="button" onClick={() => onAddNode(item.type)}>
            <span className="tool-card__topline">
              <strong>{item.label}</strong>
              <Badge>{item.category}</Badge>
            </span>
            <span>{item.description}</span>
            <small>
              {item.defaultProfile.capacityPerSecond} rps / {item.defaultProfile.baseLatencyMs} ms
            </small>
          </button>
        ))}
      </div>
    </Panel>
  );
}
