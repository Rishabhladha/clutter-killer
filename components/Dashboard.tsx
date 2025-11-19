import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, 
  Search, 
  BrainCircuit, 
  Trash2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { ProcessedNote, NoteType } from '../types';
import { analyzeContent } from '../services/geminiService';
import { db } from '../services/storage';
import Ingest from './Ingest';
import AIChat from './AIChat';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<ProcessedNote[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    setIsLoading(true);
    const data = await db.getAll();
    setNotes(data);
    setIsLoading(false);
  };

  const handleSeedData = async () => {
    setIsSeeding(true);
    await db.seedDatabase();
    await loadNotes();
    setIsSeeding(false);
  };

  const handleProcess = async (content: string, type: NoteType, mediaBase64?: string) => {
    setIsProcessing(true);
    try {
      const result = await analyzeContent(content, type, mediaBase64);
      
      const newNote: ProcessedNote = {
        id: Date.now().toString(),
        createdAt: Date.now(),
        originalContent: content,
        type,
        imageBase64: type === NoteType.IMAGE ? mediaBase64 : undefined,
        audioBase64: type === NoteType.AUDIO ? mediaBase64 : undefined,
        pdfBase64: type === NoteType.PDF ? mediaBase64 : undefined,
        ...result
      };

      await db.add(newNote);
      await loadNotes(); // Refresh list
    } catch (error) {
      console.error(error);
      alert("Failed to process content. Please check your API Key.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this note?")) {
      await db.delete(id);
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-accent/20">
            <BrainCircuit className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Clutter Killer
            </h1>
            <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">AI Second Brain</p>
          </div>
        </div>
        
        {/* Search and AI Actions - Always Visible */}
        <div className="flex items-center gap-3 w-full md:w-auto animate-fade-in">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
            <input 
              type="text" 
              placeholder="Search your brain..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-sm rounded-full py-2.5 pl-10 pr-4 focus:border-accent outline-none text-gray-200 placeholder-gray-600 transition-all focus:ring-1 focus:ring-accent shadow-sm"
            />
          </div>
          <button 
            onClick={() => setShowAIChat(true)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-accent px-4 py-2.5 rounded-full text-sm font-medium transition-all border border-gray-700 hover:shadow-lg hover:shadow-accent/10"
          >
            <Sparkles size={16} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>

      {/* Ingest */}
      <Ingest onProcess={handleProcess} isProcessing={isProcessing} />

      {/* Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 opacity-50">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent mb-4"></div>
          <p className="text-sm text-gray-500">Loading your second brain...</p>
        </div>
      ) : notes.length === 0 ? (
        /* Empty State / Landing Page */
        <div className="flex flex-col items-center justify-center py-16 text-center animate-slide-up">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-accent/20 blur-3xl rounded-full"></div>
            <LayoutGrid size={64} className="relative text-gray-200" />
          </div>
          
          <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">Tame Your Mental Chaos</h2>
          <p className="text-gray-400 max-w-lg mb-8 text-lg leading-relaxed">
            Upload voice notes, PDFs, screenshots, or random text. 
            We automatically organize everything into <span className="text-accent">Mind Maps</span> and <span className="text-accent">Flashcards</span>.
          </p>

          <div className="flex gap-4">
            <button 
              onClick={() => document.querySelector('textarea')?.focus()}
              className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2"
            >
              Start Creating <ArrowRight size={18} />
            </button>
            <button 
              onClick={handleSeedData}
              disabled={isSeeding}
              className="bg-gray-800 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-700 transition-colors border border-gray-700 flex items-center gap-2"
            >
              {isSeeding ? (
                 <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
              ) : (
                 <Database size={18} />
              )}
              Load Demo Data
            </button>
          </div>
        </div>
      ) : (
        /* Note Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 animate-fade-in">
          {filteredNotes.map(note => (
            <div 
              key={note.id} 
              onClick={() => navigate(`/note/${note.id}`)}
              className="group bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-accent/50 hover:shadow-2xl hover:shadow-accent/5 transition-all cursor-pointer flex flex-col h-[280px] transform hover:-translate-y-1 relative overflow-hidden"
            >
              {/* Background decorative gradient */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-accent/5 to-transparent rounded-bl-full -mr-8 -mt-8 transition-all group-hover:from-accent/10" />

              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-gray-800 text-gray-300 uppercase tracking-wider border border-gray-700">
                  {note.category}
                </span>
                <span className="text-[10px] text-gray-600 font-mono">
                  {new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-gray-100 mb-3 line-clamp-2 group-hover:text-accent transition-colors relative z-10">
                {note.title}
              </h3>
              
              <p className="text-sm text-gray-400 line-clamp-3 mb-4 flex-1 leading-relaxed relative z-10">
                {note.summary}
              </p>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-800/50 relative z-10">
                <div className="flex gap-2 overflow-hidden">
                  {note.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-[10px] text-gray-500 bg-gray-800/80 px-2 py-1 rounded-md border border-gray-800">#{tag}</span>
                  ))}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => handleDelete(note.id, e)}
                    className="p-2 hover:bg-red-500/10 text-gray-600 hover:text-red-400 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAIChat && <AIChat notes={notes} onClose={() => setShowAIChat(false)} />}

      {/* Footer */}
      <div className="mt-auto pt-8 border-t border-gray-800 text-center text-gray-600 text-sm flex justify-center items-center gap-4">
        <span className="font-medium">Clutter Killer v1.0</span>
        <span className="w-1 h-1 bg-gray-700 rounded-full"></span>
        <button 
          onClick={() => navigate('/admin')}
          className="flex items-center gap-1.5 hover:text-accent transition-colors group"
        >
          <ShieldCheck size={14} className="group-hover:scale-110 transition-transform" />
          Admin
        </button>
      </div>
    </div>
  );
};

export default Dashboard;