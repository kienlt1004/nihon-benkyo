import React, { useCallback, useEffect, useState } from "react";
import { StatusToast } from "../../components/ui/StatusToast";
import {
  CalendarEvent,
  createCalendarEvent,
  deleteCalendarEvent,
  listUpcomingEvents,
  StudySchedulePreset,
} from "../../services/googleCalendar";
import { getErrorMessage } from "../../utils/errorMessage";
import { useAuth } from "../auth/AuthContext";
import { CalendarConnectBanner } from "./CalendarConnectBanner";
import { CalendarEventsList } from "./CalendarEventsList";
import { computePresetDateRange, PresetTargetDate } from "./calendarFormatters";
import { CalendarPresetsSection } from "./CalendarPresetsSection";
import { CreateEventModal } from "./CreateEventModal";
import { DeleteEventModal } from "./DeleteEventModal";

export function CalendarScheduleView() {
  const { user, calendarAccessToken, requestCalendarAccess } = useAuth();

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customDate, setCustomDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [customTime, setCustomTime] = useState("19:30");
  const [customDuration, setCustomDuration] = useState(45);

  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [presetTargetDate, setPresetTargetDate] = useState<PresetTargetDate>("today");
  const [presetTargetHour, setPresetTargetHour] = useState("20:00");

  const fetchEvents = useCallback(async (token: string) => {
    setLoadingEvents(true);
    setErrorMsg(null);
    try {
      const data = await listUpcomingEvents(token);
      setEvents(data);
    } catch (err: unknown) {
      console.error("Error loading events:", err);
      setErrorMsg(getErrorMessage(err, "Không thể tải danh sách sự kiện lịch."));
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    if (calendarAccessToken) {
      fetchEvents(calendarAccessToken);
    }
  }, [calendarAccessToken, fetchEvents]);

  const handleConnectCalendar = async () => {
    setErrorMsg(null);
    setActionLoading(true);
    try {
      const token = await requestCalendarAccess();
      if (token) {
        await fetchEvents(token);
        setSuccessMsg("Đã cấp quyền truy cập Google Calendar thành công!");
      } else {
        setErrorMsg("Chưa nhận được quyền truy cập Google Calendar. Vui lòng thử lại.");
      }
    } catch (err: unknown) {
      console.error("Connect error:", err);
      setErrorMsg(getErrorMessage(err, "Không thể cấp quyền Google Calendar. Vui lòng thử lại."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleSchedulePreset = async (preset: StudySchedulePreset) => {
    if (!calendarAccessToken) {
      await handleConnectCalendar();
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const { startDateTime, endDateTime } = computePresetDateRange(
        presetTargetDate,
        presetTargetHour,
        preset.durationMinutes
      );

      await createCalendarEvent(calendarAccessToken, {
        summary: preset.title,
        description: `${preset.description}\n\nĐược lên lịch tự động bởi Nihongo N4 & N3 Master App.`,
        startDateTime,
        endDateTime,
        colorId: preset.colorId,
      });

      setSuccessMsg(`Đã tạo lịch học "${preset.title}" vào Google Calendar!`);
      await fetchEvents(calendarAccessToken);
    } catch (err: unknown) {
      console.error("Schedule preset error:", err);
      setErrorMsg(getErrorMessage(err, "Không thể lên lịch học. Vui lòng thử lại."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCustomEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calendarAccessToken) return;
    if (!customTitle.trim()) {
      setErrorMsg("Vui lòng nhập tiêu đề buổi học.");
      return;
    }

    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const [year, month, day] = customDate.split("-").map(Number);
      const [hours, minutes] = customTime.split(":").map(Number);
      const start = new Date(year, month - 1, day, hours, minutes, 0);
      const end = new Date(start.getTime() + customDuration * 60 * 1000);

      await createCalendarEvent(calendarAccessToken, {
        summary: customTitle.trim(),
        description: customDesc.trim() || "Lịch tự học Nihongo N4 & N3",
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        colorId: "9",
      });

      setSuccessMsg(`Đã thêm sự kiện "${customTitle}" vào Google Calendar!`);
      setShowCustomModal(false);
      setCustomTitle("");
      setCustomDesc("");
      await fetchEvents(calendarAccessToken);
    } catch (err: unknown) {
      console.error("Create custom error:", err);
      setErrorMsg(getErrorMessage(err, "Không thể tạo sự kiện. Vui lòng thử lại."));
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!calendarAccessToken || !eventToDelete) return;
    setIsDeleting(true);
    setErrorMsg(null);
    try {
      await deleteCalendarEvent(calendarAccessToken, eventToDelete.id);
      setSuccessMsg(`Đã xóa sự kiện "${eventToDelete.summary}" khỏi Google Calendar.`);
      setEventToDelete(null);
      await fetchEvents(calendarAccessToken);
    } catch (err: unknown) {
      console.error("Delete error:", err);
      setErrorMsg(getErrorMessage(err, "Không thể xóa sự kiện."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {errorMsg && (
        <StatusToast variant="error" message={errorMsg} onDismiss={() => setErrorMsg(null)} />
      )}
      {successMsg && (
        <StatusToast variant="success" message={successMsg} onDismiss={() => setSuccessMsg(null)} />
      )}

      <CalendarConnectBanner
        isConnected={Boolean(calendarAccessToken)}
        userEmail={user?.email ?? null}
        hasUser={Boolean(user)}
        actionLoading={actionLoading}
        loadingEvents={loadingEvents}
        onConnect={handleConnectCalendar}
        onRefresh={() => calendarAccessToken && fetchEvents(calendarAccessToken)}
        onOpenCustomModal={() => setShowCustomModal(true)}
      />

      <CalendarPresetsSection
        presetTargetDate={presetTargetDate}
        presetTargetHour={presetTargetHour}
        actionLoading={actionLoading}
        onChangeTargetDate={setPresetTargetDate}
        onChangeTargetHour={setPresetTargetHour}
        onSchedulePreset={handleSchedulePreset}
      />

      <CalendarEventsList
        events={events}
        loadingEvents={loadingEvents}
        onRequestDelete={setEventToDelete}
      />

      <CreateEventModal
        isOpen={showCustomModal}
        title={customTitle}
        description={customDesc}
        date={customDate}
        time={customTime}
        duration={customDuration}
        actionLoading={actionLoading}
        onChangeTitle={setCustomTitle}
        onChangeDescription={setCustomDesc}
        onChangeDate={setCustomDate}
        onChangeTime={setCustomTime}
        onChangeDuration={setCustomDuration}
        onClose={() => setShowCustomModal(false)}
        onSubmit={handleCreateCustomEvent}
      />

      <DeleteEventModal
        event={eventToDelete}
        isDeleting={isDeleting}
        onCancel={() => setEventToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
