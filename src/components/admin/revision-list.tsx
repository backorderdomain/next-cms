"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RotateCcw, FileText, Loader2 } from "lucide-react";

interface Revision {
  id: string;
  title: string;
  content: string;
  excerpt?: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
}

interface RevisionListProps {
  articleId: string;
}

export default function RevisionList({ articleId }: RevisionListProps) {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState(false);
  const [selectedRevision, setSelectedRevision] = useState<Revision | null>(null);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchRevisions();
  }, [articleId]);

  const fetchRevisions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/articles/${articleId}/revisions`);
      if (!response.ok) {
        throw new Error("Failed to fetch revisions");
      }
      const data = await response.json();
      setRevisions(data);
    } catch (error) {
      console.error("Error fetching revisions:", error);
      toast.error("Failed to load revisions");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async (revisionId: string) => {
    setIsRestoring(true);
    try {
      const response = await fetch(`/api/articles/${articleId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revisionId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to restore revision");
      }

      toast.success("Article restored successfully");
      setRestoreDialogOpen(false);
      setSelectedRevision(null);

      // Refresh the page to show updated content
      window.location.reload();
    } catch (error) {
      console.error("Error restoring revision:", error);
      toast.error(error instanceof Error ? error.message : "Failed to restore revision");
    } finally {
      setIsRestoring(false);
    }
  };

  const openRestoreDialog = (revision: Revision) => {
    setSelectedRevision(revision);
    setRestoreDialogOpen(true);
  };

  const openViewDialog = (revision: Revision) => {
    setSelectedRevision(revision);
    setViewDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Revision History</h3>
        <p className="text-sm text-muted-foreground">
          View and restore previous versions of this article
        </p>
      </div>

      {revisions.length === 0 ? (
        <div className="border rounded-lg p-8 text-center">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No revisions found</p>
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {revisions.map((revision, index) => (
                <TableRow key={revision.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {format(new Date(revision.createdAt), "MMM d, yyyy")}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(revision.createdAt), "h:mm a")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {revision.title}
                      {index === 0 && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                          Current
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{revision.author.name}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openViewDialog(revision)}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      {index !== 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openRestoreDialog(revision)}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Restore
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* View Revision Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Revision Preview</DialogTitle>
            <DialogDescription>
              {selectedRevision &&
                `Created by ${selectedRevision.author.name} on ${format(new Date(selectedRevision.createdAt), "MMM d, yyyy 'at' h:mm a")}`}
            </DialogDescription>
          </DialogHeader>
          {selectedRevision && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-lg mb-2">Title</h4>
                <p>{selectedRevision.title}</p>
              </div>
              {selectedRevision.excerpt && (
                <div>
                  <h4 className="font-semibold text-lg mb-2">Excerpt</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedRevision.excerpt}
                  </p>
                </div>
              )}
              <div>
                <h4 className="font-semibold text-lg mb-2">Content</h4>
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: selectedRevision.content }}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setViewDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Confirmation Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore Revision</DialogTitle>
            <DialogDescription>
              Are you sure you want to restore this revision? This will replace the
              current article content with the selected revision. A new revision will
              be created for this action.
            </DialogDescription>
          </DialogHeader>
          {selectedRevision && (
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <p className="font-medium">{selectedRevision.title}</p>
              <p className="text-sm text-muted-foreground">
                Created by {selectedRevision.author.name} on{" "}
                {format(new Date(selectedRevision.createdAt), "MMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRestoreDialogOpen(false)}
              disabled={isRestoring}
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                selectedRevision && handleRestore(selectedRevision.id)
              }
              disabled={isRestoring}
            >
              {isRestoring ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Restoring...
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Restore
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
