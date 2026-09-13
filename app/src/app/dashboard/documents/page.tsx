import { FileCard } from "@/components/ui/file-card";
import { Button } from "@/components/ui/button";
import { Upload, Search, Filter } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";

export default function DocumentsPage() {
  const documents = [
    { title: "Cellular Respiration", type: "pdf", date: "2h ago", size: "1.2 MB", status: "ready" },
    { title: "History 204 Midterm Review", type: "docx", date: "Yesterday", size: "45 KB", status: "ready" },
    { title: "Lecture 4 Slides", type: "pptx", date: "2 days ago", size: "4.5 MB", status: "ready" },
    { title: "Essay Draft V2", type: "txt", date: "1 week ago", size: "12 KB", status: "ready" },
    { title: "Photosynthesis Diagram", type: "image", date: "2 weeks ago", size: "2.1 MB", status: "ready" },
    { title: "Biology Chapter 3", type: "pdf", date: "Just now", size: "3.4 MB", status: "processing" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">My Documents</h1>
          <p className="text-muted-foreground mt-1">Manage and organize your study materials.</p>
        </div>
        <Link href="/dashboard/documents/upload">
          <Button className="rounded-xl shadow-sm hover:shadow-md transition-all gap-2">
            <Upload className="w-4 h-4" /> Upload New
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search documents by name or content..." 
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <Button variant="outline" className="rounded-xl gap-2">
          <Filter className="w-4 h-4" /> Filter
        </Button>
      </div>

      {documents.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {documents.map((doc, i) => (
            <FileCard 
              key={i} 
              title={doc.title} 
              type={doc.type as any} 
              date={doc.date} 
              size={doc.size} 
              status={doc.status as any}
            />
          ))}
        </div>
      ) : (
        <EmptyState 
          title="No documents yet" 
          description="Upload your first PDF, Word doc, or PowerPoint to start studying with AI."
          action={<Link href="/dashboard/documents/upload"><Button>Upload Material</Button></Link>}
        />
      )}
    </div>
  );
}
