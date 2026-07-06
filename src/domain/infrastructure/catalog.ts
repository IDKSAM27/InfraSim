import type { InfrastructureCatalogItem } from './types';

export const infrastructureCatalog: InfrastructureCatalogItem[] = [
  {
    type: 'client',
    label: 'Clients',
    description: 'Users, browsers, mobile apps, or automated callers.',
    category: 'entry',
    defaultProfile: {
      capacityPerSecond: 1000,
      baseLatencyMs: 15,
      failureRatePercent: 0,
    },
  },
  {
    type: 'api-gateway',
    label: 'API Gateway',
    description: 'Terminates public traffic and applies routing or auth checks.',
    category: 'traffic',
    defaultProfile: {
      capacityPerSecond: 1200,
      baseLatencyMs: 12,
      failureRatePercent: 0.2,
    },
  },
  {
    type: 'load-balancer',
    label: 'Load Balancer',
    description: 'Distributes traffic across healthy upstream services.',
    category: 'traffic',
    defaultProfile: {
      capacityPerSecond: 2000,
      baseLatencyMs: 8,
      failureRatePercent: 0.1,
    },
  },
  {
    type: 'app-server',
    label: 'App Server',
    description: 'Runs application logic and handles synchronous requests.',
    category: 'compute',
    defaultProfile: {
      capacityPerSecond: 350,
      baseLatencyMs: 45,
      failureRatePercent: 0.6,
    },
  },
  {
    type: 'cache',
    label: 'Redis Cache',
    description: 'Serves hot reads quickly and reduces database load.',
    category: 'data',
    defaultProfile: {
      capacityPerSecond: 1500,
      baseLatencyMs: 6,
      failureRatePercent: 0.3,
    },
  },
  {
    type: 'database',
    label: 'Database',
    description: 'Stores durable state and is usually the hardest bottleneck.',
    category: 'data',
    defaultProfile: {
      capacityPerSecond: 220,
      baseLatencyMs: 70,
      failureRatePercent: 0.8,
    },
  },
  {
    type: 'queue',
    label: 'Message Queue',
    description: 'Buffers work when bursts exceed worker capacity.',
    category: 'async',
    defaultProfile: {
      capacityPerSecond: 900,
      baseLatencyMs: 20,
      failureRatePercent: 0.3,
    },
  },
  {
    type: 'worker',
    label: 'Worker',
    description: 'Processes queued background jobs outside the request path.',
    category: 'async',
    defaultProfile: {
      capacityPerSecond: 180,
      baseLatencyMs: 95,
      failureRatePercent: 0.7,
    },
  },
  {
    type: 'monitoring',
    label: 'Monitoring',
    description: 'Collects metrics and reveals saturation or failure.',
    category: 'observability',
    defaultProfile: {
      capacityPerSecond: 1000,
      baseLatencyMs: 10,
      failureRatePercent: 0.1,
    },
  },
];

export function getCatalogItem(type: InfrastructureCatalogItem['type']) {
  return infrastructureCatalog.find((item) => item.type === type);
}

