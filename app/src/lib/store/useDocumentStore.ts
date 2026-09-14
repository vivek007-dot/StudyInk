import { create } from 'zustand';

export interface DocumentRecord {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  status: 'uploading' | 'ready' | 'processing' | 'failed';
  created_at: string;
  updated_at?: string;
  subject?: string;
  summary?: string;
}

interface DocumentState {
  documents: DocumentRecord[];
  isLoading: boolean;
  setDocuments: (docs: DocumentRecord[]) => void;
  addDocument: (doc: DocumentRecord) => void;
  updateDocumentStatus: (id: string, status: DocumentRecord['status']) => void;
  removeDocument: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documents: [],
  isLoading: true,
  setDocuments: (docs) => set({ documents: docs, isLoading: false }),
  addDocument: (doc) => set((state) => ({ documents: [doc, ...state.documents] })),
  updateDocumentStatus: (id, status) => set((state) => ({
    documents: state.documents.map(d => d.id === id ? { ...d, status } : d)
  })),
  removeDocument: (id) => set((state) => ({
    documents: state.documents.filter(d => d.id !== id)
  })),
  setLoading: (loading) => set({ isLoading: loading }),
}));
