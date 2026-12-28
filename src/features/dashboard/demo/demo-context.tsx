"use client";

import { createContext, useContext, useState, type Dispatch, type SetStateAction } from "react";
import { initialTickets, residents, type DemoTicket, type ResidentKind } from "./demo-data";

type DemoState = {
  hasSession: boolean;
  residentKind: ResidentKind;
  setResidentKind: Dispatch<SetStateAction<ResidentKind>>;
  tickets: DemoTicket[];
  setTickets: Dispatch<SetStateAction<DemoTicket[]>>;
};
const DemoContext = createContext<DemoState | null>(null);

// Demo changes live only in memory and disappear on reload.
export function DemoProvider({
  children,
  hasSession = false,
}: {
  children: React.ReactNode;
  hasSession?: boolean;
}) {
  const [residentKind, setResidentKind] = useState<ResidentKind>("owner");
  const [tickets, setTickets] = useState(initialTickets);
  return (
    <DemoContext.Provider
      value={{ hasSession, residentKind, setResidentKind, tickets, setTickets }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("Dashboard components require DemoProvider");
  return { ...value, resident: residents[value.residentKind] };
}
