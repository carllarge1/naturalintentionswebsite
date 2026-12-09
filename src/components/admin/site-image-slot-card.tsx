"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, Trash2, Loader2, ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  setSiteImageAction,
  clearSiteImageAction,
} from "@/lib/actions/admin-site-images";

/** One dashboard-editable marketing photo slot (Admin → Site photos). */
export function SiteImageSlotCard({
  slotKey,
  label,
  hint,
  currentUrl,
}: {
  slotKey: string;
  label: string;
  hint: string;
  currentUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("That image is larger than 5 MB.");
      return;
    }
    setBusy("upload");
    setError(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `site/${slotKey}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw new Error(upErr.message);

      const fd = new FormData();
      fd.set("key", slotKey);
      fd.set("storage_path", path);
      fd.set("alt_text", label);
      await setSiteImageAction(fd);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
      setBusy(null);
    }
  }

  async function onRemove() {
    setBusy("remove");
    setError(null);
    try {
      const fd = new FormData();
      fd.set("key", slotKey);
      await clearSiteImageAction(fd);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-xl bg-cream-dark">
        {currentUrl ? (
          <Image
            src={currentUrl}
            alt={label}
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
            <ImageIcon className="h-6 w-6 opacity-50" />
            <span className="text-xs">No photo yet — placeholder shown on site</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-1">
        <p className="font-medium text-forest">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>
        {error && <p className="mt-2 text-xs text-brown">{error}</p>}

        <div className="mt-3 flex gap-2">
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
            disabled={busy !== null}
            className="inline-flex items-center gap-1.5 rounded-full border border-sage-dark/35 px-4 py-2 text-xs font-medium text-forest hover:bg-sage/10 disabled:opacity-50"
          >
            {busy === "upload" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {currentUrl ? "Replace" : "Upload"}
          </button>
          {currentUrl && (
            <button
              type="button"
              onClick={onRemove}
              disabled={busy !== null}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-muted hover:bg-brown/5 hover:text-brown disabled:opacity-50"
            >
              {busy === "remove" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
