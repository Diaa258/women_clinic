import { useListInvoices } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Plus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

const STATUS_COLORS: Record<string, string> = {
  paid: "bg-green-100 text-green-800", unpaid: "bg-red-100 text-red-800", partial: "bg-yellow-100 text-yellow-800",
};

export default function Billing() {
  const [, setLocation] = useLocation();
  const [statusFilter, setStatusFilter] = useState("_all");
  const { data, isLoading } = useListInvoices({ status: statusFilter === "_all" ? undefined : statusFilter, limit: 50 });

  const totalRevenue = (data?.data ?? []).reduce((s, i) => s + Number(i.paidAmount), 0);
  const totalPending = (data?.data ?? []).reduce((s, i) => s + (Number(i.totalAmount) - Number(i.paidAmount)), 0);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Billing</h1>
          <p className="text-sm text-muted-foreground mt-1">EGP {totalRevenue.toLocaleString()} collected · EGP {totalPending.toLocaleString()} pending</p>
        </div>
        <Button onClick={() => setLocation("/billing/new")}><Plus className="w-4 h-4 mr-2" />New Invoice</Button>
      </div>

      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="_all">All statuses</SelectItem>
          {["paid","unpaid","partial"].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
        </SelectContent>
      </Select>

      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="space-y-2">
          {(data?.data ?? []).map((inv) => (
            <Card key={inv.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation(`/billing/${inv.id}`)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{inv.patient?.firstName} {inv.patient?.lastName}</p>
                  <p className="text-sm text-muted-foreground">{new Date(inv.createdAt).toLocaleDateString()} · {(inv.items as any[]).length} item(s)</p>
                </div>
                <div className="text-right flex items-center gap-4">
                  <div>
                    <p className="font-bold">EGP {Number(inv.totalAmount).toLocaleString()}</p>
                    {inv.status === "partial" && <p className="text-xs text-muted-foreground">Paid: EGP {Number(inv.paidAmount).toLocaleString()}</p>}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[inv.status]}`}>{inv.status}</span>
                </div>
              </CardContent>
            </Card>
          ))}
          {(data?.data?.length ?? 0) === 0 && (
            <div className="text-center py-12 text-muted-foreground"><Receipt className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No invoices found</p></div>
          )}
        </div>
      )}
    </div>
  );
}
