
export interface MediaRef {
  
  id: string;
  
  kind: string;
  title?: string | null;
  
  url?: string | null;
  
  expiresAtEpochSeconds?: number | null;
  
  provider?: string | null;
}
