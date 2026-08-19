import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../services/audioEngine';

interface AudioVisualizerProps {
  isPlaying: boolean;
  color?: string;
  mode?: 'bars' | 'wave' | 'compact';
  height?: number;
  className?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  color = '#1DB954',
  mode = 'bars',
  height = 40,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localPhase = 0;

    const render = () => {
      if (!canvas) return;
      const width = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, width, h);

      if (!isPlaying) {
        // Flat dormant line or subtle ambient idle wave
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.moveTo(0, h / 2);
        ctx.lineTo(width, h / 2);
        ctx.stroke();
        animationFrameId.current = requestAnimationFrame(render);
        return;
      }

      if (mode === 'wave') {
        const waveData = audioEngine.getWaveformData();
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        const sliceWidth = width / waveData.length;
        let x = 0;

        for (let i = 0; i < waveData.length; i++) {
          const v = waveData[i] / 128.0;
          const y = (v * h) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.lineTo(width, h / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (mode === 'compact') {
        // 12 mini dancing bars
        const freqData = audioEngine.getAnalyserData();
        const barCount = 16;
        const barWidth = Math.max(2, (width / barCount) - 2);
        
        for (let i = 0; i < barCount; i++) {
          const dataIndex = Math.floor((i / barCount) * (freqData.length / 2));
          let val = freqData[dataIndex] || 0;
          
          // Add rhythmic organic micro-bounce if synth is running
          val = Math.max(15, val + Math.sin(localPhase + i * 0.4) * 20);
          const barHeight = Math.max(4, (val / 255) * h);
          const x = i * (barWidth + 2);
          const y = h - barHeight;

          // Gradient fill
          const grad = ctx.createLinearGradient(0, y, 0, h);
          grad.addColorStop(0, color);
          grad.addColorStop(1, 'rgba(255,255,255,0.2)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 2);
          ctx.fill();
        }
      } else {
        // Full frequency spectrum bars
        const freqData = audioEngine.getAnalyserData();
        const barCount = 48;
        const barWidth = Math.max(2, (width / barCount) - 2);

        for (let i = 0; i < barCount; i++) {
          const dataIndex = Math.floor((i / barCount) * (freqData.length * 0.7));
          let val = freqData[dataIndex] || 0;
          val = Math.max(10, val + Math.sin(localPhase + i * 0.3) * 15);
          
          const barHeight = Math.max(3, (val / 255) * h);
          const x = i * (barWidth + 2);
          const y = h - barHeight;

          const grad = ctx.createLinearGradient(0, y, 0, h);
          grad.addColorStop(0, color);
          grad.addColorStop(0.7, 'rgba(162, 56, 255, 0.8)');
          grad.addColorStop(1, 'rgba(0, 229, 255, 0.3)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
          ctx.fill();
        }
      }

      localPhase += 0.15;
      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, color, mode, height]);

  return (
    <div className={`relative overflow-hidden flex items-center justify-center ${className}`}>
      <canvas
        ref={canvasRef}
        width={mode === 'compact' ? 80 : 360}
        height={height}
        className="w-full h-full block"
      />
    </div>
  );
};
