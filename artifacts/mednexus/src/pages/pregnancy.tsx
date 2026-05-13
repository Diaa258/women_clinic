import { useListPregnancyRecords, useCreatePregnancyRecord, useListPatients, useListBranches, useListDoctors } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { Plus, Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Pregnancy() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListPregnancyRecords({ active: true });
  const create = useCreatePregnancyRecord();
  const { data: patients } = useListPatients({ limit: 200 });
  const { data: branches } = useListBranches();
  const { data: doctors } = useListDoctors({});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId: "", branchId: "", doctorId: "", lmpDate: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: form as any }, {
      onSuccess: () => { toast({ title: "Pregnancy record created" }); setOpen(false); refetch(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Pregnancy Tracking</h1><p className="text-sm text-muted-foreground mt-1">{data?.length ?? 0} active pregnancies</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />New Record</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Pregnancy Record</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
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
              <div className="space-y-1"><Label>Doctor</Label>
                <Select value={form.doctorId} onValueChange={(v) => setForm(f => ({ ...f, doctorId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                  <SelectContent>{(doctors ?? []).map(d => <SelectItem key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>LMP Date *</Label><Input type="date" value={form.lmpDate} onChange={(e) => setForm(f => ({ ...f, lmpDate: e.target.value }))} required /></div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={create.isPending || !form.patientId || !form.branchId || !form.lmpDate}>
                  {create.isPending ? "Creating..." : "Create Record"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(data ?? []).map((rec) => {
            const daysLeft = Math.max(0, Math.ceil((new Date(rec.eddDate).getTime() - Date.now()) / 86400000));
            const pct = Math.min(100, (rec.currentWeek / 40) * 100);
            return (
              <Card key={rec.id} className="cursor-pointer hover:border-pink-300 transition-colors border-pink-100" onClick={() => setLocation(`/pregnancy/${rec.id}`)}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                      <Baby className="w-5 h-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{rec.patient?.firstName} {rec.patient?.lastName}</p>
                      <p className="text-xs text-muted-foreground">Week {rec.currentWeek} of 40</p>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-lg font-bold text-pink-600">{daysLeft}</p>
                      <p className="text-xs text-muted-foreground">days left</p>
                    </div>
                  </div>
                  <div className="w-full bg-pink-100 rounded-full h-2 mb-2">
                    <div className="bg-pink-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">EDD: {rec.eddDate}</p>
                  {rec.alerts && <p className="text-xs text-orange-600 mt-1">{rec.alerts}</p>}
                </CardContent>
              </Card>
            );
          })}
          {(data?.length ?? 0) === 0 && (
            <div className="col-span-3 text-center py-12 text-muted-foreground"><Baby className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No active pregnancies</p></div>
          )}
        </div>
      )}
    </div>
  );
}
