import { fetchNotes } from "@/app/actions/notes";
import { NotesClient } from "./notes-client";

export default async function NotesPage() {
  const { notes, error } = await fetchNotes();

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {error ? (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl">
          Failed to load notes: {error}
        </div>
      ) : (
        <NotesClient initialNotes={notes || []} />
      )}
    </div>
  );
}
