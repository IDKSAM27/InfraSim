import { useCallback, useMemo, useState } from 'react';
import type { CanvasEdge, CanvasNode, CanvasPosition } from '../../../domain/graph/types';
import { getCatalogItem } from '../../../domain/infrastructure/catalog';
import type { InfrastructureNodeData, InfrastructureNodeType } from '../../../domain/infrastructure/types';

let nextNodeNumber = 1;

const initialNodes: CanvasNode<InfrastructureNodeData>[] = [
  createNode('client', { x: 80, y: 180 }),
  createNode('api-gateway', { x: 360, y: 180 }),
  createNode('load-balancer', { x: 640, y: 180 }),
  createNode('app-server', { x: 920, y: 90 }),
  createNode('cache', { x: 920, y: 280 }),
  createNode('database', { x: 1200, y: 180 }),
];

const initialEdges: CanvasEdge[] = [
  createEdge('client-1', 'api-gateway-2'),
  createEdge('api-gateway-2', 'load-balancer-3'),
  createEdge('load-balancer-3', 'app-server-4'),
  createEdge('app-server-4', 'database-6'),
  createEdge('load-balancer-3', 'cache-5'),
  createEdge('cache-5', 'database-6'),
];

export function useInfrastructureGraph() {
  const [nodes, setNodes] = useState<CanvasNode<InfrastructureNodeData>[]>(initialNodes);
  const [edges, setEdges] = useState<CanvasEdge[]>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialNodes[2]?.id ?? null);
  const [connectionSourceId, setConnectionSourceId] = useState<string | null>(null);

  const addInfrastructureNode = useCallback((type: InfrastructureNodeType) => {
    const x = 180 + (nextNodeNumber % 4) * 260;
    const y = 420 + Math.floor(nextNodeNumber / 4) * 150;
    const node = createNode(type, { x, y });

    setNodes((currentNodes) => [...currentNodes, node]);
    setSelectedNodeId(node.id);
  }, []);

  const moveNode = useCallback((nodeId: string, position: CanvasPosition) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => (node.id === nodeId ? { ...node, position } : node)),
    );
  }, []);

  const startConnection = useCallback((nodeId: string) => {
    setConnectionSourceId(nodeId);
    setSelectedNodeId(nodeId);
  }, []);

  const finishConnection = useCallback(
    (targetNodeId: string) => {
      if (!connectionSourceId || connectionSourceId === targetNodeId) {
        setConnectionSourceId(null);
        return;
      }

      setEdges((currentEdges) => {
        const alreadyExists = currentEdges.some(
          (edge) => edge.source === connectionSourceId && edge.target === targetNodeId,
        );

        if (alreadyExists) {
          return currentEdges;
        }

        return [...currentEdges, createEdge(connectionSourceId, targetNodeId)];
      });
      setConnectionSourceId(null);
    },
    [connectionSourceId],
  );

  const resetGraph = useCallback(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setSelectedNodeId(initialNodes[2]?.id ?? null);
    setConnectionSourceId(null);
  }, []);

  return useMemo(
    () => ({
      nodes,
      edges,
      selectedNodeId,
      connectionSourceId,
      addInfrastructureNode,
      moveNode,
      resetGraph,
      selectNode: setSelectedNodeId,
      startConnection,
      finishConnection,
    }),
    [
      addInfrastructureNode,
      connectionSourceId,
      edges,
      finishConnection,
      moveNode,
      nodes,
      resetGraph,
      selectedNodeId,
      startConnection,
    ],
  );
}

function createNode(
  type: InfrastructureNodeType,
  position: CanvasPosition,
): CanvasNode<InfrastructureNodeData> {
  const item = getCatalogItem(type);
  if (!item) {
    throw new Error(`Unknown infrastructure node type: ${type}`);
  }

  const nodeNumber = nextNodeNumber;
  nextNodeNumber += 1;

  return {
    id: `${type}-${nodeNumber}`,
    position,
    data: {
      label: item.label,
      type: item.type,
      profile: item.defaultProfile,
    },
  };
}

function createEdge(source: string, target: string): CanvasEdge {
  return {
    id: `${source}-${target}`,
    source,
    target,
  };
}
