import { fetchFlashcardDecks } from '@/app/actions/flashcards';
import { fetchDocuments } from '@/app/actions/documents';
import { FlashcardsClient } from './flashcards-client';

export default async function FlashcardsPage() {
  const [decksRes, docsRes] = await Promise.all([
    fetchFlashcardDecks(),
    fetchDocuments(),
  ]);

  const decks = decksRes.decks || [];
  const documents = (docsRes.documents || []).filter(
    (d: any) => d.status === 'ready'
  );

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <FlashcardsClient initialDecks={decks} documents={documents} />
    </div>
  );
}
