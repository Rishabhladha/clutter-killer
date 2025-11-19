import { ProcessedNote, NoteType } from '../types';

const STORAGE_KEY = 'clutter-killer-notes';

// Simulate network latency for realism to mimic real database interactions
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const db = {
  async getAll(): Promise<ProcessedNote[]> {
    await delay(300);
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  },

  async getById(id: string): Promise<ProcessedNote | undefined> {
    await delay(200);
    const notes = await this.getAll();
    return notes.find(n => n.id === id);
  },

  async add(note: ProcessedNote): Promise<void> {
    await delay(500); // Simulating DB write
    const notes = await this.getAll();
    const updated = [note, ...notes];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  async delete(id: string): Promise<void> {
    await delay(300);
    const notes = await this.getAll();
    const updated = notes.filter(n => n.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  // Admin specific operations
  async getStats() {
    await delay(200);
    const notes = await this.getAll();
    const categories = new Set(notes.map(n => n.category)).size;
    const totalTags = notes.reduce((acc, n) => acc + n.tags.length, 0);
    // Estimate size in KB
    const size = (JSON.stringify(notes).length / 1024).toFixed(2);
    
    return {
      totalNotes: notes.length,
      categories,
      totalTags,
      storageUsed: `${size} KB`
    };
  },

  async clearAll(): Promise<void> {
    await delay(500);
    localStorage.removeItem(STORAGE_KEY);
  },

  // Production Demo Data Seeder
  async seedDatabase(): Promise<void> {
    await delay(800);
    const demoNotes: ProcessedNote[] = [
      {
        id: "demo-1",
        createdAt: Date.now(),
        type: NoteType.TEXT,
        title: "The Future of Generative AI",
        originalContent: "Generative AI is shifting from simple chatbots to agentic workflows...",
        summary: "Generative AI is evolving from passive chatbots into autonomous agents capable of executing complex multi-step workflows. Key trends include multimodal capabilities and reduced latency.",
        category: "Technology",
        tags: ["AI", "Future", "LLM", "Tech"],
        mindmap: {
          name: "Generative AI",
          children: [
            { name: "Agents", children: [{ name: "Autonomous" }, { name: "Workflows" }] },
            { name: "Multimodal", children: [{ name: "Vision" }, { name: "Audio" }] }
          ]
        },
        flashcards: [
          { front: "What is Agentic AI?", back: "AI that can autonomously perform multi-step tasks to achieve a goal." },
          { front: "What is Multimodal AI?", back: "AI capable of processing and generating multiple types of media (text, image, audio)." }
        ]
      },
      {
        id: "demo-2",
        createdAt: Date.now() - 100000,
        type: NoteType.AUDIO,
        title: "Product Launch Brainstorm",
        originalContent: "[Audio Transcription Simulation] We need to focus on the user onboarding flow...",
        summary: "Team discussion regarding the Q3 product launch. Priority is fixing the user onboarding drop-off rate by simplifying the sign-up form.",
        category: "Work",
        tags: ["Meeting", "Strategy", "Q3"],
        mindmap: {
          name: "Launch Strategy",
          children: [
            { name: "Onboarding", children: [{ name: "Simplify Form" }, { name: "Tutorial" }] },
            { name: "Marketing", children: [{ name: "Email Campaign" }, { name: "Social Ads" }] }
          ]
        },
        flashcards: [
          { front: "Main Q3 Priority?", back: "Fixing user onboarding drop-off." },
          { front: "Proposed Solution?", back: "Simplify the sign-up form." }
        ]
      },
      {
        id: "demo-3",
        createdAt: Date.now() - 200000,
        type: NoteType.LINK,
        title: "Healthy Sourdough Guide",
        originalContent: "https://example.com/sourdough",
        summary: "A comprehensive guide to baking sourdough bread. Requires maintaining a starter, long fermentation times, and high hydration dough.",
        category: "Lifestyle",
        tags: ["Cooking", "Bread", "Hobby"],
        mindmap: {
          name: "Sourdough",
          children: [
            { name: "Ingredients", children: [{ name: "Flour" }, { name: "Water" }, { name: "Salt" }] },
            { name: "Process", children: [{ name: "Ferment" }, { name: "Fold" }, { name: "Bake" }] }
          ]
        },
        flashcards: [
          { front: "What is hydration?", back: "The ratio of water to flour in the dough." },
          { front: "Why ferment?", back: "To develop flavor and gluten structure." }
        ]
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoNotes));
  }
};