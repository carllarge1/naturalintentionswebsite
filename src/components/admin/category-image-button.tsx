"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { setCategoryImageAction } from "@/lib/actions/admin-site-images";

/** Upload / clear a category tile photo from the admin categories list. */
export function CategoryImageButton({
  categoryId,
  name,
  currentUrl,
}: {
  categoryId: string;
  name: string;
  currentUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(storagePath: string) {
    const fd = new FormData();
    fd.set("id", categoryId);
    fd.set("storage_path", storagePath);
    await setCategoryImageAction(fd);
    router.refresh();
  }

  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image larger than 5 MB.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `categories/${categoryId}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw new Error(upErr.message);
      await save(path);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-cream-dark">
        {currentUrl ? (
          <Image src={currentUrl} alt={name} fill sizes="56px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            <ImageIcon className="h-4 w-4 opacity-50" />
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => onFile(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        aria-label={`${currentUrl ? "Replace" : "Upload"} photo for ${name}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-forest hover:border-sage/60 hover:bg-sage/10 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        {currentUrl ? "Replace" : "Photo"}
      </button>
      {currentUrl && (
        <button
          type="button"
          onClick={() => {
            setBusy(true);
            save("").finally(() => setBusy(false));
          }}
          disabled={busy}
          aria-label={`Remove photo for ${name}`}
          className="rounded-full p-1.5 text-muted hover:bg-brown/5 hover:text-brown disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      {error && <span className="text-xs text-brown">{error}</span>}
    </div>
  );
}
