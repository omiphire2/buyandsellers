"use client";

import React, { useEffect, useRef, useState } from "react";

export interface FaceScanResult {
  signature: number[];
  snapshotDataUrl: string;
  diffScore?: number;
  matched: boolean;
}

interface FaceScanModalProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  referenceSignature?: number[] | null;
  maxAllowedDiff?: number;
  onVerified: (result: FaceScanResult) => void;
  onClose: () => void;
}

function extractFaceSignature(video: HTMLVideoElement): {
  signature: number[];
  snapshotDataUrl: string;
} {
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;

  const snapCanvas = document.createElement("canvas");
  snapCanvas.width = vw;
  snapCanvas.height = vh;
  const snapCtx = snapCanvas.getContext("2d");
  if (snapCtx) {
    snapCtx.save();
    snapCtx.translate(vw, 0);
    snapCtx.scale(-1, 1);
    snapCtx.drawImage(video, 0, 0, vw, vh);
    snapCtx.restore();
  }
  const snapshotDataUrl = snapCanvas.toDataURL("image/jpeg", 0.85);

  const cropW = Math.floor(vw * 0.45);
  const cropH = Math.floor(vh * 0.6);
  const cropX = Math.floor((vw - cropW) / 2);
  const cropY = Math.max(0, Math.floor((vh - cropH) * 0.42));

  const gridSize = 16;
  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = gridSize;
  smallCanvas.height = gridSize;
  const sCtx = smallCanvas.getContext("2d");
  if (!sCtx) {
    throw new Error("Could not initialize image processing canvas.");
  }

  sCtx.save();
  sCtx.translate(gridSize, 0);
  sCtx.scale(-1, 1);
  sCtx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, gridSize, gridSize);
  sCtx.restore();

  const imgData = sCtx.getImageData(0, 0, gridSize, gridSize).data;
  const rawLuma: number[] = [];
  for (let i = 0; i < imgData.length; i += 4) {
    const y = (0.299 * imgData[i] + 0.587 * imgData[i + 1] + 0.114 * imgData[i + 2]) / 255;
    rawLuma.push(y);
  }

  const mean = rawLuma.reduce((acc, v) => acc + v, 0) / rawLuma.length;
  const variance =
    rawLuma.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / rawLuma.length;
  const std = Math.sqrt(variance) || 1;

  const signature = rawLuma.map((v) => Number(((v - mean) / std).toFixed(4)));
  return { signature, snapshotDataUrl };
}

function computeSignatureDiff(a: number[], b: number[]): number {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 999;
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += Math.abs(a[i] - b[i]);
  }
  return sum / a.length;
}

export default function FaceScanModal({
  open,
  title = "Seller Face Verification",
  subtitle = "Center your face inside the oval frame and capture to verify your identity.",
  referenceSignature = null,
  maxAllowedDiff = 0.42,
  onVerified,
  onClose,
}: FaceScanModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [startingCamera, setStartingCamera] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setErrorMsg(null);
    setStartingCamera(true);

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access requires HTTPS or localhost in a supported browser.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStartingCamera(false);
      } catch (err: unknown) {
        if (!cancelled) {
          setStartingCamera(false);
          setErrorMsg((err as Error)?.message || "Could not start camera. Check browser camera permissions.");
        }
      }
    })();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  function handleCapture() {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      setErrorMsg("Camera is still initializing. Try again in a moment.");
      return;
    }

    setScanning(true);
    setErrorMsg(null);

    try {
      const { signature, snapshotDataUrl } = extractFaceSignature(video);

      if (referenceSignature && referenceSignature.length > 0) {
        const diffScore = computeSignatureDiff(signature, referenceSignature);
        const matched = diffScore <= maxAllowedDiff;
        setScanning(false);

        if (!matched) {
          setErrorMsg(
            `Face check did not match your registered profile (difference ${diffScore.toFixed(2)} > ${maxAllowedDiff}). Payout or account updates are blocked.`
          );
          return;
        }

        onVerified({ signature, snapshotDataUrl, diffScore, matched: true });
        return;
      }

      setScanning(false);
      onVerified({ signature, snapshotDataUrl, matched: true });
    } catch (err: unknown) {
      setScanning(false);
      setErrorMsg((err as Error)?.message || "Failed to capture face scan.");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-neutral-900">{title}</h3>
            <p className="text-xs text-neutral-600 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
          >
            Cancel
          </button>
        </div>

        <div className="relative overflow-hidden rounded-xl bg-neutral-950 aspect-[4/3] flex items-center justify-center">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover scale-x-[-1]"
          />
          <div className="pointer-events-none absolute inset-y-6 inset-x-16 rounded-full border-2 border-dashed border-emerald-400/80" />
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Close
          </button>
          <button
            type="button"
            disabled={startingCamera || scanning}
            onClick={handleCapture}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {startingCamera
              ? "Starting Camera..."
              : scanning
              ? "Verifying..."
              : referenceSignature
              ? "Scan Face & Confirm Change"
              : "Capture Face Scan"}
          </button>
        </div>
      </div>
    </div>
  );
}
