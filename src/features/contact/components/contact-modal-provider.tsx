"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { ServiceTopic } from "@/features/contact/schema";
import { setScrollPaused } from "@/lib/scroll";

interface ContactModalContextValue {
  isOpen: boolean;
  initialTopic: ServiceTopic;
  openModal: (topic?: ServiceTopic) => void;
  closeModal: () => void;
}

const ContactModalContext = createContext<ContactModalContextValue | null>(null);

export function ContactModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialTopic, setInitialTopic] = useState<ServiceTopic>("web");

  const openModal = useCallback((topic: ServiceTopic = "web") => {
    setInitialTopic(topic);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Inertial scrolling must not move the page behind an open dialog.
  useEffect(() => {
    if (!isOpen) return;
    setScrollPaused(true);
    return () => setScrollPaused(false);
  }, [isOpen]);

  return (
    <ContactModalContext.Provider value={{ isOpen, initialTopic, openModal, closeModal }}>
      {children}
    </ContactModalContext.Provider>
  );
}

export function useContactModal(): ContactModalContextValue {
  const ctx = useContext(ContactModalContext);
  if (!ctx) {
    throw new Error("useContactModal must be used inside ContactModalProvider");
  }
  return ctx;
}
