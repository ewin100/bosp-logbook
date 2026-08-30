"use client";

import { useState, useEffect } from "react";
import { useEventStore } from "@/store/useEventStore";
import { BOSPEvent } from "@/lib/types";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale/id";
import { CalendarIcon, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

interface EventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: BOSPEvent | null;
  defaultDate: Date | null;
}

export function EventModal({
  open,
  onOpenChange,
  event,
  defaultDate,
}: EventModalProps) {
  const categories = useEventStore((s) => s.categories);
  const addEvent = useEventStore((s) => s.addEvent);
  const updateEvent = useEventStore((s) => s.updateEvent);
  const deleteEvent = useEventStore((s) => s.deleteEvent);

  const isEditing = !!event;

  const [title, setTitle] = useState("");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      if (event) {
        setTitle(event.title);
        setDate(new Date(event.date + "T00:00:00"));
        setEndDate(event.endDate ? new Date(event.endDate + "T00:00:00") : undefined);
        setDescription(event.description);
        setAmount(event.amount.toString());
        setCategoryId(event.categoryId);
      } else {
        setTitle("");
        setDate(defaultDate || new Date());
        setEndDate(undefined);
        setDescription("");
        setAmount("");
        setCategoryId(categories[0]?.id || "");
      }
      setErrors({});
    }
  }, [open, event, defaultDate, categories]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Judul kegiatan wajib diisi";
    if (!date) newErrors.date = "Tanggal wajib dipilih";
    if (date && endDate && endDate < date) {
      newErrors.endDate = "Tanggal selesai tidak boleh lebih awal dari mulai";
    }
    if (!categoryId) newErrors.categoryId = "Kategori wajib dipilih";
    if (amount && isNaN(Number(amount)))
      newErrors.amount = "Nominal harus berupa angka";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const eventData = {
      title: title.trim(),
      date: date ? format(date, "yyyy-MM-dd") : "",
      endDate: endDate ? format(endDate, "yyyy-MM-dd") : null,
      description: description.trim(),
      amount: Number(amount) || 0,
      categoryId,
    };

    if (isEditing && event) {
      updateEvent(event.id, eventData);
    } else {
      addEvent(eventData);
    }

    onOpenChange(false);
  };

  const handleDelete = () => {
    if (event && confirm("Apakah Anda yakin ingin menghapus kegiatan ini?")) {
      deleteEvent(event.id);
      onOpenChange(false);
    }
  };

  // Format amount with thousand separators as user types
  const handleAmountChange = (value: string) => {
    // Remove non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, "");
    setAmount(numericValue);
  };

  const displayAmount = amount
    ? Number(amount).toLocaleString("id-ID")
    : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Kegiatan" : "Tambah Kegiatan Baru"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Perbarui detail kegiatan BOSP"
              : "Catat kegiatan baru yang didanai BOSP"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Judul */}
          <div className="grid gap-2">
            <Label htmlFor="title">
              Judul Kegiatan <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Contoh: Belanja ATK Semester 1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          {/* Tanggal Mulai & Selesai */}
          <div className="grid grid-cols-2 gap-4">
            {/* Tanggal Mulai */}
            <div className="grid gap-2">
              <Label>
                Tanggal Mulai <span className="text-destructive">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground",
                      errors.date && "border-destructive"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                    {date
                      ? format(date, "dd MMM yyyy", { locale: idLocale })
                      : "Pilih tanggal"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.date && (
                <p className="text-xs text-destructive">{errors.date}</p>
              )}
            </div>

            {/* Tanggal Selesai */}
            <div className="grid gap-2">
              <Label>
                Tanggal Selesai <span className="text-muted-foreground font-normal">(Opsional)</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground",
                      errors.endDate && "border-destructive"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                    {endDate
                      ? format(endDate, "dd MMM yyyy", { locale: idLocale })
                      : "Pilih tanggal"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    defaultMonth={date || new Date()}
                    initialFocus
                    disabled={(d) => (date ? d < date : false)} // Prevent selecting end date before start date
                  />
                </PopoverContent>
              </Popover>
              {errors.endDate && (
                <p className="text-xs text-destructive leading-tight">{errors.endDate}</p>
              )}
            </div>
          </div>

          {/* Deskripsi */}
          <div className="grid gap-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              placeholder="Contoh: Pembelian kertas A4, tinta printer, dan alat tulis untuk keperluan administrasi..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Nominal */}
          <div className="grid gap-2">
            <Label htmlFor="amount">Nominal (Rp)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                Rp
              </span>
              <Input
                id="amount"
                placeholder="0"
                value={displayAmount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className={cn(
                  "pl-10 tabular-nums",
                  errors.amount ? "border-destructive" : ""
                )}
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount}</p>
            )}
          </div>

          {/* Kategori */}
          <div className="grid gap-2">
            <Label>
              Kategori <span className="text-destructive">*</span>
            </Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger
                className={errors.categoryId ? "border-destructive" : ""}
              >
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-xs text-destructive">{errors.categoryId}</p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          {isEditing && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="mr-auto"
            >
              <Trash2 className="h-4 w-4 mr-1.5" />
              Hapus
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            {isEditing ? "Simpan Perubahan" : "Tambah Kegiatan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
