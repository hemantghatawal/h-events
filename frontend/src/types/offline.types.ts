export type ScanStatus = "PENDING" | "SUCCESS" | "DUPLICATE" | "INVALID" | "NOT_CONFIRMED";

export interface OfflineScan {
  id: string;
  qrToken: string;
  scannedAt: string;
  status: ScanStatus;
}