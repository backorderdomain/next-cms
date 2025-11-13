"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import slugify from "slugify";

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface TagFormProps {
  tag?: Tag | null;
  onSubmit: (data: { name: string; slug: string }) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TagForm({
  tag,
  onSubmit,
  onCancel,
  isLoading = false,
}: TagFormProps) {
  const [name, setName] = useState(tag?.name || "");
  const [slug, setSlug] = useState(tag?.slug || "");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Auto-generate slug from name
  useEffect(() => {
    if (!isSlugManuallyEdited && name) {
      const generatedSlug = slugify(name, { lower: true, strict: true });
      setSlug(generatedSlug);
    }
  }, [name, isSlugManuallyEdited]);

  const handleSlugChange = (value: string) => {
    setSlug(value);
    setIsSlugManuallyEdited(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !slug.trim()) {
      return;
    }

    await onSubmit({
      name: name.trim(),
      slug: slug.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">
          Nama Tag <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Masukkan nama tag"
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">
          Slug <span className="text-red-500">*</span>
        </Label>
        <Input
          id="slug"
          value={slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          placeholder="slug-tag"
          required
          disabled={isLoading}
        />
        <p className="text-xs text-muted-foreground">
          URL-friendly version dari nama. Otomatis dibuat dari nama, tapi bisa diedit.
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Menyimpan..." : tag ? "Update" : "Buat Tag"}
        </Button>
      </div>
    </form>
  );
}
