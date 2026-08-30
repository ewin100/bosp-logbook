import { create } from 'zustand';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BOSPEvent, ColorCategory } from '@/lib/types';

const DEFAULT_CATEGORIES: Omit<ColorCategory, 'id'>[] = [
  { name: 'Belanja Operasi', color: '#3B82F6' },
  { name: 'Belanja Modal', color: '#22C55E' },
  { name: 'Belanja Jasa', color: '#F97316' },
];

interface EventStore {
  events: BOSPEvent[];
  categories: ColorCategory[];
  highlights: Record<string, string>; // date (YYYY-MM-DD) -> color (hex)
  searchQuery: string;
  firestoreLoading: boolean;
  currentUserId: string | null;

  // Highlight actions
  setDayHighlight: (date: string, color: string) => Promise<void>;
  removeDayHighlight: (date: string) => Promise<void>;

  // Event actions
  addEvent: (event: Omit<BOSPEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<BOSPEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Category actions
  addCategory: (category: Omit<ColorCategory, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<ColorCategory>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Search
  setSearchQuery: (query: string) => void;

  // Computed
  getFilteredEvents: () => BOSPEvent[];
  getCategoryById: (id: string) => ColorCategory | undefined;

  // Firestore subscription
  subscribeToFirestore: (userId: string) => () => void;
  _unsubscribers: Unsubscribe[];
}

export const useEventStore = create<EventStore>()((set, get) => ({
  events: [],
  categories: [],
  highlights: {},
  searchQuery: '',
  firestoreLoading: true,
  currentUserId: null,
  _unsubscribers: [],

  // ── Firestore subscription ──
  subscribeToFirestore: (userId: string) => {
    // Unsubscribe from previous listeners
    get()._unsubscribers.forEach((unsub) => unsub());
    set({ currentUserId: userId, firestoreLoading: true, events: [], categories: [], highlights: {} });

    const eventsRef = collection(db, 'users', userId, 'events');
    const categoriesRef = collection(db, 'users', userId, 'categories');
    const highlightsRef = collection(db, 'users', userId, 'highlights');

    let eventsLoaded = false;
    let categoriesLoaded = false;
    let highlightsLoaded = false;

    const checkLoading = () => {
      if (eventsLoaded && categoriesLoaded && highlightsLoaded) {
        set({ firestoreLoading: false });
      }
    };

    // Listen to highlights
    const unsubHighlights = onSnapshot(highlightsRef, (snapshot) => {
      const highlights: Record<string, string> = {};
      snapshot.docs.forEach((doc) => {
        highlights[doc.id] = doc.data().color;
      });
      set({ highlights });
      highlightsLoaded = true;
      checkLoading();
    });

    // Listen to events
    const unsubEvents = onSnapshot(eventsRef, (snapshot) => {
      const events: BOSPEvent[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as BOSPEvent[];
      set({ events });
      eventsLoaded = true;
      checkLoading();
    });

    // Listen to categories
    const unsubCategories = onSnapshot(categoriesRef, async (snapshot) => {
      const categories: ColorCategory[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ColorCategory[];

      // If no categories exist (new user), create defaults
      if (categories.length === 0 && !categoriesLoaded) {
        for (const cat of DEFAULT_CATEGORIES) {
          await addDoc(categoriesRef, cat);
        }
        // onSnapshot will fire again with the new categories
      } else {
        set({ categories });
      }
      categoriesLoaded = true;
      checkLoading();
    });

    const unsubscribers = [unsubEvents, unsubCategories, unsubHighlights];
    set({ _unsubscribers: unsubscribers });

    // Return cleanup function
    return () => {
      unsubscribers.forEach((unsub) => unsub());
      set({
        events: [],
        categories: [],
        highlights: {},
        currentUserId: null,
        firestoreLoading: true,
        _unsubscribers: [],
      });
    };
  },

  // ── Highlight CRUD ──
  setDayHighlight: async (date, color) => {
    const userId = get().currentUserId;
    if (!userId) return;
    const highlightRef = doc(db, 'users', userId, 'highlights', date);
    await setDoc(highlightRef, { color });
  },

  removeDayHighlight: async (date) => {
    const userId = get().currentUserId;
    if (!userId) return;
    const highlightRef = doc(db, 'users', userId, 'highlights', date);
    await deleteDoc(highlightRef);
  },

  // ── Event CRUD ──
  addEvent: async (eventData) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const now = new Date().toISOString();
    const eventsRef = collection(db, 'users', userId, 'events');
    await addDoc(eventsRef, {
      ...eventData,
      createdAt: now,
      updatedAt: now,
    });
    // onSnapshot will update the local state
  },

  updateEvent: async (id, eventData) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const eventRef = doc(db, 'users', userId, 'events', id);
    await updateDoc(eventRef, {
      ...eventData,
      updatedAt: new Date().toISOString(),
    });
  },

  deleteEvent: async (id) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const eventRef = doc(db, 'users', userId, 'events', id);
    await deleteDoc(eventRef);
  },

  // ── Category CRUD ──
  addCategory: async (categoryData) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const categoriesRef = collection(db, 'users', userId, 'categories');
    await addDoc(categoriesRef, categoryData);
  },

  updateCategory: async (id, categoryData) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const catRef = doc(db, 'users', userId, 'categories', id);
    await updateDoc(catRef, categoryData);
  },

  deleteCategory: async (id) => {
    const userId = get().currentUserId;
    if (!userId) return;

    const { events, categories } = get();
    
    // Move events with this category to the first remaining category
    const remainingCategories = categories.filter((c) => c.id !== id);
    const fallbackCatId = remainingCategories[0]?.id || '';
    
    const affectedEvents = events.filter((e) => e.categoryId === id);
    for (const event of affectedEvents) {
      const eventRef = doc(db, 'users', userId, 'events', event.id);
      await updateDoc(eventRef, { categoryId: fallbackCatId, updatedAt: new Date().toISOString() });
    }

    const catRef = doc(db, 'users', userId, 'categories', id);
    await deleteDoc(catRef);
  },

  // ── Search (local only) ──
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  getFilteredEvents: () => {
    const { events, searchQuery } = get();
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter(
      (event) =>
        event.title.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q)
    );
  },

  getCategoryById: (id) => {
    return get().categories.find((cat) => cat.id === id);
  },
}));
