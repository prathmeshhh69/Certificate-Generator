
import React, { useState, useMemo } from 'react';
import JSZip from 'jszip';
import { TemplateUploader } from './components/TemplateUploader';
import { CSVUploader } from './components/CSVUploader';
import { CertificateCanvas } from './components/CertificateCanvas';
import { analyzeTemplate } from './services/geminiService';
import { generateCertificateBlob } from './utils/certificateGenerator';
import { Student, PlacementInfo } from './types';
import { 
  Download, 
  RefreshCw, 
  Users, 
  Settings2, 
  CheckCircle2, 
  ChevronRight,
  Trash2,
  FileImage
} from 'lucide-react';

const App: React.FC = () => {
  const [templateImage, setTemplateImage] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [placement, setPlacement] = useState<PlacementInfo>({
    x: 50,
    y: 50,
    fontSize: 5,
    color: '#000000',
    fontFamily: 'serif'
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);

  const handleTemplateUpload = async (base64: string) => {
    setTemplateImage(base64);
    setIsAnalyzing(true);
    setCurrentStep(2);
    try {
      const info = await analyzeTemplate(base64);
      setPlacement(info);
    } catch (error) {
      console.error("AI Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCSVUpload = (studentList: Student[]) => {
    setStudents(studentList);
    setCurrentStep(3);
  };

  const downloadAll = async () => {
    if (!templateImage || students.length === 0) return;
    
    setIsGenerating(true);
    setGenerationProgress(0);
    
    try {
      const zip = new JSZip();
      
      for (let i = 0; i < students.length; i++) {
        const student = students[i];
        const blob = await generateCertificateBlob(templateImage, student.name, placement);
        const fileName = `${student.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_certificate.png`;
        zip.file(fileName, blob);
        setGenerationProgress(Math.round(((i + 1) / students.length) * 100));
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = url;
      link.download = `certificates_batch_${new Date().getTime()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate zip:", error);
      alert("Something went wrong during generation. Please try again.");
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const reset = () => {
    setTemplateImage(null);
    setStudents([]);
    setCurrentStep(1);
  };

  const previewStudent = useMemo(() => students[0] || { id: 'preview', name: 'Recipient Name' }, [students]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileImage className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">CertiSmart <span className="text-blue-600">AI</span></h1>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            <StepIndicator step={1} current={currentStep} label="Template" />
            <ChevronRight className="w-4 h-4 text-gray-300" />
            <StepIndicator step={2} current={currentStep} label="Recipients" />
            <ChevronRight className="w-4 h-4 text-gray-300" />
            <StepIndicator step={3} current={currentStep} label="Generate" />
          </div>

          <button 
            onClick={reset}
            className="text-sm text-gray-500 hover:text-red-600 flex items-center space-x-1 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Configuration */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Step 1: Template */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm mr-2">1</span>
                Template
              </h2>
              {templateImage && <CheckCircle2 className="text-green-500 w-5 h-5" />}
            </div>
            {!templateImage ? (
              <TemplateUploader onUpload={handleTemplateUpload} />
            ) : (
              <div className="space-y-4">
                <div className="relative group rounded-lg overflow-hidden border">
                  <img src={templateImage} alt="Template Thumbnail" className="w-full h-32 object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => setTemplateImage(null)}
                      className="bg-white text-red-600 p-2 rounded-full shadow-lg"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Step 2: Recipients */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm mr-2">2</span>
                Recipients
              </h2>
              {students.length > 0 && <CheckCircle2 className="text-green-500 w-5 h-5" />}
            </div>
            {templateImage && students.length === 0 ? (
              <CSVUploader onUpload={handleCSVUpload} />
            ) : students.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Users className="text-gray-400 w-5 h-5" />
                    <span className="font-medium">{students.length} Students loaded</span>
                  </div>
                  <button onClick={() => setStudents([])} className="text-sm text-blue-600 font-medium">Change</button>
                </div>
                <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-1">
                  {students.slice(0, 10).map((s) => (
                    <div key={s.id} className="text-sm py-1 px-2 hover:bg-gray-50 rounded">{s.name}</div>
                  ))}
                  {students.length > 10 && <div className="text-xs text-gray-400 text-center py-1">+{students.length - 10} more</div>}
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center italic py-4">Upload template first</p>
            )}
          </section>

          {/* Configuration Controls */}
          {templateImage && (
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center mb-4">
                <Settings2 className="w-5 h-5 text-gray-500 mr-2" />
                <h2 className="text-lg font-semibold">Fine-tuning</h2>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Horizontal Position ({placement.x}%)</label>
                  <input 
                    type="range" min="0" max="100" value={placement.x} 
                    onChange={(e) => setPlacement(p => ({...p, x: Number(e.target.value)}))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Vertical Position ({placement.y}%)</label>
                  <input 
                    type="range" min="0" max="100" value={placement.y} 
                    onChange={(e) => setPlacement(p => ({...p, y: Number(e.target.value)}))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Size</label>
                    <input 
                      type="number" step="0.1" value={placement.fontSize} 
                      onChange={(e) => setPlacement(p => ({...p, fontSize: Number(e.target.value)}))}
                      className="w-full p-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Color</label>
                    <input 
                      type="color" value={placement.color} 
                      onChange={(e) => setPlacement(p => ({...p, color: e.target.value}))}
                      className="w-full h-10 p-1 border rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Font Style</label>
                  <select 
                    value={placement.fontFamily}
                    onChange={(e) => setPlacement(p => ({...p, fontFamily: e.target.value}))}
                    className="w-full p-2 border rounded-lg text-sm"
                  >
                    <option value="serif">Formal (Serif)</option>
                    <option value="sans-serif">Modern (Sans-Serif)</option>
                  </select>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Preview & Output */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex-grow min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Live Preview</h2>
              {isAnalyzing && (
                <div className="flex items-center space-x-2 text-blue-600 text-sm font-medium">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Analyzing layout...</span>
                </div>
              )}
            </div>

            <div className="flex-grow flex items-center justify-center bg-gray-100 rounded-2xl p-4 overflow-hidden relative">
              {templateImage ? (
                <div className="w-full max-w-2xl transform transition-transform duration-500 ease-out hover:scale-[1.02]">
                  <CertificateCanvas 
                    imageUrl={templateImage} 
                    name={previewStudent.name} 
                    placement={placement}
                  />
                </div>
              ) : (
                <div className="text-center space-y-4 max-w-sm">
                  <div className="bg-gray-200 w-20 h-20 rounded-full mx-auto flex items-center justify-center">
                    <FileImage className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-700">No template uploaded</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Upload your certificate design to see a live preview of the name placement and styling.
                  </p>
                </div>
              )}

              {/* Progress Overlay */}
              {isGenerating && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <div className="w-64 bg-gray-200 rounded-full h-2 mb-4 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-300 ease-out" 
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>
                  <p className="text-blue-600 font-bold text-lg animate-pulse">
                    Generating... {generationProgress}%
                  </p>
                  <p className="text-gray-500 text-sm mt-2">Bundling certificates into a ZIP file</p>
                </div>
              )}
            </div>

            {templateImage && (
              <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                  <strong className="text-gray-800">Note:</strong> Preview uses the first name from your list or a placeholder.
                </p>
                <button 
                  disabled={students.length === 0 || isGenerating}
                  onClick={downloadAll}
                  className={`px-8 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-lg transition-all ${
                    students.length > 0 
                      ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-blue-200' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isGenerating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                  <span>Generate {students.length || 0} Certificates</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Help */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <HelpCard 
              icon={<Users className="w-5 h-5 text-purple-600" />}
              title="Batch Processing"
              desc="Upload thousands of names in seconds via CSV."
            />
            <HelpCard 
              icon={<Settings2 className="w-5 h-5 text-orange-600" />}
              title="AI-Powered"
              desc="Gemini automatically detects the best spot for names."
            />
             <HelpCard 
              icon={<Download className="w-5 h-5 text-blue-600" />}
              title="High Res"
              desc="Output maintains the original resolution of your template."
            />
          </div>
        </div>
      </main>
    </div>
  );
};

const StepIndicator: React.FC<{step: number, current: number, label: string}> = ({step, current, label}) => (
  <div className={`flex items-center space-x-2 ${current === step ? 'text-blue-600' : 'text-gray-400'}`}>
    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${current === step ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
      {step}
    </div>
    <span className="text-sm font-medium">{label}</span>
  </div>
);

const HelpCard: React.FC<{icon: React.ReactNode, title: string, desc: string}> = ({icon, title, desc}) => (
  <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-start space-x-3">
    <div className="bg-gray-50 p-2 rounded-lg">{icon}</div>
    <div>
      <h4 className="text-sm font-bold">{title}</h4>
      <p className="text-xs text-gray-500 mt-1">{desc}</p>
    </div>
  </div>
);

export default App;
