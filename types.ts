import * as d3 from 'd3';

export enum NoteType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  LINK = 'LINK',
  AUDIO = 'AUDIO',
  PDF = 'PDF'
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface MindMapNode {
  name: string;
  children?: MindMapNode[];
}

export interface ProcessedNote {
  id: string;
  createdAt: number;
  originalContent: string;
  type: NoteType;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  mindmap: MindMapNode;
  flashcards: Flashcard[];
  imageBase64?: string; // Optional, for image notes
  audioBase64?: string; // Optional, for audio notes
  pdfBase64?: string; // Optional, for PDF notes
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  NOTE_DETAIL = 'NOTE_DETAIL',
  CHAT = 'CHAT'
}

// D3 Types
export interface D3Node extends d3.HierarchyNode<MindMapNode> {
  x: number;
  y: number;
}

export interface D3Link extends d3.HierarchyLink<MindMapNode> {
  source: D3Node;
  target: D3Node;
}