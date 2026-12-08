import type { CalendarEvent } from "../../services/googleCalendar";

export type PresetTargetDate = "today" | "tomorrow" | "weekend";

export function formatEventTime(event: CalendarEvent): string {
  if (!event.start.dateTime) {
    return event.start.date || "Cả ngày";
  }
  const start = new Date(event.start.dateTime);
  const end = event.end.dateTime ? new Date(event.end.dateTime) : null;

  const dateStr = start.toLocaleDateString("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  });
  const startTimeStr = start.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endTimeStr = end
    ? end.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    : "";

  return `${dateStr} • ${startTimeStr}${endTimeStr ? ` - ${endTimeStr}` : ""}`;
}

export function computePresetDateRange(
  presetTargetDate: PresetTargetDate,
  presetTargetHour: string,
  durationMinutes: number
): { startDateTime: string; endDateTime: string } {
  const now = new Date();
  const target = new Date();

  if (presetTargetDate === "tomorrow") {
    target.setDate(now.getDate() + 1);
  } else if (presetTargetDate === "weekend") {
    const day = now.getDay();
    const diff = (6 - day + 7) % 7 || 7;
    target.setDate(now.getDate() + diff);
  }

  const [hours, minutes] = presetTargetHour.split(":").map(Number);
  target.setHours(hours || 20, minutes || 0, 0, 0);

  const endTarget = new Date(target.getTime() + durationMinutes * 60 * 1000);
  return {
    startDateTime: target.toISOString(),
    endDateTime: endTarget.toISOString(),
  };
}
