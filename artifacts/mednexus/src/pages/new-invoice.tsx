import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateInvoice, useListPatients, useListBranches } from "@workspace/api-client-react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface LineItem { description: string; amount: number; quantity: number; }

export default function NewInvoice() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const create = useCreateInvoice();
  const { data: branches } = useListBranches();
  const { data: patients } = useListPatients({ limit: 200 });

  const [patientId, setPatientId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [items, setItems] = useState<LineItem[]>([{ description: "", amount: 0, quantity: 1 }]);

  const addItem = () => setItems(i => [...i, { description: "", amount: 0, quantity: 1 }]);
  const removeItem = (i: number) => setItems(it => it.filter((_, j) => j !== i));
  const setItem = (i: number, k: keyof LineItem, v: string | number) => setItems(it => it.map((item, j) => j === i ? { ...item, [k]: v } : item));

  const total = items.reduce((s, i) => s + i.amount * i.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ data: { patientId, branchId, items } as any }, {
      onSuccess: (inv) => { toast({ title: "Invoice created" }); setLocation(`/billing/${inv.id}`); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6 max-w-xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/billing")}><ArrowLeft className="w-4 h-4" /></Button>
        <h1 className="text-2xl font-bold">New Invoice</h1>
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
        </CardContent></Card>

        <div className="space-y-3">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Line Items</h3><Button type="button" variant="outline" size="sm" onClick={addItem}><Plus className="w-3 h-3 mr-1" />Add Item</Button></div>
          {items.map((item, i) => (
            <Card key={i}><CardContent className="pt-4 grid grid-cols-5 gap-2 items-end">
              <div className="col-span-2 space-y-1"><Label className="text-xs">Description</Label><Input value={item.description} onChange={(e) => setItem(i, "description", e.target.value)} required /></div>
              <div className="space-y-1"><Label className="text-xs">Amount</Label><Input type="number" step="0.01" value={item.amount} onChange={(e) => setItem(i, "amount", Number(e.target.value))} /></div>
              <div className="space-y-1"><Label className="text-xs">Qty</Label><Input type="number" min="1" value={item.quantity} onChange={(e) => setItem(i, "quantity", Number(e.target.value))} /></div>
              <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(i)} disabled={items.length === 1} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
            </CardContent></Card>
          ))}
          <div className="text-right font-bold text-lg">Total: EGP {total.toLocaleString()}</div>
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/billing")}>Cancel</Button>
          <Button type="submit" disabled={create.isPending || !patientId || !branchId}>{create.isPending ? "Creating..." : "Create Invoice"}</Button>
        </div>
      </form>
    </div>
  );
}
