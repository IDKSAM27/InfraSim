import type { TrafficProfile } from './types';

export const defaultTrafficProfile: TrafficProfile = {
  requestsPerSecond: 500,
  readPercent: 75,
  payloadKb: 24,
  cacheHitPercent: 60,
  strategy: 'round-robin',
};
