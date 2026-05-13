import { useListDoctors, useCreateDoctor, useListUsers, useListBranches } from "@workspace/api-client-react";
import { useState } from "react";
import { Plus, UserCheck, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function Doctors() {
  const { toast } = useToast();
  const { data: doctors, isLoading, refetch } = useListDoctors({});
  const create = useCreateDoctor();
  const { data: users } = useListUsers({ role: "doctor", limit: 100 });
  const { data: branches } = useListBranches();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ userId: "", branchId: "", specialization: "", licenseNumber: "", consultationFee: "", workingDays: "", startTime: "", endTime: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, any> = {};
    Object.entries(form).forEach(([k, v]) => { if (v) payload[k] = v; });
    if (payload.consultationFee) payload.consultationFee = Number(payload.consultationFee);
    create.mutate({ data: payload as any }, {
      onSuccess: () => { toast({ title: "Doctor profile created" }); setOpen(false); refetch(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Doctors</h1><p className="text-sm text-muted-foreground mt-1">{doctors?.length ?? 0} doctors</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Doctor</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Doctor Profile</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="space-y-1"><Label>User Account *</Label>
                <Select value={form.userId} onValueChange={(v) => setForm(f => ({ ...f, userId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
                  <SelectContent>{(users?.data ?? []).map(u => <SelectItem key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.email}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Branch *</Label>
                <Select value={form.branchId} onValueChange={(v) => setForm(f => ({ ...f, branchId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Specialization *</Label><Input value={form.specialization} onChange={set("specialization")} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>License No.</Label><Input value={form.licenseNumber} onChange={set("licenseNumber")} /></div>
                <div className="space-y-1"><Label>Consultation Fee</Label><Input type="number" value={form.consultationFee} onChange={set("consultationFee")} /></div>
                <div className="space-y-1"><Label>Start Time</Label><Input type="time" value={form.startTime} onChange={set("startTime")} /></div>
                <div className="space-y-1"><Label>End Time</Label><Input type="time" value={form.endTime} onChange={set("endTime")} /></div>
              </div>
              <div className="flex gap-3 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={create.isPending || !form.userId || !form.branchId || !form.specialization}>Create</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(doctors ?? []).map((doc) => (
          <Card key={doc.id}><CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                {doc.user?.firstName?.[0]}{doc.user?.lastName?.[0]}
              </div>
              <div>
                <p className="font-semibold">Dr. {doc.user?.firstName} {doc.user?.lastName}</p>
                <p className="text-sm text-muted-foreground">{doc.specialization}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-y-1 text-sm">
              {doc.licenseNumber && <div className="text-muted-foreground">License: <span className="text-foreground">{doc.licenseNumber}</span></div>}
              {doc.consultationFee && <div className="flex items-center gap-1 text-muted-foreground"><DollarSign className="w-3.5 h-3.5" />EGP {Number(doc.consultationFee).toLocaleString()}</div>}
              {(doc.startTime || doc.endTime) && <div className="flex items-center gap-1 text-muted-foreground col-span-2"><Clock className="w-3.5 h-3.5" />{doc.startTime} – {doc.endTime}</div>}
              {doc.workingDays && <div className="text-muted-foreground col-span-2">Days: {doc.workingDays}</div>}
            </div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}
