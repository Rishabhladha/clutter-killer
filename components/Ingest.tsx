import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Type, Loader2, X, Mic, Square, Play, FileText } from 'lucide-react';
import { NoteType } from '../types';

interface IngestProps {
  onProcess: (content: string, type: NoteType, mediaBase64?: string) => Promise<void>;
  isProcessing: boolean;
}

const Ingest: React.FC<IngestProps> = ({ onProcess, isProcessing }) => {
  const [activeTab, setActiveTab] = useState<NoteType>(NoteType.TEXT);
  const [textInput, setTextInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Audio State
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTabChange = (tab: NoteType) => {
    if (isProcessing) return;
    
    // Clear all previous states when switching tabs
    setActiveTab(tab);
    setTextInput("");
    setFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    
    // Stop audio if running
    if (isRecording) {
      stopRecording();
    }
    clearAudio();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      if (activeTab === NoteType.IMAGE) {
        // Create preview for images
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
      } else if (activeTab === NoteType.PDF) {
        // For PDF we just need the file, no visual preview
        setImagePreview(null);
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const clearAudio = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (isProcessing) return;

    if (activeTab === NoteType.TEXT && !textInput.trim()) return;
    if (activeTab === NoteType.IMAGE && !file) return;
    if (activeTab === NoteType.PDF && !file) return;
    if (activeTab === NoteType.LINK && !textInput.trim()) return;
    if (activeTab === NoteType.AUDIO && !audioBlob) return;

    try {
      if (activeTab === NoteType.IMAGE && file) {
        const base64 = await fileToBase64(file);
        await onProcess(file.name, NoteType.IMAGE, base64);
      } else if (activeTab === NoteType.PDF && file) {
        const base64 = await fileToBase64(file);
        await onProcess(file.name, NoteType.PDF, base64);
      } else if (activeTab === NoteType.AUDIO && audioBlob) {
        const base64Audio = await blobToBase64(audioBlob);
        await onProcess("", NoteType.AUDIO, base64Audio);
      } else {
        await onProcess(textInput, activeTab);
      }
      
      // Reset
      setTextInput("");
      setFile(null);
      setImagePreview(null);
      clearAudio();
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (e) {
      console.error(e);
    }
  };

  const clearFile = () => {
    setFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-850 rounded-2xl shadow-2xl border border-gray-800 overflow-hidden mb-8">
      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-gray-900/50 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => handleTabChange(NoteType.TEXT)}
          className={`flex-1 py-4 min-w-[80px] flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === NoteType.TEXT ? 'text-accent bg-gray-800/50' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <Type size={18} /> <span className="hidden sm:inline">Text</span>
        </button>
        <button
          onClick={() => handleTabChange(NoteType.AUDIO)}
          className={`flex-1 py-4 min-w-[80px] flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === NoteType.AUDIO ? 'text-accent bg-gray-800/50' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <Mic size={18} /> <span className="hidden sm:inline">Voice</span>
        </button>
        <button
          onClick={() => handleTabChange(NoteType.IMAGE)}
          className={`flex-1 py-4 min-w-[80px] flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === NoteType.IMAGE ? 'text-accent bg-gray-800/50' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <Upload size={18} /> <span className="hidden sm:inline">Image</span>
        </button>
        <button
          onClick={() => handleTabChange(NoteType.PDF)}
          className={`flex-1 py-4 min-w-[80px] flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === NoteType.PDF ? 'text-accent bg-gray-800/50' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <FileText size={18} /> <span className="hidden sm:inline">PDF</span>
        </button>
        <button
          onClick={() => handleTabChange(NoteType.LINK)}
          className={`flex-1 py-4 min-w-[80px] flex items-center justify-center gap-2 text-sm font-medium transition-colors ${activeTab === NoteType.LINK ? 'text-accent bg-gray-800/50' : 'text-gray-400 hover:text-gray-200'}`}
        >
          <LinkIcon size={18} /> <span className="hidden sm:inline">Link</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="p-6">
        {activeTab === NoteType.TEXT && (
          <textarea
            className="w-full h-32 bg-gray-900 text-white p-4 rounded-xl border border-gray-700 focus:border-accent focus:ring-1 focus:ring-accent outline-none resize-none placeholder-gray-600 transition-all"
            placeholder="Paste your thoughts, meeting notes, or random ideas here..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
          />
        )}

        {activeTab === NoteType.LINK && (
          <div className="flex flex-col gap-2">
            <input
              type="text"
              className="w-full bg-gray-900 text-white p-4 rounded-xl border border-gray-700 focus:border-accent focus:ring-1 focus:ring-accent outline-none placeholder-gray-600"
              placeholder="https://example.com/article..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <p className="text-xs text-gray-500 ml-1">The AI will attempt to visit or extract context from the link URL structure and metadata.</p>
          </div>
        )}

        {(activeTab === NoteType.IMAGE || activeTab === NoteType.PDF) && (
          <div className="flex flex-col items-center justify-center w-full">
            {!file ? (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-700 border-dashed rounded-xl cursor-pointer bg-gray-900/50 hover:bg-gray-800 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {activeTab === NoteType.PDF ? <FileText className="w-8 h-8 mb-3 text-gray-400" /> : <Upload className="w-8 h-8 mb-3 text-gray-400" />}
                  <p className="text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-xs text-gray-600">
                    {activeTab === NoteType.PDF ? "PDF Documents" : "PNG, JPG or Screenshot"}
                  </p>
                </div>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  className="hidden" 
                  accept={activeTab === NoteType.PDF ? "application/pdf" : "image/*"}
                  onChange={handleFileChange}
                />
              </label>
            ) : (
              <div className="w-full relative bg-gray-900 rounded-xl border border-gray-700 p-4 flex items-center gap-4">
                 {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="h-16 w-16 object-cover rounded-lg border border-gray-600" />
                 ) : (
                  <div className="h-16 w-16 rounded-lg border border-gray-600 bg-gray-800 flex items-center justify-center">
                    <FileText className="text-gray-400" />
                  </div>
                 )}
                 <div className="flex-1 overflow-hidden">
                   <p className="text-sm text-white truncate">{file.name}</p>
                   <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                 </div>
                 <button 
                  onClick={clearFile}
                  className="p-2 hover:bg-red-900/30 text-gray-400 hover:text-red-400 rounded-full transition-colors"
                 >
                   <X size={20} />
                 </button>
              </div>
            )}
          </div>
        )}

        {activeTab === NoteType.AUDIO && (
           <div className="flex flex-col items-center justify-center w-full h-32 bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              {!audioUrl ? (
                <div className="flex flex-col items-center gap-3">
                  {isRecording ? (
                    <>
                      <div className="flex items-center gap-4">
                         <span className="animate-pulse text-red-500 text-lg font-mono">{formatTime(recordingTime)}</span>
                         <div className="flex gap-1">
                            <span className="w-1 h-4 bg-red-500 animate-pulse"></span>
                            <span className="w-1 h-6 bg-red-500 animate-pulse delay-75"></span>
                            <span className="w-1 h-3 bg-red-500 animate-pulse delay-150"></span>
                            <span className="w-1 h-5 bg-red-500 animate-pulse delay-100"></span>
                         </div>
                      </div>
                      <button 
                        onClick={stopRecording}
                        className="flex items-center gap-2 bg-red-500/10 text-red-500 px-6 py-2 rounded-full hover:bg-red-500/20 transition-colors border border-red-500/50"
                      >
                        <Square size={18} fill="currentColor" /> Stop
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={startRecording}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center border-2 border-accent/50 group-hover:scale-110 transition-transform cursor-pointer shadow-lg shadow-accent/20">
                        <Mic size={24} className="text-accent" />
                      </div>
                      <span className="text-sm text-gray-400 group-hover:text-white transition-colors">Click to Record</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-full flex items-center gap-4 px-4">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <Play size={16} className="text-accent ml-1" />
                  </div>
                  <div className="flex-1">
                     <audio src={audioUrl} controls className="w-full h-8 opacity-80" />
                  </div>
                  <button 
                    onClick={clearAudio}
                    className="p-2 hover:bg-red-900/30 text-gray-400 hover:text-red-400 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              )}
           </div>
        )}

        {/* Action Bar */}
        <div className="flex justify-end mt-4">
          <button
            onClick={handleSubmit}
            disabled={
              isProcessing || 
              (activeTab === NoteType.IMAGE && !file) || 
              (activeTab === NoteType.PDF && !file) || 
              (activeTab === NoteType.AUDIO && !audioBlob) ||
              (activeTab === NoteType.TEXT && !textInput) ||
              (activeTab === NoteType.LINK && !textInput)
            }
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-lg
              ${isProcessing 
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                : 'bg-accent hover:bg-accent-hover text-white hover:shadow-accent/20 hover:-translate-y-0.5'
              }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Analyzing...
              </>
            ) : (
              <>
                Declutter <span className="opacity-70">→</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Ingest;