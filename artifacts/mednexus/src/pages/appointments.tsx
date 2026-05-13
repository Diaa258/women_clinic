import { useState } from "react";
import { useLocation } from "wouter";
import { useListAppointments, useUpdateAppointment } from "@workspace/api-client-react";
import { Plus, Calendar, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  booked: "bg-blue-100 text-blue-800", arrived: "bg-yellow-100 text-yellow-800",
  waiting: "bg-orange-100 text-orange-800", in_progress: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800",
};

const NEXT_STATUS: Record<string, string> = {
  booked: "arrived", arrived: "waiting", waiting: "in_progress", in_progress: "completed",
};

export default function Appointments() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0]);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const { data, isLoading, refetch } = useListAppointments({
    date: dateFilter || undefined,
    status: statusFilter || undefined,
    limit: 100,
  });
  const update = useUpdateAppointment();

  const handleAdvance = (id: string, status: string) => {
    const next = NEXT_STATUS[status];
    if (!next) return;
    update.mutate({ id, data: { status: next as any } }, {
      onSuccess: () => { toast({ title: `Status updated to ${next.replace("_", " ")}` }); refetch(); },
    });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Appointments</h1>
          <p className="text-muted-foreground text-sm mt-1">{data?.total ?? 0} appointments found</p>
        </div>
        <Button onClick={() => setLocation("/appointments/new")}><Plus className="w-4 h-4 mr-2" />Book Appointment</Button>
      </div>

      <div className="flex gap-3">
        <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-44" />
        <Select value={statusFilter || "_all"} onValueChange={(v) => setStatusFilter(v === "_all" ? "" : v)}>
          <SelectTrigger className="w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">All statuses</SelectItem>
            {["booked","arrived","waiting","in_progress","completed","cancelled"].map(s => (
              <SelectItem key={s} value={s} className="capitalize">{s.replace("_", " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-muted-foreground py-8 text-center">Loading...</div>
      ) : (
        <div className="space-y-2">
          {(data?.data ?? []).map((appt) => (
            <Card key={appt.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center w-10">
                    <p className="text-lg font-bold text-primary">{appt.queueNumber ?? "-"}</p>
                    <p className="text-xs text-muted-foreground">Queue</p>
                  </div>
                  <div>
                    <p className="font-semibold">{appt.patient?.firstName} {appt.patient?.lastName}</p>
                    <p className="text-sm text-muted-foreground">
                      Dr. {appt.doctor?.user?.firstName} {appt.doctor?.user?.lastName} · {new Date(appt.appointmentDate).toLocaleTimeString("en-SA", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {appt.notes && <p className="text-xs text-muted-foreground mt-0.5">{appt.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[appt.status]}`}>
                    {appt.status.replace("_", " ")}
                  </span>
                  {NEXT_STATUS[appt.status] && (
                    <Button size="sm" variant="outline" onClick={() => handleAdvance(appt.id, appt.status)}>
                      Advance
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {(data?.data?.length ?? 0) === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No appointments found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
