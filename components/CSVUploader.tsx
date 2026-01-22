
import React, { useRef } from 'react';
import { FileText } from 'lucide-react';
import { Student } from '../types';

interface CSVUploaderProps {
  onUpload: (students: Student[]) => void;
}

export const CSVUploader: React.FC<CSVUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const rows = text.split(/\r?\n/);
        
        const students: Student[] = rows
          .map((row, index) => {
            if (!row.trim()) return null;

            // Robust split that handles commas inside quotes (e.g. "Doe, John",email@test.com)
            // It splits by comma only if it's followed by an even number of quotes.
            const columns = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            
            // We only want the first column (the name)
            let name = columns[0].trim();
            
            // Remove surrounding double or single quotes
            name = name.replace(/^["']|["']$/g, '').trim();
            
            // Skip empty rows or header rows commonly found in student lists
            const lowerName = name.toLowerCase();
            if (!name || lowerName === 'name' || lowerName === 'fullname' || lowerName === 'student name') {
              return null;
            }

            return { id: `student-${index}-${Date.now()}`, name };
          })
          .filter((s): s is Student => s !== null);
        
        onUpload(students);
      };
      reader.readAsText(file);
    }
    // Reset input value so same file can be uploaded again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-green-500 hover:bg-green-50 transition-all group"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".csv,.txt" 
        className="hidden" 
      />
      <div className="bg-green-100 p-4 rounded-full mb-4 group-hover:bg-green-200 transition-colors">
        <FileText className="w-8 h-8 text-green-600" />
      </div>
      <h3 className="text-lg font-semibold mb-1">Upload Student List</h3>
      <p className="text-gray-500 text-sm text-center px-4">
        Upload a CSV. If it contains emails, we'll automatically extract <strong>names only</strong> from the first column.
      </p>
    </div>
  );
};
