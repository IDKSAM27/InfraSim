import type { CanvasEdge, CanvasNode } from '../domain/graph/types';
import type { InfrastructureNodeData, TrafficProfile } from '../domain/infrastructure/types';

export type SimulationInput = {
  nodes: CanvasNode<InfrastructureNodeData>[];
  edges: CanvasEdge[];
  traffic: TrafficProfile;
};

export type NodeSimulationResult = {
  nodeId: string;
  label: string;
  handledRequestsPerSecond: number;
  utilizationPercent: number;
  estimatedLatencyMs: number;
  droppedRequestsPerSecond: number;
  isBottleneck: boolean;
};

export type SimulationResult = {
  totalRequestsPerSecond: number;
  acceptedRequestsPerSecond: number;
  droppedRequestsPerSecond: number;
  averageLatencyMs: number;
  p95LatencyMs: number;
  bottleneckLabels: string[];
  nodeResults: NodeSimulationResult[];
};
