import { useCallback, useMemo, useState } from 'react';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type Node,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react';
import { getCatalogItem } from '../../../domain/infrastructure/catalog';
import type { InfrastructureNodeData, InfrastructureNodeType } from '../../../domain/infrastructure/types';

let nextNodeNumber = 1;

const initialNodes: Node<InfrastructureNodeData>[] = [
  createNode('client', 80, 160),
  createNode('api-gateway', 320, 160),
  createNode('load-balancer', 560, 160),
  createNode('app-server', 800, 80),
  createNode('database', 1040, 160),
];

const initialEdges: Edge[] = [
  createEdge('client-1', 'api-gateway-2'),
  createEdge('api-gateway-2', 'load-balancer-3'),
  createEdge('load-balancer-3', 'app-server-4'),
  createEdge('app-server-4', 'database-5'),
];

export function useInfrastructureGraph() {
  const [nodes, setNodes] = useState<Node<InfrastructureNodeData>[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);

  const onNodesChange = useCallback((changes: NodeChange<Node<InfrastructureNodeData>>[]) => {
    setNodes((currentNodes) => applyNodeChanges<Node<InfrastructureNodeData>>(changes, currentNodes));
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange<Edge>[]) => {
    setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges));
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    setEdges((currentEdges) => addEdge({ ...connection, animated: true }, currentEdges));
  }, []);

  const addInfrastructureNode = useCallback((type: InfrastructureNodeType) => {
    const x = 180 + (nextNodeNumber % 4) * 220;
    const y = 320 + Math.floor(nextNodeNumber / 4) * 120;

    setNodes((currentNodes) => [...currentNodes, createNode(type, x, y)]);
  }, []);

  return useMemo(
    () => ({
      nodes,
      edges,
      onNodesChange,
      onEdgesChange,
      onConnect,
      addInfrastructureNode,
    }),
    [addInfrastructureNode, edges, nodes, onConnect, onEdgesChange, onNodesChange],
  );
}

function createNode(type: InfrastructureNodeType, x: number, y: number): Node<InfrastructureNodeData> {
  const item = getCatalogItem(type);
  if (!item) {
    throw new Error(`Unknown infrastructure node type: ${type}`);
  }

  const nodeNumber = nextNodeNumber;
  nextNodeNumber += 1;

  return {
    id: `${type}-${nodeNumber}`,
    type: 'infrastructure',
    position: { x, y },
    data: {
      label: item.label,
      type: item.type,
      profile: item.defaultProfile,
    },
  };
}

function createEdge(source: string, target: string): Edge {
  return {
    id: `${source}-${target}`,
    source,
    target,
    animated: true,
  };
}
