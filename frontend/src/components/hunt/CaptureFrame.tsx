import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, X, ImageIcon, Zap, ArrowRight, Crop as CropIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

type Props = {
  onCapture: (file: File | string) => void;
};

const TIPS = [
  "Center the product in the frame",
  "Increase lighting — too dim",
  "Hold steady · auto-focusing",
  "Looking great — tap to hunt",
];

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop({ unit: "%", width: 90 }, aspect, mediaWidth, mediaHeight),
    mediaWidth,
    mediaHeight,
  );
}

export function CaptureFrame({ onCapture }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [mode, setMode] = useState<"choose" | "camera" | "preview">("choose");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  // Cycle tips while camera is open
  useEffect(() => {
    if (mode !== "camera") return;
    const id = setInterval(() => setTipIndex(i => (i + 1) % TIPS.length), 1800);
    return () => clearInterval(id);
  }, [mode]);

  // Camera lifecycle
  useEffect(() => {
    if (mode !== "camera") return;
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch {
        setCameraError("Camera unavailable. Please upload a photo instead.");
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, [mode]);

  const handleFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setIsCropping(false);
    setCompletedCrop(null);
    setMode("preview");
  }, []);

  const handleSnap = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setPreviewUrl(dataUrl);
    setIsCropping(false);
    setCompletedCrop(null);
    setMode("preview");
  }, []);

  const getCroppedImg = async (image: HTMLImageElement, c: Crop): Promise<string> => {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = c.width * scaleX;
    canvas.height = c.height * scaleY;
    const ctx = canvas.getContext("2d");

    if (!ctx) return previewUrl!;

    ctx.drawImage(
      image,
      c.x * scaleX,
      c.y * scaleY,
      c.width * scaleX,
      c.height * scaleY,
      0,
      0,
      c.width * scaleX,
      c.height * scaleY,
    );
    return canvas.toDataURL("image/jpeg");
  };

  const handleHunt = async () => {
    if (!previewUrl) return;
    if (isCropping && completedCrop && completedCrop.width > 0 && imgRef.current) {
      const croppedUrl = await getCroppedImg(imgRef.current, completedCrop);
      onCapture(croppedUrl);
    } else {
      onCapture(previewUrl);
    }
  };

  const reset = () => {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setMode("choose");
    setCameraError(null);
    setIsCropping(false);
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, 1));
  }

  return (
    <div className="vh-card-elevated p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 vh-noise" aria-hidden />

      <div className="relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-background border border-hairline">
        <AnimatePresence mode="wait">
          {mode === "choose" && (
            <motion.div
              key="choose"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 grid place-items-center vh-grid-bg"
            >
              <div className="text-center max-w-md px-6">
                <div className="inline-flex items-center gap-2 vh-glass rounded-full px-3 py-1 mb-5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  <span className="font-mono text-[10px] uppercase tracking-widest">Ready to hunt</span>
                </div>
                <h3 className="vh-display text-3xl sm:text-4xl mb-2">
                  Point. Shoot. <em className="text-muted-foreground">Find.</em>
                </h3>
                <p className="text-sm text-muted-foreground mb-7">
                  Snap a product or upload a photo. We'll identify it and find it across the web.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    size="lg"
                    onClick={() => setMode("camera")}
                    className="rounded-full bg-foreground text-background hover:bg-foreground/90"
                  >
                    <Camera className="h-4 w-4" /> Take photo
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => fileRef.current?.click()}
                    className="rounded-full border-hairline bg-surface hover:bg-surface-elevated"
                  >
                    <Upload className="h-4 w-4" /> Upload image
                  </Button>
                </div>
                <p className="mt-6 font-mono text-[10px] text-muted-foreground">
                  JPEG, PNG, WebP or Screenshots · max 10MB
                </p>
              </div>
            </motion.div>
          )}

          {mode === "camera" && (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />

              {/* Framing reticle */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-8 sm:inset-16 border border-accent/60 rounded-2xl">
                  {(["top-left", "top-right", "bottom-left", "bottom-right"] as const).map(c => (
                    <span
                      key={c}
                      className={`absolute h-5 w-5 border-accent ${
                        c === "top-left" ? "top-0 left-0 border-t-2 border-l-2 rounded-tl-2xl" :
                        c === "top-right" ? "top-0 right-0 border-t-2 border-r-2 rounded-tr-2xl" :
                        c === "bottom-left" ? "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-2xl" :
                        "bottom-0 right-0 border-b-2 border-r-2 rounded-br-2xl"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Tip ticker */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tipIndex}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.3 }}
                    className="vh-glass rounded-full px-3 py-1.5 font-mono text-[11px] flex items-center gap-2"
                  >
                    <Zap className="h-3 w-3 text-accent" />
                    {TIPS[tipIndex]}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Controls */}
              <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-6">
                <button
                  onClick={reset}
                  aria-label="Cancel"
                  className="h-11 w-11 grid place-items-center vh-glass rounded-full text-foreground/80 hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
                <button
                  onClick={handleSnap}
                  aria-label="Capture"
                  className="h-16 w-16 rounded-full bg-foreground/95 grid place-items-center ring-4 ring-foreground/20 hover:ring-foreground/30 transition"
                >
                  <span className="h-12 w-12 rounded-full border-2 border-background" />
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  aria-label="Upload instead"
                  className="h-11 w-11 grid place-items-center vh-glass rounded-full text-foreground/80 hover:text-foreground"
                >
                  <ImageIcon className="h-5 w-5" />
                </button>
              </div>

              {cameraError && (
                <div className="absolute inset-0 grid place-items-center bg-background/85 backdrop-blur p-6">
                  <div className="text-center max-w-sm">
                    <p className="text-sm text-muted-foreground mb-4">{cameraError}</p>
                    <Button onClick={() => fileRef.current?.click()} className="rounded-full bg-foreground text-background hover:bg-foreground/90">
                      <Upload className="h-4 w-4" /> Upload image
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {mode === "preview" && previewUrl && (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-black/90"
            >
              {isCropping ? (
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                >
                  <img
                    ref={imgRef}
                    src={previewUrl}
                    alt="Captured"
                    onLoad={onImageLoad}
                    className="max-h-full max-w-full object-contain"
                  />
                </ReactCrop>
              ) : (
                <img src={previewUrl} alt="Captured" className="h-full w-full object-contain" />
              )}
              
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 pointer-events-auto">
                <button
                  onClick={reset}
                  className="vh-glass rounded-full px-4 py-2 text-sm hover:bg-surface-elevated transition"
                >
                  Retake
                </button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setIsCropping(!isCropping)}
                    className="rounded-full bg-surface hover:bg-surface-elevated group"
                  >
                    <CropIcon className="h-4 w-4" />
                    {isCropping ? "Done Crop" : "Crop Image"}
                  </Button>
                  <Button
                    onClick={handleHunt}
                    size="lg"
                    className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 group"
                  >
                    Start hunt
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
