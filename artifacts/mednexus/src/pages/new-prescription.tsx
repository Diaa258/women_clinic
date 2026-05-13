import { useState } from "react";
import { useLocation } from "wouter";
import { useCreatePrescription, useListPatients, useListDoctors, useListBranches } from "@workspace/api-client-react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface MedItem { medication: string; dosage: string; frequency: string; duration: string; notes: string; }

export default function NewPrescription() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreatePrescription();
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});
  const { data: patients } = useListPatients({ limit: 200 });

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [notes, setNotes] = useState("");
  const [meds, setMeds] = useState<MedItem[]>([{ medication: "", dosage: "", frequency: "", duration: "", notes: "" }]);

  const addMed = () => setMeds(m => [...m, { medication: "", dosage: "", frequency: "", duration: "", notes: "" }]);
  const removeMed = (i: number) => setMeds(m => m.filter((_, j) => j !== i));
  const setMed = (i: number, k: keyof MedItem) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setMeds(m => m.map((item, j) => j === i ? { ...item, [k]: e.target.value } : item));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: { patientId, doctorId, branchId, medications: meds, notes } as any }, {
      onSuccess: (rx) => { toast({ title: "Prescription created" }); setLocation(`/prescriptions/${rx.id}`); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/prescriptions")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">New Prescription</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Card><CardContent className="pt-5 grid grid-cols-2 gap-4">
          <div className="space-y-1"><Label>Patient *</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>{(patients?.data ?? []).map(p => <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Branch *</Label>
            <Select value={branchId} onValueChange={setBranchId}>
              <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
              <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-2 space-y-1"><Label>Doctor *</Label>
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
              <SelectContent>{(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent></Card>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Medications</h3>
            <Button type="button" variant="outline" size="sm" onClick={addMed}><Plus className="w-3 h-3 mr-1" />Add</Button>
          </div>
          {meds.map((med, i) => (
            <Card key={i}>
              <CardContent className="pt-4 grid grid-cols-2 gap-3">
                <div className="space-y-1 col-span-2"><Label className="text-xs">Medication *</Label><Input value={med.medication} onChange={setMed(i, "medication")} required /></div>
                <div className="space-y-1"><Label className="text-xs">Dosage</Label><Input value={med.dosage} onChange={setMed(i, "dosage")} placeholder="e.g. 500mg" /></div>
                <div className="space-y-1"><Label className="text-xs">Frequency</Label><Input value={med.frequency} onChange={setMed(i, "frequency")} placeholder="e.g. Twice daily" /></div>
                <div className="space-y-1"><Label className="text-xs">Duration</Label><Input value={med.duration} onChange={setMed(i, "duration")} placeholder="e.g. 7 days" /></div>
                <div className="flex items-end pb-0.5">
                  {meds.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeMed(i)} className="text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></Button>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-1"><Label>General Notes</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} /></div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/prescriptions")}>Cancel</Button>
          <Button type="submit" disabled={create.isPending || !patientId || !doctorId || !branchId}>
            {create.isPending ? "Creating..." : "Create Prescription"}
          </Button>
        </div>
      </form>
    </div>
  );
}
