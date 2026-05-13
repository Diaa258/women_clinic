import { useRoute, useLocation } from "wouter";
import { useGetEncounter, useUpdateEncounter } from "@workspace/api-client-react";
import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function EncounterDetail() {
  const [, params] = useRoute("/encounters/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const id = params?.id ?? "";
  const { data: enc, refetch } = useGetEncounter(id, { query: { enabled: !!id } });
  const update = useUpdateEncounter();

  const [form, setForm] = useState<Record<string, string>>({});
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  if (!enc) return <div className="p-6 text-muted-foreground">Loading encounter...</div>;

  const val = (k: string): string => form[k] !== undefined ? form[k] : (enc as any)[k] ?? "";

  const handleSave = () => {
    update.mutate({ id, data: form as any }, {
      onSuccess: () => { toast({ title: "Encounter updated" }); refetch(); setForm({}); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/encounters")}><ArrowLeft className="w-4 h-4" /></Button>
        <div>
          <h1 className="text-2xl font-bold">Encounter — {new Date(enc.visitDate).toLocaleDateString()}</h1>
          <p className="text-muted-foreground text-sm">{enc.patient?.firstName} {enc.patient?.lastName} · Dr. {enc.doctor?.user?.firstName} {enc.doctor?.user?.lastName}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card>
          <CardHeader><CardTitle className="text-sm">Vitals</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs">Blood Pressure</Label><Input value={val("vitalsBp")} onChange={set("vitalsBp")} placeholder="120/80" /></div>
            <div className="space-y-1"><Label className="text-xs">Temperature (°C)</Label><Input type="number" step="0.1" value={val("vitalsTemp")} onChange={set("vitalsTemp")} /></div>
            <div className="space-y-1"><Label className="text-xs">Weight (kg)</Label><Input type="number" step="0.1" value={val("vitalsWeight")} onChange={set("vitalsWeight")} /></div>
            <div className="space-y-1"><Label className="text-xs">Height (cm)</Label><Input type="number" step="0.1" value={val("vitalsHeight")} onChange={set("vitalsHeight")} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Follow-Up</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1"><Label className="text-xs">Follow-Up Date</Label><Input type="date" value={val("followUpDate")} onChange={set("followUpDate")} /></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Clinical Notes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1"><Label className="text-xs">Symptoms</Label><Textarea value={val("symptoms")} onChange={set("symptoms")} rows={2} /></div>
          <div className="space-y-1"><Label className="text-xs">Diagnosis</Label><Textarea value={val("diagnosis")} onChange={set("diagnosis")} rows={2} /></div>
          <div className="space-y-1"><Label className="text-xs">Clinical Notes</Label><Textarea value={val("clinicalNotes")} onChange={set("clinicalNotes")} rows={4} /></div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={update.isPending || Object.keys(form).length === 0}>
          <Save className="w-4 h-4 mr-2" />{update.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
