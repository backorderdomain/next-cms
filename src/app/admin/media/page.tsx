"use client";

import React, { useState, useEffect } from "react";
import { Search, Upload, Trash2, Copy, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ImageUpload from "@/components/admin/image-upload";
import toast from "react-hot-toast";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";

interface Media {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  url: string;
  thumbnailUrl?: string | null;
  createdAt: string;
  uploader: {
    id: string;
    name: string;
    email: string;
  };
}

export default function MediaPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchMedia();
  }, [search]);

  const fetchMedia = async () => {
    try {
      setIsLoading(true);
      const url = new URL("/api/media", window.location.origin);
      if (search) {
        url.searchParams.set("search", search);
      }
      url.searchParams.set("limit", "50");

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error("Failed to fetch media");
      }

      const data = await response.json();
      setMedia(data.media);
    } catch (error) {
      console.error("Error fetching media:", error);
      toast.error("Failed to fetch media");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadComplete = (newMedia: Media) => {
    setMedia([newMedia, ...media]);
    setUploadDialogOpen(false);
    toast.success("File uploaded successfully");
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      const response = await fetch(`/api/media/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete media");
      }

      setMedia(media.filter((m) => m.id !== id));
      toast.success("Media deleted successfully");
      setDeleteDialogOpen(false);
      setSelectedMedia(null);
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error(error instanceof Error ? error.message : "Failed to delete media");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyUrl = (url: string) => {
    const fullUrl = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    toast.success("URL copied to clipboard");
  };

  const handleViewDetails = (mediaItem: Media) => {
    setSelectedMedia(mediaItem);
    setDetailsDialogOpen(true);
  };

  const handleDeleteClick = (mediaItem: Media) => {
    setSelectedMedia(mediaItem);
    setDeleteDialogOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Media Library</h1>
          <p className="text-muted-foreground">Manage your uploaded files</p>
        </div>
        <Button onClick={() => setUploadDialogOpen(true)}>
          <Upload className="h-4 w-4 mr-2" />
          Upload File
        </Button>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by filename..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Media Grid */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">
          Loading media...
        </div>
      ) : media.length === 0 ? (
        <div className="text-center py-12">
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No media files</h3>
          <p className="text-muted-foreground mb-4">
            {search
              ? "No files match your search"
              : "Upload your first file to get started"}
          </p>
          {!search && (
            <Button onClick={() => setUploadDialogOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload File
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {media.map((item) => (
            <div
              key={item.id}
              className="group relative border rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleViewDetails(item)}
            >
              {/* Thumbnail */}
              <div className="aspect-square bg-muted relative">
                {item.mimetype.startsWith("image/") ? (
                  <Image
                    src={item.thumbnailUrl || item.url}
                    alt={item.originalName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyUrl(item.url);
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(item);
                    }}
                    disabled={deletingId === item.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Info */}
              <div className="p-2 space-y-1">
                <p className="text-sm font-medium truncate">
                  {item.originalName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(item.size)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload File</DialogTitle>
            <DialogDescription>
              Upload images (JPG, PNG, GIF, WebP) or videos (MP4, WebM). Max size: 10MB.
            </DialogDescription>
          </DialogHeader>
          <ImageUpload onUploadComplete={handleUploadComplete} />
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>File Details</DialogTitle>
          </DialogHeader>
          {selectedMedia && (
            <div className="space-y-4">
              {/* Preview */}
              <div className="relative w-full h-64 bg-muted rounded-lg overflow-hidden">
                {selectedMedia.mimetype.startsWith("image/") ? (
                  <Image
                    src={selectedMedia.url}
                    alt={selectedMedia.originalName}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Upload className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Filename</label>
                  <p className="text-sm text-muted-foreground">
                    {selectedMedia.originalName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Size</label>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(selectedMedia.size)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Type</label>
                  <p className="text-sm text-muted-foreground">
                    {selectedMedia.mimetype}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Uploaded By</label>
                  <p className="text-sm text-muted-foreground">
                    {selectedMedia.uploader.name} ({selectedMedia.uploader.email})
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">Uploaded</label>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(selectedMedia.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium">URL</label>
                  <div className="flex gap-2">
                    <Input
                      value={`${window.location.origin}${selectedMedia.url}`}
                      readOnly
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => handleCopyUrl(selectedMedia.url)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => window.open(selectedMedia.url, "_blank")}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Full Size
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => {
                    setDetailsDialogOpen(false);
                    handleDeleteClick(selectedMedia);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete File</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedMedia?.originalName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deletingId !== null}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedMedia && handleDelete(selectedMedia.id)}
              disabled={deletingId !== null}
            >
              {deletingId ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
