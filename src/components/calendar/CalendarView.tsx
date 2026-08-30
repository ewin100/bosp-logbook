"use client";

import { useState, useCallback, useMemo } from "react";
import {
  Calendar,
  dateFnsLocalizer,
  View,
  SlotInfo,
  ToolbarProps,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay, setMonth, setYear, startOfDay, eachDayOfInterval } from "date-fns";
import { id as idLocale } from "date-fns/locale/id";
import { useEventStore } from "@/store/useEventStore";
import { CalendarEvent, BOSPEvent } from "@/lib/types";
import { EventModal } from "@/components/event/EventModal";
import { Plus, CalendarDays, ChevronLeft, ChevronRight, Loader2, PaintBucket, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatRupiah, cn } from "@/lib/utils";

const locales = { id: idLocale };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const messages = {
  allDay: "Sepanjang hari",
  previous: "<",
  next: ">",
  today: "Hari ini",
  month: "Bulan",
  week: "Minggu",
  day: "Hari",
  agenda: "Agenda",
  date: "Tanggal",
  time: "Waktu",
  event: "Kegiatan",
  noEventsInRange: "Tidak ada kegiatan dalam periode ini.",
  showMore: (total: number) => `+${total} lainnya`,
};

// ── Custom Toolbar with Quick Month/Year Navigation ──

