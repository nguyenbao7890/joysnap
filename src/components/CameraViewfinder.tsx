import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, Sparkles, Check, RotateCcw, X } from 'lucide-react';
import { Language } from '../data/gameData';

interface CameraViewfinderProps {
  lang: Language;
  sampleImage?: string;
  sampleLabel?: string;
  onPhotoConfirmed: (dataUrl: string) => void;
  onShutterSound?: () => void;
  compact?: boolean;
}

export const CameraViewfinder: React.FC<CameraViewfinderProps> = ({
  lang,
  sampleImage = '/objects/desk.webp',
  sampleLabel,
  onPhotoConfirmed,
  onShutterSound,
  compact = false,
}) => {
  const [mode, setMode] = useState<'idle' | 'camera' | 'scanning' | 'preview'>('idle');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  const triggerScanAndConfirm = (url: string) => {
    onShutterSound?.();
    setFlash(true);
    setPhotoUrl(url);
    setMode('scanning');
    setTimeout(() => setFlash(false), 320);
    setTimeout(() => {
      setMode('preview');
    }, 950);
  };

  const handleOpenCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'vi'
          ? 'Thiết bị chưa cấp quyền máy ảnh. Em có thể tải ảnh lên hoặc dùng ảnh mẫu nhé!'
          : 'Camera unavailable on this device. You can upload a photo or try a sample snapshot!'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setMode('camera');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        lang === 'vi'
          ? 'Không mở được máy ảnh trực tiếp. Em hãy nhấn "Tải ảnh lên" hoặc "Chụp thử mẫu" nhé!'
          : 'Could not open webcam. Please click "Upload photo" or "Try sample photo"!'
      );
    }
  };

  const handleCaptureVideo = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      stopStream();
      triggerScanAndConfirm(dataUrl);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        triggerScanAndConfirm(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSampleSnap = () => {
    triggerScanAndConfirm(sampleImage);
  };

  const handleReset = () => {
    stopStream();
    setPhotoUrl(null);
    setCameraError(null);
    setMode('idle');
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border-2 border-[#E6D9BE] bg-gradient-to-b from-amber-50/70 to-sky-50/70 ${
        compact ? 'min-h-[260px] sm:aspect-[4/3] max-h-80' : 'min-h-[300px] sm:min-h-[360px]'
      }`}
    >
      {/* 4 signature yellow corner brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 z-20 h-9 w-9 rounded-tl-xl border-t-[5px] border-l-[5px] border-yellow-400"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 z-20 h-9 w-9 rounded-tr-xl border-t-[5px] border-r-[5px] border-yellow-400"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 z-20 h-9 w-9 rounded-bl-xl border-b-[5px] border-l-[5px] border-yellow-400"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-4 z-20 h-9 w-9 rounded-br-xl border-r-[5px] border-b-[5px] border-yellow-400"
      />

      {flash && (
        <div
          className="pointer-events-none absolute inset-0 z-30 bg-white"
          style={{ animation: 'joy-flash 320ms ease-out forwards' }}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {mode === 'idle' && (
        <div className="flex h-full min-h-[260px] sm:min-h-[320px] w-full flex-col items-center justify-center gap-4 px-5 py-7 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 text-sky-500 shadow-sm">
            <Camera className="size-8" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenCamera}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-orange-600 bg-gradient-to-b from-orange-400 to-orange-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_5px_0_#C2410C] transition-all hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_#C2410C] sm:text-base"
            >
              <Camera className="size-5" />
              <span>{lang === 'vi' ? 'Mở máy ảnh' : 'Open camera'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-sky-600 bg-gradient-to-b from-sky-400 to-sky-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_5px_0_#0284C7] transition-all hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_#0284C7] sm:text-base"
            >
              <Upload className="size-5" />
              <span>{lang === 'vi' ? 'Tải ảnh lên' : 'Upload photo'}</span>
            </button>
          </div>

          {cameraError && (
            <div className="mt-1 max-w-sm space-y-2 rounded-2xl border border-amber-200 bg-white/90 p-3 text-xs font-semibold text-amber-950">
              <p>{cameraError}</p>
              <button
                type="button"
                onClick={handleSampleSnap}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400 bg-yellow-300 px-3 py-1.5 text-xs font-extrabold text-slate-900 hover:bg-yellow-400"
              >
                <Sparkles className="size-3.5" />
                <span>
                  {lang === 'vi'
                    ? `Chụp thử ảnh mẫu${sampleLabel ? ` (${sampleLabel})` : ''}`
                    : `Try sample photo${sampleLabel ? ` (${sampleLabel})` : ''}`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'camera' && (
        <div className="relative flex h-full min-h-[280px] flex-col items-center justify-between bg-slate-950">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full max-h-80 w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-4 z-20 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow"
            >
              <X className="size-4" />
              <span>{lang === 'vi' ? 'Đóng' : 'Cancel'}</span>
            </button>
            <button
              type="button"
              onClick={handleCaptureVideo}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-4 border-white bg-orange-500 px-6 py-2.5 text-sm font-black text-white shadow-lg hover:bg-orange-400"
            >
              <Camera className="size-5" />
              <span>{lang === 'vi' ? 'Chụp ngay!' : 'Snap!'}</span>
            </button>
          </div>
        </div>
      )}

      {mode === 'scanning' && photoUrl && (
        <div className="relative flex h-full min-h-[280px] flex-col items-center justify-center bg-slate-900/90 p-6">
          <img
            src={photoUrl}
            alt=""
            className="max-h-56 rounded-2xl border-2 border-white/80 bg-white object-contain p-2 shadow-lg"
          />
          <div
            className="pointer-events-none absolute inset-x-6 top-6 h-1.5 rounded-full bg-gradient-to-r from-transparent via-yellow-300 to-transparent shadow-[0_0_14px_#FDE047]"
            style={{ animation: 'joy-scan 900ms ease-in-out infinite alternate' }}
          />
          <p className="mt-3 rounded-full bg-sky-500 px-4 py-1 text-xs font-extrabold text-white">
            {lang === 'vi' ? 'Anh Joy đang quan sát ảnh của em...' : 'Joy is examining your photo...'}
          </p>
        </div>
      )}

      {mode === 'preview' && photoUrl && (
        <div
          className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 p-5"
          style={{ animation: 'joy-photo-reveal 320ms ease-out forwards' }}
        >
          <div className="rounded-2xl border-2 border-amber-200 bg-white p-3 shadow-md">
            <img src={photoUrl} alt="Captured" className="h-40 w-48 object-contain sm:h-44 sm:w-56" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 shadow-[0_3px_0_#CBD5E1] hover:bg-slate-50"
            >
              <RotateCcw className="size-4" />
              <span>{lang === 'vi' ? 'Chụp lại' : 'Retake'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const confirmed = photoUrl;
                setMode('idle');
                setPhotoUrl(null);
                onPhotoConfirmed(confirmed);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-emerald-600 bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white shadow-[0_4px_0_#047857] hover:bg-emerald-400 active:translate-y-[2px]"
            >
              <Check className="size-4" />
              <span>{lang === 'vi' ? 'Gửi cho Anh Joy!' : 'Send to Joy!'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
