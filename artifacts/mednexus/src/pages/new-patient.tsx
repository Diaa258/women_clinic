import { useState } from "react";
import { useLocation } from "wouter";
import { useCreatePatient, useListBranches, useListDoctors } from "@workspace/api-client-react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function NewPatient() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreatePatient();
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});

  const [form, setForm] = useState({
    firstName: "", lastName: "", phone: "", email: "",
    dateOfBirth: "", nationalId: "", address: "",
    bloodGroup: "", maritalStatus: "", allergies: "",
    chronicDiseases: "", branchId: "", assignedDoctorId: "",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {};
    Object.entries(form).forEach(([k, v]) => { if (v) payload[k] = v; });
    create.mutate({ data: payload as any }, {
      onSuccess: (p) => { toast({ title: "Patient registered" }); setLocation(`/patients/${p.id}`); },
      onError: () => toast({ title: "Error", description: "Could not register patient", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/patients")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">Register New Patient</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader><CardTitle className="text-sm">Personal Information</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label>First Name *</Label><Input value={form.firstName} onChange={set("firstName")} required /></div>
            <div className="space-y-1"><Label>Last Name *</Label><Input value={form.lastName} onChange={set("lastName")} required /></div>
            <div className="space-y-1"><Label>Phone *</Label><Input value={form.phone} onChange={set("phone")} required /></div>
            <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email} onChange={set("email")} /></div>
            <div className="space-y-1"><Label>Date of Birth</Label><Input type="date" value={form.dateOfBirth} onChange={set("dateOfBirth")} /></div>
            <div className="space-y-1"><Label>National ID</Label><Input value={form.nationalId} onChange={set("nationalId")} /></div>
            <div className="col-span-2 space-y-1"><Label>Address</Label><Input value={form.address} onChange={set("address")} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Medical Information</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Blood Group</Label>
              <Select value={form.bloodGroup} onValueChange={(v) => setForm(f => ({ ...f, bloodGroup: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Marital Status</Label>
              <Select value={form.maritalStatus} onValueChange={(v) => setForm(f => ({ ...f, maritalStatus: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{["single","married","divorced","widowed"].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1"><Label>Allergies</Label><Textarea value={form.allergies} onChange={set("allergies")} rows={2} placeholder="List known allergies..." /></div>
            <div className="col-span-2 space-y-1"><Label>Chronic Diseases</Label><Textarea value={form.chronicDiseases} onChange={set("chronicDiseases")} rows={2} placeholder="List chronic conditions..." /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Assignment</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Branch *</Label>
              <Select value={form.branchId} onValueChange={(v) => setForm(f => ({ ...f, branchId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Assigned Doctor</Label>
              <Select value={form.assignedDoctorId} onValueChange={(v) => setForm(f => ({ ...f, assignedDoctorId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                <SelectContent>{(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/patients")}>Cancel</Button>
          <Button type="submit" disabled={create.isPending || !form.branchId}>
            {create.isPending ? "Registering..." : "Register Patient"}
          </Button>
        </div>
      </form>
    </div>
  );
}
