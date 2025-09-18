// src/components/TimetableViewer.tsx
import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Download, Eye, Clock, MapPin } from "lucide-react";

// Assuming this constant is defined elsewhere or is the correct one to use
const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

interface TimetableViewerProps {
  timetable: any[]; // The schedule data passed as a prop
}

const sampleTimeSlots = [
  "9:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00",
  "13:00-14:00", "14:00-15:00", "15:00-16:00", "16:00-17:00", "17:00-18:00"
];
const sampleDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function TimetableViewer({ timetable }: TimetableViewerProps) {
  const scheduleMap = useMemo(() => {
    const map: Record<string, Record<string, any>> = {};
    if (Array.isArray(timetable) && timetable.length > 0) {
      timetable.forEach((r) => {
        const day = r.Day ?? r["Day"];
        const time = r.Time ?? r["Time"];
        if (!day || !time) return;
        map[day] = map[day] ?? {};
        map[day][time] = {
          course: r["Course ID"] ?? r.course_id ?? "",
          name: r["Course Name"] ?? r.name ?? r["Course ID"] ?? "",
          room: r["Room ID"] ?? r.room_id ?? "",
          faculty: r["Faculty ID"] ?? r.faculty_id ?? "",
          type: r.type ?? "Core",
          batch: r["Batch/Group ID"] ?? r.batch ?? "",
        };
      });
    }
    return map;
  }, [timetable]);

  const timeSlots = useMemo(() => {
    const times = new Set<string>(sampleTimeSlots);
    if (Array.isArray(timetable) && timetable.length > 0) {
      timetable.forEach((r) => {
        const t = r.Time ?? r["Time"];
        if (t) times.add(t);
      });
    }
    return Array.from(times).sort();
  }, [timetable]);

  const days = sampleDays;

  const getCellContent = (day: string, time: string) => {
    return scheduleMap[day]?.[time] ?? null;
  };

  const handleDownload = async (type: "pdf" | "excel") => {
    try {
      const res = await fetch(`${API}/download-${type}`);
      if (!res.ok) throw new Error("Failed to download file");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `timetable.${type === "pdf" ? "pdf" : "xlsx"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert("Download failed, please try again");
    }
  };

  const getClass = (t: string) => {
    switch (t) {
      case "Core": return "bg-primary/10 border-primary/30 text-primary";
      case "Lab": return "bg-secondary/10 border-secondary/30 text-secondary";
      case "Elective": return "bg-academic-amber/10 border-academic-amber/30 text-academic-amber";
      case "Break": return "bg-muted/50 border-muted text-muted-foreground";
      default: return "bg-background";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Timetable Viewer</h2>
          <p className="text-muted-foreground">View generated schedules and export data</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleDownload("pdf")}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleDownload("excel")}>
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-primary" />
            <span>View Options</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground">Program, semester & filters available here.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-secondary" />
            <span>Weekly Schedule</span>
          </CardTitle>
          <CardDescription>Generated using multi-algorithm optimization approach</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-6 gap-2 mb-2">
                <div className="font-semibold text-center p-2 bg-muted rounded">Time</div>
                {days.map((d) => (
                  <div key={d} className="font-semibold text-center p-2 bg-muted rounded">{d}</div>
                ))}
              </div>
              {timeSlots.map((time) => (
                <div key={time} className="grid grid-cols-6 gap-2 mb-2">
                  <div className="flex items-center justify-center p-2 bg-muted/50 rounded text-sm font-medium">
                    <Clock className="w-3 h-3 mr-1" />
                    {time}
                  </div>
                  {days.map((day) => {
                    const content = getCellContent(day, time);
                    if (!content) {
                      return <div key={day} className="p-2 border border-dashed border-muted rounded min-h-[60px]" />;
                    }
                    return (
                      <div key={day} className={`p-2 rounded border-2 min-h-[60px] ${getClass(content.type)}`}>
                        <div className="text-xs font-semibold">{content.course}</div>
                        <div className="text-xs">{content.name}</div>
                        {content.room && (
                          <div className="text-xs opacity-75 flex items-center mt-1">
                            <MapPin className="w-3 h-3 mr-1" />
                            {content.room}
                          </div>
                        )}
                        {content.faculty && (
                          <div className="text-xs opacity-75">{content.faculty}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}