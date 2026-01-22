
import React, { useEffect, useRef, useCallback } from 'react';
import { PlacementInfo } from '../types';

interface CertificateCanvasProps {
  imageUrl: string;
  name: string;
  placement: PlacementInfo;
  className?: string;
  onReady?: (canvas: HTMLCanvasElement) => void;
}

export const CertificateCanvas: React.FC<CertificateCanvasProps> = ({ 
  imageUrl, 
  name, 
  placement, 
  className,
  onReady
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw background template
      ctx.drawImage(img, 0, 0);

      // Text settings
      const fontSizePx = (placement.fontSize / 100) * canvas.height;
      const fontName = placement.fontFamily === 'serif' ? 'Playfair Display, serif' : 'Inter, sans-serif';
      ctx.font = `bold ${fontSizePx}px ${fontName}`;
      ctx.fillStyle = placement.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Position
      const x = (placement.x / 100) * canvas.width;
      const y = (placement.y / 100) * canvas.height;

      ctx.fillText(name, x, y);
      
      if (onReady) {
        onReady(canvas);
      }
    };
  }, [imageUrl, name, placement, onReady]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className={`relative overflow-hidden rounded-lg shadow-lg border ${className}`}>
      <canvas ref={canvasRef} className="w-full h-auto" />
    </div>
  );
};
