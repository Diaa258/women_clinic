import { useState } from "react";
import { useListUsers, useCreateUser, useListBranches } from "@workspace/api-client-react";
import { Plus, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

const ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-purple-100 text-purple-800", branch_manager: "bg-blue-100 text-blue-800",
  doctor: "bg-teal-100 text-teal-800", reception: "bg-orange-100 text-orange-800", patient: "bg-gray-100 text-gray-700",
};

export default function Users() {
  const { toast } = useToast();
  const { data, isLoading, refetch } = useListUsers({ limit: 50 } as any);
  const create = useCreateUser();
  const { data: branches } = useListBranches();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "", role: "", branchId: "" });
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {};
    Object.entries(form).forEach(([k, v]) => { if (v) payload[k] = v; });
    create.mutate({ data: payload as any }, {
      onSuccess: () => { toast({ title: "User created" }); setOpen(false); setForm({ email: "", password: "", firstName: "", lastName: "", role: "", branchId: "" }); refetch(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Users</h1><p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} system users</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Add User</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New User</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>First Name *</Label><Input value={form.firstName} onChange={set("firstName")} required /></div>
                <div className="space-y-1"><Label>Last Name *</Label><Input value={form.lastName} onChange={set("lastName")} required /></div>
              </div>
              <div className="space-y-1"><Label>Email *</Label><Input type="email" value={form.email} onChange={set("email")} required /></div>
              <div className="space-y-1"><Label>Password *</Label><Input type="password" value={form.password} onChange={set("password")} required /></div>
              <div className="space-y-1"><Label>Role *</Label>
                <Select value={form.role} onValueChange={(v) => setForm(f => ({ ...f, role: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                  <SelectContent>{["super_admin","branch_manager","doctor","reception","patient"].map(r => <SelectItem key={r} value={r} className="capitalize">{r.replace("_", " ")}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Branch</Label>
                <Select value={form.branchId} onValueChange={(v) => setForm(f => ({ ...f, branchId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                  <SelectContent>{(branches ?? []).map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex gap-3 pt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={create.isPending || !form.role}>Create User</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="space-y-2">
        {(data?.data ?? []).map((user) => (
          <Card key={user.id}><CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">{user.firstName[0]}{user.lastName[0]}</div>
              <div><p className="font-medium">{user.firstName} {user.lastName}</p><p className="text-sm text-muted-foreground">{user.email}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ROLE_COLORS[user.role] ?? "bg-gray-100"}`}>{user.role.replace("_", " ")}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{user.isActive ? "Active" : "Inactive"}</span>
            </div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}
