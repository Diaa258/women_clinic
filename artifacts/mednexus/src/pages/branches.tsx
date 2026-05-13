import { useState } from "react";
import { useListBranches, useCreateBranch, useUpdateBranch } from "@workspace/api-client-react";
import { Plus, Building, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function Branches() {
  const { toast } = useToast();
  const { data: branches, isLoading, refetch } = useListBranches();
  const create = useCreateBranch();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", phone: "", email: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: form as any }, {
      onSuccess: () => { toast({ title: "Branch created" }); setOpen(false); setForm({ name: "", address: "", phone: "", email: "" }); refetch(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Branches</h1><p className="text-sm text-muted-foreground mt-1">{branches?.length ?? 0} clinic locations</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add Branch</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Branch</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1"><Label>Name *</Label><Input value={form.name} onChange={set("name")} required /></div>
              <div className="space-y-1"><Label>Address</Label><Input value={form.address} onChange={set("address")} /></div>
              <div className="space-y-1"><Label>Phone</Label><Input value={form.phone} onChange={set("phone")} /></div>
              <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email} onChange={set("email")} /></div>
              <div className="flex gap-3 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={create.isPending}>Create</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(branches ?? []).map((b) => (
          <Card key={b.id}><CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Building className="w-5 h-5 text-primary" /></div>
              <div><p className="font-semibold">{b.name}</p><span className={`text-xs px-2 py-0.5 rounded-full ${b.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{b.isActive ? "Active" : "Inactive"}</span></div>
            </div>
            {b.address && <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><MapPin className="w-3.5 h-3.5" />{b.address}</div>}
            {b.phone && <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1"><Phone className="w-3.5 h-3.5" />{b.phone}</div>}
            {b.email && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Mail className="w-3.5 h-3.5" />{b.email}</div>}
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}