function CustomToolbar(toolbar: ToolbarProps<CalendarEvent, object>) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(toolbar.date.getFullYear());

  const currentMonth = toolbar.date.getMonth();
  const currentYear = toolbar.date.getFullYear();

  const handleNavigateToday = () => toolbar.onNavigate("TODAY");
  const handleNavigatePrev = () => toolbar.onNavigate("PREV");
  const handleNavigateNext = () => toolbar.onNavigate("NEXT");

  const handlePickMonth = (month: number) => {
    const newDate = setYear(setMonth(toolbar.date, month), pickerYear);
    toolbar.onNavigate("DATE", newDate);
    setPickerOpen(false);
  };

  const handlePickerYearPrev = () => setPickerYear((y) => y - 1);
  const handlePickerYearNext = () => setPickerYear((y) => y + 1);

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setPickerYear(currentYear);
    }
    setPickerOpen(open);
  };

  const label = format(toolbar.date, "MMMM yyyy", { locale: idLocale });

  return (
    <div className="flex items-center justify-between mb-4 pb-3 border-b border-border">
      {/* Left side: Month/Year + Chevrons + Today */}
      <div className="flex items-center gap-3">
        {/* Month/Year Label */}
        <Popover open={pickerOpen} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="text-2xl font-bold text-slate-900 hover:text-primary transition-colors cursor-pointer select-none w-[220px] text-left shrink-0"
              title="Klik untuk navigasi cepat bulan & tahun"
            >
              {label}
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-3" align="start">
            {/* Year selector */}
            <div className="flex items-center justify-between mb-3">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handlePickerYearPrev}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-bold tabular-nums">{pickerYear}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handlePickerYearNext}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Month grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {MONTH_NAMES.map((name, i) => {
                const isActive = i === currentMonth && pickerYear === currentYear;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handlePickMonth(i)}
                    className={cn(
                      "rounded-md px-2 py-2 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        {/* Prev / Next Chevrons */}
        <div className="flex items-center gap-0.5 text-slate-400 ml-2">
          <button
            type="button"
            onClick={handleNavigatePrev}
            className="p-1 hover:bg-slate-100 hover:text-slate-900 rounded transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleNavigateNext}
            className="p-1 hover:bg-slate-100 hover:text-slate-900 rounded transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Today Button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleNavigateToday}
          className="ml-2 font-medium bg-white"
        >
          Hari ini
        </Button>
      </div>

      {/* Right side: View selector */}
      <div>
        <Select 
          value={toolbar.view} 
          onValueChange={(val) => toolbar.onView(val as View)}
        >
          <SelectTrigger className="w-[110px] font-medium bg-white h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {(toolbar.views as View[]).map((viewName) => (
              <SelectItem key={viewName} value={viewName}>
                {viewName === "month"
                  ? "Bulan"
                  : viewName === "week"
                  ? "Minggu"
                  : viewName === "day"
                  ? "Hari"
                  : "Agenda"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

// ── CalendarView ──

export function CalendarView() {
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState<View>("month");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<BOSPEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [paintColor, setPaintColor] = useState<string | null>(null);

  const getFilteredEvents = useEventStore((s) => s.getFilteredEvents);
  const categories = useEventStore((s) => s.categories);
  const searchQuery = useEventStore((s) => s.searchQuery);
  const firestoreLoading = useEventStore((s) => s.firestoreLoading);
  const highlights = useEventStore((s) => s.highlights);
  const setDayHighlight = useEventStore((s) => s.setDayHighlight);
  const removeDayHighlight = useEventStore((s) => s.removeDayHighlight);
  // Subscribe to events changes to trigger re-renders
  const eventsVersion = useEventStore((s) => s.events.length);

  const filteredEvents = useMemo(() => {
    // eventsVersion is used to trigger recalculation
    void eventsVersion;
    void searchQuery;
    return getFilteredEvents();
  }, [getFilteredEvents, eventsVersion, searchQuery]);

  const calendarEvents: CalendarEvent[] = useMemo(
    () =>
      filteredEvents.map((event) => {
        const startDate = new Date(event.date + "T00:00:00");
        // For react-big-calendar, if we want the event to span the whole endDate,
        // we set the time to 23:59:59.
        const endDate = event.endDate 
          ? new Date(event.endDate + "T23:59:59") 
          : startDate;
          
        return {
          id: event.id,
          title: event.title,
          start: startDate,
          end: endDate,
          resource: event,
        };
      }),
    [filteredEvents]
  );

  const categoryColorMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat.id, cat.color));
    return map;
  }, [categories]);

  const onNavigate = useCallback((newDate: Date) => setDate(newDate), []);
  const onView = useCallback((newView: View) => setView(newView), []);

  const handleSelectSlot = useCallback(
    (slotInfo: SlotInfo) => {
      if (paintColor) {
        // Mode Mewarnai
        const startDate = startOfDay(slotInfo.start);
        const endDate = startOfDay(slotInfo.end);
        // Pada tampilan bulan, slotInfo.end adalah eksklusif (hari berikutnya), kurangi 1 ms untuk mendapatkan hari sebenarnya
        const actualEnd = new Date(endDate.getTime() - 1);
        
        const interval = eachDayOfInterval({ start: startDate, end: actualEnd });
        interval.forEach((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          if (paintColor === "remove") {
            removeDayHighlight(dateStr);
          } else {
            setDayHighlight(dateStr, paintColor);
          }
        });
      } else {
        // Mode Normal (Tambah Kegiatan)
        setSelectedEvent(null);
        setSelectedDate(slotInfo.start);
        setModalOpen(true);
      }
    },
    [paintColor, setDayHighlight, removeDayHighlight]
  );

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event.resource);
    setSelectedDate(null);
    setModalOpen(true);
  }, []);

  const handleAddNew = useCallback(() => {
    setSelectedEvent(null);
    setSelectedDate(new Date());
    setModalOpen(true);
  }, []);

  const eventPropGetter = useCallback(
    (event: CalendarEvent) => {
      const color = categoryColorMap.get(event.resource.categoryId) || "#3B82F6";
      return {
        style: {
          backgroundColor: color,
          color: "#FFFFFF",
          border: "none",
          borderRadius: "4px",
          fontSize: "0.75rem",
          padding: "1px 6px",
        },
      };
    },
    [categoryColorMap]
  );

  const dayPropGetter = useCallback((date: Date) => {
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;
    const dateStr = format(date, "yyyy-MM-dd");
    const highlightColor = highlights[dateStr];

    return {
      className: isWeekend && !highlightColor ? "rbc-weekend-day" : "",
      style: highlightColor ? { backgroundColor: highlightColor } : {},
    };
  }, [highlights]);

  // Custom header component to style weekend headers
  const CustomHeader = useCallback(
    ({ date: headerDate, label }: { date: Date; label: string }) => {
      const day = headerDate.getDay();
      const isWeekend = day === 0 || day === 6;
      return (
        <span className={isWeekend ? "rbc-weekend-header" : ""}>
          {label}
        </span>
      );
    },
    []
  );

  // Custom date cell wrapper to style weekend date numbers
  const CustomDateHeader = useCallback(
    ({ date: cellDate, label }: { date: Date; label: string }) => {
      const day = cellDate.getDay();
      const isWeekend = day === 0 || day === 6;
      return (
        <span className={isWeekend ? "text-red-600 font-medium" : "text-slate-700 font-medium"}>
          {label}
        </span>
      );
    },
    []
  );

  const components = useMemo(
    () => ({
      toolbar: CustomToolbar,
      month: {
        header: CustomHeader,
        dateHeader: CustomDateHeader,
      },
      event: ({ event }: { event: CalendarEvent }) => {
        return (
          <div className="truncate" title={`${event.title} - ${formatRupiah(event.resource.amount)}`}>
            <span className="font-medium">{event.title}</span>
            {event.resource.amount > 0 && (
              <span className="ml-1 opacity-80 text-[10px]">
                {formatRupiah(event.resource.amount)}
              </span>
            )}
          </div>
        );
      },
    }),
    [CustomHeader, CustomDateHeader]
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Kalender Kegiatan</h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Highlight Mode Toggle */}
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant={paintColor ? "default" : "outline"} 
                size="sm"
                className={cn(
                  "gap-1.5 transition-colors", 
                  paintColor && "bg-teal-600 hover:bg-teal-700 text-white border-transparent"
                )}
              >
                <PaintBucket className="h-4 w-4" />
                {paintColor ? "Mode Mewarnai Aktif" : "Mode Mewarnai"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-3" align="end">
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                Saat aktif, klik atau seret (drag) pada kotak kalender untuk mewarnai.
              </p>
              <p className="text-xs font-semibold mb-2">Pilih Warna:</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {[
                  "#fef08a", // yellow-200
                  "#bbf7d0", // green-200
                  "#bfdbfe", // blue-200
                  "#fbcfe8", // pink-200
                  "#e5e7eb", // gray-200
                ].map((color) => (
                  <button
                    key={color}
                    onClick={() => setPaintColor(color)}
                    className={cn(
                      "w-6 h-6 rounded-full ring-1 ring-black/10 hover:scale-110 transition-transform",
                      paintColor === color && "ring-2 ring-primary ring-offset-2"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              
              <button
                onClick={() => setPaintColor("remove")}
                className={cn(
                  "text-xs hover:underline w-full text-left font-medium mb-3",
                  paintColor === "remove" ? "text-primary font-bold" : "text-slate-600"
                )}
              >
                Pilih Penghapus (Hapus Warna)
              </button>
              
              <div className="w-full h-px bg-border mb-3" />
              
              <Button
                variant="outline"
                size="sm"
                className="w-full h-8 text-xs text-destructive hover:text-destructive"
                onClick={() => setPaintColor(null)}
              >
                <X className="h-3 w-3 mr-1" />
                Matikan Mode
              </Button>
            </PopoverContent>
          </Popover>

          <Button onClick={handleAddNew} size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Tambah Kegiatan
          </Button>
        </div>
      </div>

      {searchQuery && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700">
          Menampilkan hasil pencarian: &ldquo;<strong>{searchQuery}</strong>&rdquo;
          ({filteredEvents.length} kegiatan ditemukan)
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-lg border shadow-sm p-4 relative">
        {firestoreLoading && (
          <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-lg">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Memuat data...</p>
            </div>
          </div>
        )}
        <div style={{ height: 650 }}>
          <Calendar<CalendarEvent>
            localizer={localizer}
            events={calendarEvents}
            date={date}
            onNavigate={onNavigate}
            view={view}
            onView={onView}
            views={["month", "week", "day", "agenda"]}
            selectable
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={eventPropGetter}
            dayPropGetter={dayPropGetter}
            messages={messages}
            culture="id"
            components={components}
            popup
            step={60}
            showMultiDayTimes
          />
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        event={selectedEvent}
        defaultDate={selectedDate}
      />
    </div>
  );
}
