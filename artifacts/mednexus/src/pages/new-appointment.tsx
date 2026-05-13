import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useCreateAppointment, useListPatients, useListDoctors, useListBranches } from "@workspace/api-client-react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function NewAppointment() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreateAppointment();
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});
  const { data: patients } = useListPatients({ limit: 200 });

  const [form, setForm] = useState({ patientId: "", doctorId: "", branchId: "", appointmentDate: "", notes: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dateTime = new Date(form.appointmentDate).toISOString();
    create.mutate({ data: { ...form, appointmentDate: dateTime } as any }, {
      onSuccess: () => { toast({ title: "Appointment booked" }); setLocation("/appointments"); },
      onError: () => toast({ title: "Error", description: "Could not book appointment", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/appointments")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">Book Appointment</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardContent className="pt-5 space-y-4">
            <div className="space-y-1">
              <Label>Patient *</Label>
              <Select value={form.patientId} onValueChange={(v) => setForm(f => ({ ...f, patientId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent>{(patients?.data ?? []).map(p => <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} — {p.phone}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Branch *</Label>
              <Select value={form.branchId} onValueChange={(v) => setForm(f => ({ ...f, branchId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Doctor *</Label>
              <Select value={form.doctorId} onValueChange={(v) => setForm(f => ({ ...f, doctorId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                <SelectContent>{(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName} — {d.specialization}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Date & Time *</Label><Input type="datetime-local" value={form.appointmentDate} onChange={set("appointmentDate")} required /></div>
            <div className="space-y-1"><Label>Notes</Label><Textarea value={form.notes} onChange={set("notes")} rows={2} /></div>
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/appointments")}>Cancel</Button>
          <Button type="submit" disabled={create.isPending || !form.patientId || !form.doctorId || !form.branchId || !form.appointmentDate}>
            {create.isPending ? "Booking..." : "Book Appointment"}
          </Button>
        </div>
      </form>
    </div>
  );
}
