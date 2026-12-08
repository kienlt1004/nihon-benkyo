import React, { useRef, useState } from "react";
import { Eraser, Eye, EyeOff } from "lucide-react";
import { UnifiedKanjiItem } from "./kanjiTypes";

interface KanjiWritingCanvasProps {
  targetChar: string;
  onSelectTargetChar: (char: string) => void;
  quickItems: readonly UnifiedKanjiItem[];
}

export function KanjiWritingCanvas({
  targetChar,
  onSelectTargetChar,
  quickItems,
}: KanjiWritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showUnderlay, setShowUnderlay] = useState(true);

  const getCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    const { x, y } = getCoordinates(e, canvas);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e, canvas);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Bảng tập viết chữ Hán
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Luyện nét bút theo ô vuông chữ điền
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={showUnderlay}
              onClick={() => setShowUnderlay(!showUnderlay)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                showUnderlay
                  ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              {showUnderlay ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
              <span>{showUnderlay ? "Nét mờ: Bật" : "Nét mờ: Tắt"}</span>
            </button>

            <button
              type="button"
              onClick={clearCanvas}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Eraser size={14} aria-hidden="true" />
              <span>Xóa bảng</span>
            </button>
          </div>
        </div>

        <div className="relative w-full max-w-[340px] h-[340px] mx-auto bg-slate-50 dark:bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 overflow-hidden select-none">
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-full h-[1px] bg-indigo-200/70" />
            <div className="absolute h-full w-[1px] bg-indigo-200/70" />
          </div>

          {showUnderlay && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-300/70 select-none">
              <span className="text-[220px] font-bold leading-none">{targetChar}</span>
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={340}
            height={340}
            aria-label={`Khung tập viết chữ ${targetChar}`}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="absolute inset-0 cursor-crosshair touch-none"
          />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
            Chọn chữ để luyện viết:
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {quickItems.slice(0, 25).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Tập viết chữ ${item.displayChar}`}
                onClick={() => {
                  onSelectTargetChar(item.displayChar);
                  clearCanvas();
                }}
                className={`w-11 h-11 rounded-xl text-lg font-bold shrink-0 border transition-colors cursor-pointer ${
                  targetChar === item.displayChar
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                }`}
              >
                {item.displayChar}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
