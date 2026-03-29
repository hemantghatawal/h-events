import { useState } from "react";
import { checkInApi } from "../api/checkin.api";
import type { ScanResult } from "../types/checkin.types";
import { getErrorMessage } from "../utils/error.util";

export const useCheckIn = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState<"success" | "error" | "">("");
    const [recent, setRecent] = useState<ScanResult[]>([]);

    const handleCheckIn = async (qrToken: string, stationId: string): Promise<"success" | "error"> => {
        setLoading(true);

        try {
            const res = await checkInApi({
                qrToken,
                stationId,
                scannedAt: new Date().toISOString()
            });

            setMessage(res.message);
            setStatus("success");
            updateRecent(qrToken, res.message, "success");
            return "success";

        } catch (err: unknown) {
            const msg = getErrorMessage(err);
            setMessage(msg);
            setStatus("error");
            updateRecent(qrToken, msg, "error");
            return "error";
        } finally {
            setLoading(false);
        }
    };

    const updateRecent = (
        qrToken: string,
        message: string,
        status: "success" | "error"
    ) => {
        setRecent((prev) => [
            { qrToken, message, status },
            ...prev.slice(0, 4)
        ]);
    };

    return {
        loading,
        message,
        status,
        recent,
        handleCheckIn
    };
};