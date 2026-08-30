"use client";

import { useState } from "react";
import { useEventStore } from "@/store/useEventStore";
import { ColorCategory } from "@/lib/types";
import { Plus, Trash2, Palette, Check, X as XIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const PRESET_COLORS = [
  "#3B82F6", // blue
  "#22C55E", // green
  "#F97316", // orange
  "#EF4444", // red
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#14B8A6", // teal
  "#F59E0B", // amber
  "#6366F1", // indigo
  "#64748B", // slate
];

interface CategoryManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CategoryManager({ open, onOpenChange }: CategoryManagerProps) {
  const categories = useEventStore((s) => s.categories);
  const addCategory = useEventStore((s) => s.addCategory);
  const updateCategory = useEventStore((s) => s.updateCategory);
  const deleteCategory = useEventStore((s) => s.deleteCategory);
  const events = useEventStore((s) => s.events);

  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  const handleAdd = () => {
    if (!newName.trim()) return;
    addCategory({ name: newName.trim(), color: newColor });
    setNewName("");
    setNewColor(PRESET_COLORS[0]);
  };

  const startEditing = (cat: ColorCategory) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColor(cat.color);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      updateCategory(editingId, { name: editName.trim(), color: editColor });
      setEditingId(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const eventCount = events.filter((e) => e.categoryId === id).length;
    const msg =
      eventCount > 0
        ? `Kategori ini digunakan oleh ${eventCount} kegiatan. Kegiatan tersebut akan dipindahkan ke kategori lain. Lanjutkan?`
        : "Apakah Anda yakin ingin menghapus kategori ini?";
    if (confirm(msg)) {
      deleteCategory(id);
    }
  };

  const ColorPicker = ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (color: string) => void;
  }) => (
    <div className="flex flex-wrap gap-1.5">
      {PRESET_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          className={`h-6 w-6 rounded-full border-2 transition-all hover:scale-110 ${
            value === color
              ? "border-foreground scale-110"
              : "border-transparent"
          }`}
          style={{ backgroundColor: color }}
          onClick={() => onChange(color)}
        >
          {value === color && (
            <Check className="h-3 w-3 text-white mx-auto" />
          )}
        </button>
      ))}
      {/* Custom color input */}
      <div className="relative">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-6 rounded-full cursor-pointer border-2 border-dashed border-muted-foreground/30 appearance-none bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
          title="Pilih warna kustom"
        />
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Kelola Kategori
          </DialogTitle>
          <DialogDescription>
            Tambah, ubah, atau hapus kategori warna untuk mengelompokkan
            kegiatan BOSP.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Existing categories */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Kategori Saat Ini</Label>
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Belum ada kategori.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-2 p-2 rounded-lg border bg-card"
                  >
                    {editingId === cat.id ? (
                      // Edit mode
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="h-8 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit();
                              if (e.key === "Escape") cancelEdit();
                            }}
                            autoFocus
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0 text-green-600"
                            onClick={saveEdit}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0"
                            onClick={cancelEdit}
                          >
                            <XIcon className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <ColorPicker
                          value={editColor}
                          onChange={setEditColor}
                        />
                      </div>
                    ) : (
                      // Display mode
                      <>
                        <span
                          className="h-4 w-4 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="flex-1 text-sm font-medium">
                          {cat.name}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {
                            events.filter((e) => e.categoryId === cat.id)
                              .length
                          }{" "}
                          kegiatan
                        </Badge>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 shrink-0"
                          onClick={() => startEditing(cat)}
                        >
                          <Palette className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 shrink-0 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(cat.id)}
                          disabled={categories.length <= 1}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Add new category */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Tambah Kategori Baru</Label>
            <div className="space-y-2">
              <Input
                placeholder="Nama kategori baru..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-9"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAdd();
                }}
              />
              <ColorPicker value={newColor} onChange={setNewColor} />
              <Button
                onClick={handleAdd}
                disabled={!newName.trim()}
                size="sm"
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Tambah Kategori
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
