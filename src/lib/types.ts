export interface BOSPEvent {
  id: string;
  title: string;
  date: string;           // ISO date string YYYY-MM-DD
  endDate?: string | null; // ISO date string YYYY-MM-DD (Optional for multi-day events)
  description: string;
  amount: number;         // nominal in Rupiah
  categoryId: string;
  createdAt: string;      // ISO datetime string
  updatedAt: string;      // ISO datetime string
}

export interface ColorCategory {
  id: string;
  name: string;
  color: string;          // hex color
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: BOSPEvent;
}
