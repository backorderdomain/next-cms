"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { TagForm } from "@/components/admin/tag-form";
import { Plus, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface Tag {
  id: string;
  name: string;
  slug: string;
  articleCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch tags
  const fetchTags = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/tags");
      const result = await response.json();

      if (result.success) {
        setTags(result.data);
      } else {
        toast.error(result.message || "Gagal memuat tag");
      }
    } catch (error) {
      console.error("Error fetching tags:", error);
      toast.error("Gagal memuat tag");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  // Handle create new tag
  const handleCreate = () => {
    setSelectedTag(null);
    setIsDialogOpen(true);
  };

  // Handle edit tag
  const handleEdit = (tag: Tag) => {
    setSelectedTag(tag);
    setIsDialogOpen(true);
  };

  // Handle delete tag
  const handleDelete = async (tag: Tag) => {
    if (tag.articleCount > 0) {
      toast.error(
        `Tag tidak dapat dihapus karena masih memiliki ${tag.articleCount} artikel`
      );
      return;
    }

    if (!confirm(`Apakah Anda yakin ingin menghapus tag "${tag.name}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/tags/${tag.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Tag berhasil dihapus");
        fetchTags();
      } else {
        toast.error(result.message || "Gagal menghapus tag");
      }
    } catch (error) {
      console.error("Error deleting tag:", error);
      toast.error("Gagal menghapus tag");
    }
  };

  // Handle form submit
  const handleSubmit = async (data: { name: string; slug: string }) => {
    try {
      setIsSubmitting(true);

      const url = selectedTag ? `/api/tags/${selectedTag.id}` : "/api/tags";

      const method = selectedTag ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          selectedTag ? "Tag berhasil diperbarui" : "Tag berhasil dibuat"
        );
        setIsDialogOpen(false);
        fetchTags();
      } else {
        toast.error(result.message || "Gagal menyimpan tag");
      }
    } catch (error) {
      console.error("Error submitting tag:", error);
      toast.error("Gagal menyimpan tag");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tag</h1>
          <p className="text-muted-foreground mt-1">
            Kelola tag artikel di CMS Anda
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Tag
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Memuat tag...</p>
          </div>
        </div>
      ) : tags.length === 0 ? (
        <div className="flex items-center justify-center py-12 border-2 border-dashed rounded-lg">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              Belum ada tag. Tambahkan tag pertama Anda!
            </p>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Tag
            </Button>
          </div>
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead className="text-center">Jumlah Artikel</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell className="font-medium">{tag.name}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      {tag.slug}
                    </code>
                  </TableCell>
                  <TableCell className="text-center">
                    {tag.articleCount}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(tag)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(tag)}
                        disabled={tag.articleCount > 0}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedTag ? "Edit Tag" : "Tambah Tag Baru"}
            </DialogTitle>
            <DialogDescription>
              {selectedTag
                ? "Perbarui informasi tag di bawah ini."
                : "Buat tag baru untuk mengorganisir artikel Anda."}
            </DialogDescription>
          </DialogHeader>
          <TagForm
            tag={selectedTag}
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
