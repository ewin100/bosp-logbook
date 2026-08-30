"use client";

import { useState, useMemo } from "react";
import { useEventStore } from "@/store/useEventStore";
import { BOSPEvent } from "@/lib/types";
import { formatRupiah, formatDateShort } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EventModal } from "@/components/event/EventModal";
import {
  Plus,
  List,
  ArrowUpDown,
  CalendarDays,
  FileText,
  Coins,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";

type SortField = "date" | "title" | "amount";
type SortDir = "asc" | "desc";

export function SummaryList() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<BOSPEvent | null>(null);
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const getFilteredEvents = useEventStore((s) => s.getFilteredEvents);
  const categories = useEventStore((s) => s.categories);
  const searchQuery = useEventStore((s) => s.searchQuery);
  const deleteEvent = useEventStore((s) => s.deleteEvent);
  const firestoreLoading = useEventStore((s) => s.firestoreLoading);
  const eventsVersion = useEventStore((s) => s.events.length);

  const filteredEvents = useMemo(() => {
    let result = getFilteredEvents();
    if (categoryFilter !== "all") {
      result = result.filter((e) => e.categoryId === categoryFilter);
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getFilteredEvents, eventsVersion, searchQuery, categoryFilter]);

  const sortedEvents = useMemo(() => {
    return [...filteredEvents].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "date":
          cmp = a.date.localeCompare(b.date);
          break;
        case "title":
          cmp = a.title.localeCompare(b.title);
          break;
        case "amount":
          cmp = a.amount - b.amount;
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filteredEvents, sortField, sortDir]);

  const totalAmount = useMemo(
    () => sortedEvents.reduce((sum, e) => sum + e.amount, 0),
    [sortedEvents]
  );

  const getCategoryInfo = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "date" ? "desc" : "asc");
    }
  };

  const handleEdit = (event: BOSPEvent) => {
    setSelectedEvent(event);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedEvent(null);
    setModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    if (confirm("Apakah Anda yakin ingin menghapus kegiatan ini?")) {
      deleteEvent(eventId);
    }
  };

  const SortButton = ({
    field,
    children,
  }: {
    field: SortField;
    children: React.ReactNode;
  }) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 hover:text-foreground transition-colors"
    >
      {children}
      <ArrowUpDown
        className={`h-3.5 w-3.5 ${
          sortField === field ? "text-primary" : "opacity-40"
        }`}
      />
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <List className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Daftar Kegiatan</h2>
          <Badge variant="secondary" className="ml-1">
            {sortedEvents.length} kegiatan
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px] h-9 text-sm">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAddNew} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Tambah Kegiatan
          </Button>
        </div>
      </div>

      {searchQuery && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700">
          Menampilkan hasil pencarian: &ldquo;<strong>{searchQuery}</strong>
          &rdquo; ({filteredEvents.length} kegiatan ditemukan)
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border shadow-sm bg-white">
        {firestoreLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm text-muted-foreground">Memuat data kegiatan...</p>
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">
              Belum ada kegiatan
            </h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-sm">
              {searchQuery
                ? `Tidak ditemukan kegiatan yang cocok dengan "${searchQuery}"`
                : "Mulai catat kegiatan BOSP Anda dengan menekan tombol Tambah Kegiatan"}
            </p>
            {!searchQuery && (
              <Button onClick={handleAddNew} size="sm">
                <Plus className="h-4 w-4 mr-1.5" />
                Tambah Kegiatan Pertama
              </Button>
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-12 text-center">No</TableHead>
                <TableHead className="w-36">
                  <SortButton field="date">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Tanggal
                  </SortButton>
                </TableHead>
                <TableHead>
                  <SortButton field="title">Judul Kegiatan</SortButton>
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Deskripsi
                </TableHead>
                <TableHead className="w-40 text-right">
                  <SortButton field="amount">
                    <Coins className="h-3.5 w-3.5" />
                    Nominal
                  </SortButton>
                </TableHead>
                <TableHead className="w-40">Kategori</TableHead>
                <TableHead className="w-20 text-center">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedEvents.map((event, index) => {
                const category = getCategoryInfo(event.categoryId);
                return (
                  <TableRow
                    key={event.id}
                    className="cursor-pointer hover:bg-muted/30"
                    onClick={() => handleEdit(event)}
                  >
                    <TableCell className="text-center text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {formatDateShort(event.date)}
                      {event.endDate && event.endDate !== event.date && (
                        <>
                          <br />
                          <span className="text-xs text-muted-foreground font-normal">
                            s/d {formatDateShort(event.endDate)}
                          </span>
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{event.title}</div>
                      <div className="text-xs text-muted-foreground md:hidden line-clamp-1">
                        {event.description}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      <span className="line-clamp-2">{event.description}</span>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatRupiah(event.amount)}
                    </TableCell>
                    <TableCell>
                      {category && (
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            borderColor: category.color,
                            color: category.color,
                            backgroundColor: `${category.color}10`,
                          }}
                        >
                          <span
                            className="h-2 w-2 rounded-full mr-1.5 shrink-0"
                            style={{ backgroundColor: category.color }}
                          />
                          {category.name}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(event);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={(e) => handleDelete(e, event.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={4} className="text-right font-semibold">
                  Total
                </TableCell>
                <TableCell className="text-right font-bold tabular-nums text-primary">
                  {formatRupiah(totalAmount)}
                </TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </div>

      {/* Event Modal */}
      <EventModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        event={selectedEvent}
        defaultDate={null}
      />
    </div>
  );
}
