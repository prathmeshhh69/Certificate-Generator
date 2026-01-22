
import React, { useRef } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface TemplateUploaderProps {
  onUpload: (base64: string) => void;
}

export const TemplateUploader: React.FC<TemplateUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      <div className="bg-blue-100 p-4 rounded-full mb-4 group-hover:bg-blue-200 transition-colors">
        <ImageIcon className="w-8 h-8 text-blue-600" />
      </div>
      <h3 className="text-lg font-semibold mb-1">Upload Template</h3>
      <p className="text-gray-500 text-sm text-center">Click to browse or drag and drop your certificate image (PNG, JPG)</p>
    </div>
  );
};
