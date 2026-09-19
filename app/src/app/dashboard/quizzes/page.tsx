import { fetchQuizzes } from '@/app/actions/quizzes';
import { fetchDocuments } from '@/app/actions/documents';
import { QuizzesClient } from './quizzes-client';

export default async function QuizzesPage() {
  const [quizzesRes, docsRes] = await Promise.all([
    fetchQuizzes(),
    fetchDocuments(),
  ]);

  const quizzes = quizzesRes.quizzes || [];
  const documents = (docsRes.documents || []).filter(
    (d: any) => d.status === 'ready'
  );

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <QuizzesClient initialQuizzes={quizzes} documents={documents} />
    </div>
  );
}
