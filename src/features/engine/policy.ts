import { ENGINE_DEFAULT_THREADS } from './constants';
import type { EngineLimit } from './uci';



export interface EnginePolicy {
  
  limit: EngineLimit;
  
  multiPv: number;
  
  hashMb: number;
  
  threads: number;
}


export const VERDICT_POLICY: EnginePolicy = {
  limit: { depth: 18 },
  multiPv: 1,
  hashMb: 16,
  
  threads: ENGINE_DEFAULT_THREADS,
};


export const GUESS_DEPTH = 18;


export const GUESS_POLICY: EnginePolicy = {
  limit: { depth: GUESS_DEPTH },
  multiPv: 1,
  hashMb: 16,
  threads: ENGINE_DEFAULT_THREADS,
};


export interface AnalysisPolicySource {
  movetimeMs: number;
  multiPv: number;
  hashMb: number;
  
  threads?: number;
}


export function analysisPolicy(source: AnalysisPolicySource): EnginePolicy {
  return {
    limit: { movetime: source.movetimeMs },
    multiPv: source.multiPv,
    hashMb: source.hashMb,
    threads: source.threads ?? ENGINE_DEFAULT_THREADS,
  };
}


export function depthOf(policy: EnginePolicy): number | null {
  return 'depth' in policy.limit ? policy.limit.depth : null;
}


export function policyKey(policy: EnginePolicy): string {
  const limit = 'depth' in policy.limit ? `d${policy.limit.depth}` : `t${policy.limit.movetime}`;
  return `${limit}|p${policy.multiPv}|h${policy.hashMb}|t${policy.threads}`;
}
