import type { Product } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQRScanner } from "@/qr-code/useQRScanner";
import { Keyboard, Scan, X } from "lucide-react";
import { useRef, useState } from "react";

interface BarcodeScannerProps {
  open: boolean;
  onClose: () => void;
  onProductFound: (product: Product) => void;
  onProductNotFound: (barcode: string) => void;
  products: Product[];
}

export function BarcodeScanner({
  open,
  onClose,
  onProductFound,
  onProductNotFound,
  products,
}: BarcodeScannerProps) {
  const [manualBarcode, setManualBarcode] = useState("");
  const [mode, setMode] = useState<"camera" | "manual">("camera");
  const [lastScanned, setLastScanned] = useState("");
  const lastScannedRef = useRef("");

  const {
    videoRef,
    canvasRef,
    isActive,
    error,
    isLoading,
    canStartScanning,
    qrResults,
    startScanning,
    stopScanning,
  } = useQRScanner({
    facingMode: "environment",
    scanInterval: 150,
    maxResults: 5,
  });

  // Handle QR results
  const lastResult = qrResults[0];
  if (lastResult && lastResult.data !== lastScannedRef.current) {
    lastScannedRef.current = lastResult.data;
    setLastScanned(lastResult.data);
    processBarcode(lastResult.data);
  }

  function processBarcode(code: string) {
    const numCode = code.replace(/\D/g, "");
    if (!numCode) return;
    const found = products.find((p) => String(p.barcode) === numCode);
    if (found) {
      onProductFound(found);
      onClose();
    } else {
      onProductNotFound(numCode);
    }
  }

  function handleManualSubmit() {
    if (!manualBarcode.trim()) return;
    processBarcode(manualBarcode.trim());
    setManualBarcode("");
  }

  function handleClose() {
    stopScanning();
    lastScannedRef.current = "";
    setLastScanned("");
    setManualBarcode("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="scanner.dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5 text-primary" />
            Barcode Scanner
          </DialogTitle>
        </DialogHeader>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-4">
          <Button
            variant={mode === "camera" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("camera")}
            className="flex-1"
            data-ocid="scanner.camera.tab"
          >
            <Scan className="h-4 w-4 mr-1" /> Camera
          </Button>
          <Button
            variant={mode === "manual" ? "default" : "outline"}
            size="sm"
            onClick={() => setMode("manual")}
            className="flex-1"
            data-ocid="scanner.manual.tab"
          >
            <Keyboard className="h-4 w-4 mr-1" /> Manual
          </Button>
        </div>

        {mode === "camera" ? (
          <div className="space-y-3">
            {/* Camera preview */}
            <div
              className="relative bg-black rounded-lg overflow-hidden"
              style={{ minHeight: 240, aspectRatio: "4/3" }}
            >
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                autoPlay
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Scan overlay */}
              {isActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-32 border-2 border-primary rounded-lg relative">
                    <span className="absolute -top-0.5 -left-0.5 w-4 h-4 border-t-2 border-l-2 border-primary rounded-tl" />
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 border-t-2 border-r-2 border-primary rounded-tr" />
                    <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 border-b-2 border-l-2 border-primary rounded-bl" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 border-b-2 border-r-2 border-primary rounded-br" />
                  </div>
                </div>
              )}

              {!isActive && !isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Button
                    onClick={startScanning}
                    disabled={!canStartScanning}
                    data-ocid="scanner.start.button"
                  >
                    Start Camera
                  </Button>
                </div>
              )}

              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-sm">Starting camera...</div>
                </div>
              )}
            </div>

            {error && (
              <p
                className="text-sm text-destructive"
                data-ocid="scanner.error_state"
              >
                Error: {error.message}
              </p>
            )}

            {lastScanned && (
              <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                <Badge variant="outline">Last scanned:</Badge>
                <span className="text-sm font-mono">{lastScanned}</span>
              </div>
            )}

            {isActive && (
              <Button
                variant="outline"
                onClick={stopScanning}
                className="w-full"
                data-ocid="scanner.stop.button"
              >
                <X className="h-4 w-4 mr-1" /> Stop Scanning
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Enter Barcode Manually</Label>
              <div className="flex gap-2">
                <Input
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="Enter barcode number..."
                  onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
                  className="font-mono"
                  data-ocid="scanner.manual.input"
                  autoFocus
                />
                <Button
                  onClick={handleManualSubmit}
                  disabled={!manualBarcode.trim()}
                  data-ocid="scanner.manual.submit_button"
                >
                  Search
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Type the barcode number and press Enter or click Search
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
