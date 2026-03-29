export type CheckInRequest = {
  qrToken: string;
  stationId: string;
  scannedAt: string;
};

export type CheckInResponse = {
  message: string;
  data: {
    id: string;
    attendeeId: string;
    stationId: string;
    scannedAt: string;
    processedAt: string;
    result: "SUCCESS";
  };
};

export type ScanResult = {
  qrToken: string;
  message: string;
  status: "success" | "error";
};