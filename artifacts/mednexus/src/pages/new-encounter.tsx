import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateEncounter, useListPatients, useListDoctors, useListBranches } from "@workspace/api-client-react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function NewEncounter() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreateEncounter();
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});
  const { data: patients } = useListPatients({ limit: 200 });

  const [form, setForm] = useState({ patientId: "", doctorId: "", branchId: "", visitDate: new Date().toISOString().slice(0, 16), symptoms: "", diagnosis: "", clinicalNotes: "", vitalsBp: "", vitalsTemp: "", vitalsWeight: "", vitalsHeight: "", followUpDate: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, any> = {};
    Object.entries(form).forEach(([k, v]) => { if (v) payload[k] = v; });
    payload.visitDate = new Date(form.visitDate).toISOString();
    create.mutate({ data: payload as any }, {
      onSuccess: (enc) => { toast({ title: "Encounter created" }); setLocation(`/encounters/${enc.id}`); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/encounters")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">New Encounter</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Card><CardContent className="pt-5 grid grid-cols-2 gap-4">
          <div className="space-y-1"><Label>Patient *</Label>
            <Select value={form.patientId} onValueChange={(v) => setForm(f => ({ ...f, patientId: v }))}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>{(patients?.data ?? []).map(p => <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Branch *</Label>
            <Select value={form.branchId} onValueChange={(v) => setForm(f => ({ ...f, branchId: v }))}>
              <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
              <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Doctor *</Label>
            <Select value={form.doctorId} onValueChange={(v) => setForm(f => ({ ...f, doctorId: v }))}>
              <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
              <SelectContent>{(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Visit Date/Time *</Label><Input type="datetime-local" value={form.visitDate} onChange={set("visitDate")} required /></div>
          <div className="space-y-1"><Label>BP</Label><Input value={form.vitalsBp} onChange={set("vitalsBp")} placeholder="120/80" /></div>
          <div className="space-y-1"><Label>Temp (°C)</Label><Input type="number" step="0.1" value={form.vitalsTemp} onChange={set("vitalsTemp")} /></div>
          <div className="space-y-1"><Label>Weight (kg)</Label><Input type="number" step="0.1" value={form.vitalsWeight} onChange={set("vitalsWeight")} /></div>
          <div className="space-y-1"><Label>Height (cm)</Label><Input type="number" step="0.1" value={form.vitalsHeight} onChange={set("vitalsHeight")} /></div>
          <div className="col-span-2 space-y-1"><Label>Symptoms</Label><Textarea value={form.symptoms} onChange={set("symptoms")} rows={2} /></div>
          <div className="col-span-2 space-y-1"><Label>Diagnosis</Label><Textarea value={form.diagnosis} onChange={set("diagnosis")} rows={2} /></div>
          <div className="col-span-2 space-y-1"><Label>Clinical Notes</Label><Textarea value={form.clinicalNotes} onChange={set("clinicalNotes")} rows={3} /></div>
          <div className="space-y-1"><Label>Follow-Up Date</Label><Input type="date" value={form.followUpDate} onChange={set("followUpDate")} /></div>
        </CardContent></Card>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/encounters")}>Cancel</Button>
          <Button type="submit" disabled={create.isPending || !form.patientId || !form.doctorId || !form.branchId}>
            {create.isPending ? "Creating..." : "Create Encounter"}
          </Button>
        </div>
      </form>
    </div>
  );
}
