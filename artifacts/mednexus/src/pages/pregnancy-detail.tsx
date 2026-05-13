import { useRoute, useLocation } from "wouter";
import { useGetPregnancyRecord, useUpdatePregnancyRecord } from "@workspace/api-client-react";
import { useState } from "react";
import { ArrowLeft, Save, Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function PregnancyDetail() {
  const [, params] = useRoute("/pregnancy/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const id = params?.id ?? "";
  const { data: rec, refetch } = useGetPregnancyRecord(id, { query: { enabled: !!id } });
  const update = useUpdatePregnancyRecord();
  const [form, setForm] = useState<Record<string, string>>({});

  if (!rec) return <div className="p-6 text-muted-foreground">Loading...</div>;

  const val = (k: string): string => form[k] !== undefined ? form[k] : (rec as any)[k] ?? "";
  const daysLeft = Math.max(0, Math.ceil((new Date(rec.eddDate).getTime() - Date.now()) / 86400000));
  const pct = Math.min(100, (rec.currentWeek / 40) * 100);

  const handleSave = () => {
    update.mutate({ id, data: form as any }, {
      onSuccess: () => { toast({ title: "Record updated" }); refetch(); setForm({}); },
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/pregnancy")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">Pregnancy Record</h1>
      </div>

      <Card className="border-pink-200 bg-pink-50/30">
        <CardContent className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
              <Baby className="w-6 h-6 text-pink-600" />
            </div>
            <div>
              <p className="font-bold text-lg">{rec.patient?.firstName} {rec.patient?.lastName}</p>
              <p className="text-sm text-muted-foreground">Week {rec.currentWeek} — {daysLeft} days until EDD</p>
            </div>
          </div>
          <div className="w-full bg-pink-100 rounded-full h-3 mb-2">
            <div className="bg-pink-500 h-3 rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
            <div><p className="text-xs text-muted-foreground">LMP Date</p><p className="font-medium">{rec.lmpDate}</p></div>
            <div><p className="text-xs text-muted-foreground">EDD</p><p className="font-medium">{rec.eddDate}</p></div>
            <div><p className="text-xs text-muted-foreground">Gravida / Para</p><p className="font-medium">{rec.gravida ?? "—"} / {rec.para ?? "—"}</p></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Clinical Notes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs">Fetal Notes</Label>
            <Textarea value={val("fetalNotes")} onChange={(e) => setForm(f => ({ ...f, fetalNotes: e.target.value }))} rows={3} placeholder="Fetal movement, position, heartbeat..." />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Alerts / Concerns</Label>
            <Textarea value={val("alerts")} onChange={(e) => setForm(f => ({ ...f, alerts: e.target.value }))} rows={2} placeholder="Any alerts or concerns..." />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={update.isPending || Object.keys(form).length === 0}>
          <Save className="w-4 h-4 mr-2" />{update.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}
