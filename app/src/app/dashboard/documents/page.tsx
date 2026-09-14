import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import Link from "next/link";
import { fetchDocuments } from "@/app/actions/documents";
import { DocumentsClient } from "./documents-client";

export default async function DocumentsPage() {
  const result = await fetchDocuments();
  const documents = result.documents || [];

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

      <DocumentsClient initialDocuments={documents} />
    </div>
  );
}
