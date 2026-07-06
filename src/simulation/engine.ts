import type { SimulationInput, SimulationResult, NodeSimulationResult } from './types';

const emptyResult: SimulationResult = {
  totalRequestsPerSecond: 0,
  acceptedRequestsPerSecond: 0,
  droppedRequestsPerSecond: 0,
  averageLatencyMs: 0,
  p95LatencyMs: 0,
  bottleneckLabels: [],
  nodeResults: [],
};

export function runSimulation(input: SimulationInput): SimulationResult {
  const activeNodes = input.nodes.filter((node) => node.data.type !== 'monitoring');

  if (activeNodes.length === 0) {
    return emptyResult;
  }

  const adjustedTraffic = getTrafficAfterCache(input);
  const nodeResults = activeNodes.map((node) =>
    estimateNodeResult({
      nodeId: node.id,
      label: node.data.label,
      incomingRequestsPerSecond: adjustedTraffic,
      capacityPerSecond: node.data.profile.capacityPerSecond,
      baseLatencyMs: node.data.profile.baseLatencyMs,
      failureRatePercent: node.data.profile.failureRatePercent,
    }),
  );

  const acceptedRequestsPerSecond = Math.min(
    adjustedTraffic,
    ...nodeResults.map((result) => result.handledRequestsPerSecond),
  );
  const droppedRequestsPerSecond = Math.max(0, input.traffic.requestsPerSecond - acceptedRequestsPerSecond);
  const averageLatencyMs = getAverageLatency(nodeResults);

  return {
    totalRequestsPerSecond: input.traffic.requestsPerSecond,
    acceptedRequestsPerSecond: Math.round(acceptedRequestsPerSecond),
    droppedRequestsPerSecond: Math.round(droppedRequestsPerSecond),
    averageLatencyMs,
    p95LatencyMs: Math.round(averageLatencyMs * 1.8),
    bottleneckLabels: nodeResults
      .filter((result) => result.isBottleneck)
      .map((result) => result.label),
    nodeResults,
  };
}

function getTrafficAfterCache(input: SimulationInput): number {
  const hasCache = input.nodes.some((node) => node.data.type === 'cache');

  if (!hasCache) {
    return input.traffic.requestsPerSecond;
  }

  const readRatio = input.traffic.readPercent / 100;
  const cacheHitRatio = input.traffic.cacheHitPercent / 100;
  const cacheSavings = input.traffic.requestsPerSecond * readRatio * cacheHitRatio;

  return Math.max(0, input.traffic.requestsPerSecond - cacheSavings);
}

function estimateNodeResult(params: {
  nodeId: string;
  label: string;
  incomingRequestsPerSecond: number;
  capacityPerSecond: number;
  baseLatencyMs: number;
  failureRatePercent: number;
}): NodeSimulationResult {
  const failureLoss = params.incomingRequestsPerSecond * (params.failureRatePercent / 100);
  const capacityAfterFailures = Math.max(0, params.capacityPerSecond - failureLoss);
  const handledRequestsPerSecond = Math.min(params.incomingRequestsPerSecond, capacityAfterFailures);
  const utilizationPercent = getUtilizationPercent(params.incomingRequestsPerSecond, params.capacityPerSecond);
  const saturationPenalty = utilizationPercent > 75 ? (utilizationPercent - 75) * 2.2 : 0;
  const droppedRequestsPerSecond = Math.max(0, params.incomingRequestsPerSecond - capacityAfterFailures);

  return {
    nodeId: params.nodeId,
    label: params.label,
    handledRequestsPerSecond: Math.round(handledRequestsPerSecond),
    utilizationPercent,
    estimatedLatencyMs: Math.round(params.baseLatencyMs + saturationPenalty),
    droppedRequestsPerSecond: Math.round(droppedRequestsPerSecond),
    isBottleneck: utilizationPercent >= 90 || droppedRequestsPerSecond > 0,
  };
}

function getUtilizationPercent(incomingRequestsPerSecond: number, capacityPerSecond: number): number {
  if (capacityPerSecond <= 0) {
    return 100;
  }

  return Math.min(100, Math.round((incomingRequestsPerSecond / capacityPerSecond) * 100));
}

function getAverageLatency(results: NodeSimulationResult[]): number {
  if (results.length === 0) {
    return 0;
  }

  const total = results.reduce((sum, result) => sum + result.estimatedLatencyMs, 0);
  return Math.round(total / results.length);
}
