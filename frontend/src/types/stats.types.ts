export interface TierStats {
    tier: string;
    count: number;
}

export interface StationStats {
    stationId: string;
    stationName: string;
    count: number;
}

export interface StatsResponse {
  totalCheckedIn: number;
  totalConfirmed: number;
  perTier: TierStats[];
  perStation: StationStats[];
  checkInRate: number;
}