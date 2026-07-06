import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { Server, Network, Database, HardDrive, RadioTower, Activity, Users, Rows3, Cpu } from 'lucide-react';
import type { InfrastructureNodeData, InfrastructureNodeType } from '../../../domain/infrastructure/types';

const iconByType: Record<InfrastructureNodeType, typeof Server> = {
  client: Users,
  'api-gateway': RadioTower,
  'load-balancer': Network,
  'app-server': Server,
  cache: HardDrive,
  database: Database,
  queue: Rows3,
  worker: Cpu,
  monitoring: Activity,
};

export function InfrastructureNode({ data }: NodeProps<Node<InfrastructureNodeData>>) {
  const Icon = iconByType[data.type];

  return (
    <div className="infra-node">
      <Handle type="target" position={Position.Left} className="infra-node__handle" />
      <div className="infra-node__icon">
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div>
        <strong>{data.label}</strong>
        <span>{data.profile.capacityPerSecond} rps capacity</span>
      </div>
      <Handle type="source" position={Position.Right} className="infra-node__handle" />
    </div>
  );
}

