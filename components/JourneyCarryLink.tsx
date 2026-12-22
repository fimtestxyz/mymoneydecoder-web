"use client";
import type { ReactNode } from "react";
import TrackedLink, { type TrackedClickEvent } from "@/components/TrackedLink";
export default function JourneyCarryLink({ href, events, className, children }: { destination: "score" | "blueprint"; href: string; events: TrackedClickEvent[]; className?: string; children: ReactNode }) {
  return <TrackedLink href={href} events={events} className={className}>{children}</TrackedLink>;
}
