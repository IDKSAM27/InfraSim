export type InfrastructureNodeType =
  | 'client'
  | 'api-gateway'
  | 'load-balancer'
  | 'app-server'
  | 'cache'
  | 'database'
  | 'queue'
  | 'worker'
  | 'monitoring';

export type LoadBalancingStrategy =
  | 'round-robin'
  | 'least-connections'
  | 'weighted'
  | 'random';

export type InfrastructureCategory =
  | 'entry'
  | 'traffic'
  | 'compute'
  | 'data'
  | 'async'
  | 'observability';

export type ServiceRuntimeProfile = {
  capacityPerSecond: number;
  baseLatencyMs: number;
  failureRatePercent: number;
};

export type InfrastructureCatalogItem = {
  type: InfrastructureNodeType;
  label: string;
  description: string;
  category: InfrastructureCategory;
  defaultProfile: ServiceRuntimeProfile;
};

export type InfrastructureNodeData = {
  label: string;
  type: InfrastructureNodeType;
  profile: ServiceRuntimeProfile;
};

export type TrafficProfile = {
  requestsPerSecond: number;
  readPercent: number;
  payloadKb: number;
  cacheHitPercent: number;
  strategy: LoadBalancingStrategy;
};

