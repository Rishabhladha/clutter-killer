import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Network, BookOpen, Mic, FileText } from 'lucide-react';
import { ProcessedNote, NoteType } from '../types';
import { db } from '../services/storage';
import MindMap from './MindMap';
import Flashcards from './Flashcards';

const NoteDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState<ProcessedNote | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNote = async () => {
      if (!id) return;
      const found = await db.getById(id);
      if (found) {
        setNote(found);
      } else {
        navigate('/'); // Redirect if not found
      }
      setLoading(false);
    };
    fetchNote();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!note) return;
    if (window.confirm("Are you sure you want to delete this note?")) {
      await db.delete(note.id);
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (!note) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 pb-20">
      {/* Nav */}
      <div className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-md border-b border-gray-800 p-4 flex justify-between items-center">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>
        <div className="flex gap-2">
          <button 
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors text-sm"
          >
            <Trash2 size={18} /> Delete
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-8">
        
        {/* Header Section */}
        <header className="space-y-4">
          <div className="flex gap-3">
            <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider border border-accent/20">
              {note.category}
            </span>
            {note.tags.map(t => (
              <span key={t} className="px-2 py-1 rounded text-xs text-gray-500 border border-gray-800">#{t}</span>
            ))}
            {note.type === NoteType.AUDIO && (
              <span className="flex items-center gap-1 px-2 py-1 rounded text-xs text-blue-400 border border-blue-900/50 bg-blue-900/10">
                <Mic size={10} /> Voice Note
              </span>
            )}
             {note.type === NoteType.PDF && (
              <span className="flex items-center gap-1 px-2 py-1 rounded text-xs text-red-400 border border-red-900/50 bg-red-900/10">
                <FileText size={10} /> PDF
              </span>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">{note.title}</h1>
          
          {/* Audio Player */}
          {note.type === NoteType.AUDIO && note.audioBase64 && (
             <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                  <Mic size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Original Recording</p>
                  <audio controls src={note.audioBase64} className="w-full h-8" />
                </div>
             </div>
          )}

          <div className="p-6 bg-gray-900/60 rounded-xl border-l-4 border-accent shadow-sm backdrop-blur-sm">
            <h3 className="text-sm text-gray-400 font-semibold mb-2 uppercase tracking-widest">AI Summary</h3>
            <p className="text-lg leading-relaxed text-gray-300">{note.summary}</p>
          </div>
        </header>

        {/* Image Preview if exists */}
        {note.type === NoteType.IMAGE && note.imageBase64 && (
            <div className="rounded-xl overflow-hidden border border-gray-800 bg-gray-900">
              <img src={note.imageBase64} alt="Note Source" className="w-full max-h-[500px] object-contain" />
            </div>
        )}

         {/* PDF Preview if exists */}
        {note.type === NoteType.PDF && note.pdfBase64 && (
            <div className="rounded-xl overflow-hidden border border-gray-800 bg-gray-900 h-[600px]">
              <iframe src={note.pdfBase64} className="w-full h-full" title="PDF Viewer"></iframe>
            </div>
        )}

        {/* Tabs / Sections */}
        <div className="grid gap-8 lg:grid-cols-2">
          
          {/* Mind Map Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-lg border-b border-gray-800 pb-2">
              <Network size={22} className="text-blue-400" />
              <h2>Knowledge Graph</h2>
            </div>
            <MindMap data={note.mindmap} />
            <p className="text-xs text-gray-500">Auto-generated structural visualization of key concepts.</p>
          </div>

          {/* Flashcards Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-lg border-b border-gray-800 pb-2">
              <BookOpen size={22} className="text-green-400" />
              <h2>Study Deck</h2>
            </div>
            <div className="bg-gray-900/30 border border-gray-800 rounded-xl p-6 min-h-[400px] flex items-center justify-center">
              <Flashcards cards={note.flashcards} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default NoteDetail;