import type { EventRecord } from "../models/event.model";

type EventCategory = EventRecord["category"];

export type EventSearchCriteria =
  | { field: "name" | "venue"; value: string }
  | { field: "category"; value: EventCategory };

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildUpcomingEventFilter(
  criteria: EventSearchCriteria,
) {
  const dateFilter = { dateTime: { $gte: new Date() } };
  if (criteria.field === "category") {
    return { ...dateFilter, category: criteria.value };
  }

  const textFilter = { $regex: escapeRegex(criteria.value), $options: "i" };
  return criteria.field === "name"
    ? { ...dateFilter, name: textFilter }
    : { ...dateFilter, venue: textFilter };
}
