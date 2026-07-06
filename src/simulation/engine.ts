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

  const activeNodeIds = new Set(activeNodes.map((node) => node.id));
  const outgoingByNodeId = getOutgoingEdgesByNodeId(input, activeNodeIds);
  const incomingByNodeId = getIncomingEdgesByNodeId(input, activeNodeIds);
  const incomingTrafficByNodeId = new Map<string, number>();
  const nodeResults: NodeSimulationResult[] = [];
  let droppedRequestsPerSecond = 0;
  let acceptedRequestsPerSecond = 0;

  for (const entryNode of getEntryNodes(activeNodes, incomingByNodeId)) {
    incomingTrafficByNodeId.set(entryNode.id, input.traffic.requestsPerSecond);
  }

  for (const node of getExecutionOrder(activeNodes)) {
    const incomingRequestsPerSecond = incomingTrafficByNodeId.get(node.id) ?? 0;
    const result = estimateNodeResult({
      nodeId: node.id,
      label: node.data.label,
      incomingRequestsPerSecond,
      capacityPerSecond: node.data.profile.capacityPerSecond,
      baseLatencyMs: node.data.profile.baseLatencyMs,
      failureRatePercent: node.data.profile.failureRatePercent,
    });

    nodeResults.push(result);
    droppedRequestsPerSecond += result.droppedRequestsPerSecond;

    const outgoingEdges = outgoingByNodeId.get(node.id) ?? [];
    const outgoingTraffic = getOutgoingTrafficAfterNode(node.data.type, result.handledRequestsPerSecond, input);

    if (outgoingEdges.length === 0) {
      acceptedRequestsPerSecond += result.handledRequestsPerSecond;
      continue;
    }

    const distribution = distributeTraffic({
      outgoingTraffic,
      outgoingEdges,
      input,
    });

    for (const [targetId, targetTraffic] of distribution) {
      incomingTrafficByNodeId.set(
        targetId,
        (incomingTrafficByNodeId.get(targetId) ?? 0) + targetTraffic,
      );
    }
  }

  const averageLatencyMs = getWeightedAverageLatency(nodeResults);

  return {
    totalRequestsPerSecond: input.traffic.requestsPerSecond,
    acceptedRequestsPerSecond: Math.round(acceptedRequestsPerSecond),
    droppedRequestsPerSecond: Math.round(Math.min(input.traffic.requestsPerSecond, droppedRequestsPerSecond)),
    averageLatencyMs,
    p95LatencyMs: Math.round(averageLatencyMs * 1.8),
    bottleneckLabels: nodeResults
      .filter((result) => result.isBottleneck)
      .map((result) => result.label),
    nodeResults,
  };
}

function getOutgoingTrafficAfterNode(
  nodeType: string,
  handledRequestsPerSecond: number,
  input: SimulationInput,
): number {
  if (nodeType !== 'cache') {
    return handledRequestsPerSecond;
  }

  const readRatio = input.traffic.readPercent / 100;
  const cacheHitRatio = input.traffic.cacheHitPercent / 100;
  const cacheSavings = handledRequestsPerSecond * readRatio * cacheHitRatio;

  return Math.max(0, handledRequestsPerSecond - cacheSavings);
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

function getWeightedAverageLatency(results: NodeSimulationResult[]): number {
  if (results.length === 0) {
    return 0;
  }

  const weightedTotal = results.reduce(
    (sum, result) => sum + result.estimatedLatencyMs * result.handledRequestsPerSecond,
    0,
  );
  const handledTotal = results.reduce((sum, result) => sum + result.handledRequestsPerSecond, 0);

  if (handledTotal === 0) {
    return 0;
  }

  return Math.round(weightedTotal / handledTotal);
}

function getOutgoingEdgesByNodeId(input: SimulationInput, activeNodeIds: Set<string>) {
  const outgoingByNodeId = new Map<string, typeof input.edges>();

  for (const edge of input.edges) {
    if (!activeNodeIds.has(edge.source) || !activeNodeIds.has(edge.target)) {
      continue;
    }

    outgoingByNodeId.set(edge.source, [...(outgoingByNodeId.get(edge.source) ?? []), edge]);
  }

  return outgoingByNodeId;
}

function getIncomingEdgesByNodeId(input: SimulationInput, activeNodeIds: Set<string>) {
  const incomingByNodeId = new Map<string, typeof input.edges>();

  for (const edge of input.edges) {
    if (!activeNodeIds.has(edge.source) || !activeNodeIds.has(edge.target)) {
      continue;
    }

    incomingByNodeId.set(edge.target, [...(incomingByNodeId.get(edge.target) ?? []), edge]);
  }

  return incomingByNodeId;
}

function getEntryNodes(
  nodes: SimulationInput['nodes'],
  incomingByNodeId: Map<string, SimulationInput['edges']>,
) {
  const clientNodes = nodes.filter((node) => node.data.type === 'client');

  if (clientNodes.length > 0) {
    return clientNodes;
  }

  return nodes.filter((node) => (incomingByNodeId.get(node.id) ?? []).length === 0);
}

function getExecutionOrder(nodes: SimulationInput['nodes']) {
  return [...nodes].sort((first, second) => {
    if (first.position.x === second.position.x) {
      return first.position.y - second.position.y;
    }

    return first.position.x - second.position.x;
  });
}

function distributeTraffic(params: {
  outgoingTraffic: number;
  outgoingEdges: SimulationInput['edges'];
  input: SimulationInput;
}) {
  const targetNodes = params.outgoingEdges
    .map((edge) => params.input.nodes.find((node) => node.id === edge.target))
    .filter((node) => node !== undefined);

  if (targetNodes.length === 0) {
    return new Map<string, number>();
  }

  if (params.input.traffic.strategy === 'weighted') {
    const totalCapacity = targetNodes.reduce((sum, node) => sum + node.data.profile.capacityPerSecond, 0);
    return new Map(
      targetNodes.map((node) => [
        node.id,
        totalCapacity > 0
          ? params.outgoingTraffic * (node.data.profile.capacityPerSecond / totalCapacity)
          : params.outgoingTraffic / targetNodes.length,
      ]),
    );
  }

  if (params.input.traffic.strategy === 'least-connections') {
    const totalHeadroom = targetNodes.reduce(
      (sum, node) => sum + Math.max(1, node.data.profile.capacityPerSecond - node.data.profile.baseLatencyMs),
      0,
    );
    return new Map(
      targetNodes.map((node) => [
        node.id,
        params.outgoingTraffic *
          (Math.max(1, node.data.profile.capacityPerSecond - node.data.profile.baseLatencyMs) / totalHeadroom),
      ]),
    );
  }

  if (params.input.traffic.strategy === 'random' && targetNodes.length > 1) {
    const heavyTarget = targetNodes[0];
    const remainingTargets = targetNodes.slice(1);
    const heavyShare = params.outgoingTraffic * 0.58;
    const lightShare = (params.outgoingTraffic - heavyShare) / remainingTargets.length;

    return new Map([
      [heavyTarget.id, heavyShare],
      ...remainingTargets.map((node) => [node.id, lightShare] as const),
    ]);
  }

  return new Map(
    targetNodes.map((node) => [node.id, params.outgoingTraffic / targetNodes.length]),
  );
}
