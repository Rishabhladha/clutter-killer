import React, { useState } from 'react';
import { Flashcard } from '../types';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface FlashcardsProps {
  cards: Flashcard[];
}

const Flashcards: React.FC<FlashcardsProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!cards || cards.length === 0) return <div className="text-gray-500 italic">No flashcards generated.</div>;

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      <div 
        className="perspective-1000 w-full h-64 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full transition-all duration-500 transform preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-8 flex items-center justify-center shadow-xl">
            <div className="text-center">
              <p className="text-xs uppercase tracking-widest text-accent mb-4 font-bold">Question</p>
              <h3 className="text-xl font-medium text-white">{cards[currentIndex].front}</h3>
            </div>
            <div className="absolute bottom-4 right-4 text-gray-500 text-xs">Click to flip</div>
          </div>

          {/* Back */}
          <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-indigo-900 to-gray-900 border border-indigo-500/30 rounded-2xl p-8 flex items-center justify-center shadow-xl rotate-y-180">
            <div className="text-center">
              <p className="text-xs uppercase tracking-widest text-indigo-400 mb-4 font-bold">Answer</p>
              <p className="text-lg text-white leading-relaxed">{cards[currentIndex].back}</p>
            </div>
          </div>

        </div>
      </div>

      <div className="flex items-center justify-between w-full mt-6 px-4">
        <button onClick={handlePrev} className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={24} />
        </button>
        <span className="text-sm text-gray-400 font-medium">
          {currentIndex + 1} / {cards.length}
        </span>
        <button onClick={handleNext} className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
          <ChevronRight size={24} />
        </button>
      </div>
      
      {/* CSS for 3D Flip included in standard Tailwind utilities usually needs custom plugin or arbitrary values, 
          adding inline styles for safety if Tailwind standard doesn't cover rotate-y-180/preserve-3d completely without config.
      */}
      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .perspective-1000 { perspective: 1000px; }
      `}</style>
    </div>
  );
};

export default Flashcards;