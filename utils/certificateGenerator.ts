
import { PlacementInfo } from "../types";

export const generateCertificateBlob = async (
  imageUrl: string,
  name: string,
  placement: PlacementInfo
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject("Could not get canvas context");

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
      
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject("Blob creation failed");
      }, 'image/png');
    };
    img.onerror = () => reject("Image load failed");
  });
};
