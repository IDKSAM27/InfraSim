import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from '@xyflow/react';
import type { InfrastructureNodeData } from '../../../domain/infrastructure/types';
import { InfrastructureNode } from './InfrastructureNode';

type SimulationCanvasProps = {
  nodes: Node<InfrastructureNodeData>[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange<Node<InfrastructureNodeData>>[]) => void;
  onEdgesChange: (changes: EdgeChange<Edge>[]) => void;
  onConnect: (connection: Connection) => void;
};

const nodeTypes = {
  infrastructure: InfrastructureNode,
};

export function SimulationCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
}: SimulationCanvasProps) {
  return (
    <div className="canvas-shell">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background color="rgba(78, 92, 88, 0.28)" gap={24} />
        <Controls />
        <MiniMap pannable zoomable />
      </ReactFlow>
    </div>
  );
}
