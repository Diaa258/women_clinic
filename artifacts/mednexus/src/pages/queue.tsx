import { useState, useEffect } from "react";
import { useGetQueue, useUpdateQueueStatus, useListBranches, useListDoctors, getGetQueueQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  booked: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  arrived: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200" },
  waiting: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
  in_progress: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  completed: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  cancelled: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

const NEXT_STATUS: Record<string, string> = {
  booked: "arrived", arrived: "waiting", waiting: "in_progress", in_progress: "completed",
};
const NEXT_LABEL: Record<string, string> = {
  booked: "Mark Arrived", arrived: "Mark Waiting", waiting: "Start Consultation", in_progress: "Complete",
};

export default function Queue() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});
  const [branchId, setBranchId] = useState<string>("");
  const [doctorId, setDoctorId] = useState<string>("");

  const selectedBranch = branchId || branches?.[0]?.id || "";
  const { data: queue, isLoading, refetch } = useGetQueue(
    { branchId: selectedBranch, doctorId: doctorId || undefined },
    { query: { enabled: !!selectedBranch, refetchInterval: 30000 } }
  );

  useEffect(() => {
    if (!branchId && branches?.[0]?.id) setBranchId(branches[0].id);
  }, [branches, branchId]);

  const updateStatus = useUpdateQueueStatus();

  const handleUpdate = (appointmentId: string, status: string) => {
    const next = NEXT_STATUS[status];
    if (!next) return;
    updateStatus.mutate({ appointmentId, data: { status: next as any } }, {
      onSuccess: () => {
        toast({ title: `Updated to ${next.replace("_", " ")}` });
        refetch();
      },
    });
  };

  const active = (queue ?? []).filter(e => !["completed", "cancelled"].includes(e.status));
  const done = (queue ?? []).filter(e => ["completed", "cancelled"].includes(e.status));

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Live Queue</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Auto-refreshes every 30 seconds
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="w-4 h-4 mr-2" />Refresh</Button>
      </div>

      <div className="flex gap-3">
        <Select value={branchId} onValueChange={setBranchId}>
          <SelectTrigger className="w-60"><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={doctorId || "_all"} onValueChange={(v) => setDoctorId(v === "_all" ? "" : v)}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All doctors" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">All doctors</SelectItem>
            {(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading queue...</div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Active ({active.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {active.map((entry) => {
                  const colors = STATUS_COLORS[entry.status] ?? STATUS_COLORS.booked;
                  return (
                    <Card key={entry.appointmentId} className={`border ${colors.border} ${colors.bg}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`text-3xl font-bold ${colors.text}`}>{entry.queueNumber ?? "—"}</div>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${colors.text} bg-white/60`}>
                            {entry.status.replace("_", " ").toUpperCase()}
                          </span>
                        </div>
                        <p className="font-semibold text-sm">{entry.patient?.firstName} {entry.patient?.lastName}</p>
                        <p className="text-xs text-muted-foreground mb-3">Dr. {entry.doctor?.user?.firstName} {entry.doctor?.user?.lastName}</p>
                        <p className="text-xs text-muted-foreground mb-3">
                          {new Date(entry.appointmentDate).toLocaleTimeString("en-SA", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                        {NEXT_STATUS[entry.status] && (
                          <Button size="sm" className="w-full" onClick={() => handleUpdate(entry.appointmentId, entry.status)} disabled={updateStatus.isPending}>
                            {NEXT_LABEL[entry.status]}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {done.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Completed ({done.length})</h2>
              <div className="space-y-2">
                {done.map((entry) => (
                  <Card key={entry.appointmentId} className="opacity-60">
                    <CardContent className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-bold text-muted-foreground w-8">{entry.queueNumber ?? "—"}</span>
                        <div>
                          <p className="text-sm font-medium">{entry.patient?.firstName} {entry.patient?.lastName}</p>
                          <p className="text-xs text-muted-foreground">Dr. {entry.doctor?.user?.firstName} {entry.doctor?.user?.lastName}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[entry.status]?.text ?? ""}`}>
                        {entry.status}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {(queue?.length ?? 0) === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No appointments in queue today</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
