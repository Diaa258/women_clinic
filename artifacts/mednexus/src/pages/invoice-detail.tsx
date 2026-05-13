import { useRoute, useLocation } from "wouter";
import { useGetInvoice, useUpdateInvoice } from "@workspace/api-client-react";
import { useState } from "react";
import { ArrowLeft, Printer, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  paid: "bg-green-100 text-green-800", unpaid: "bg-red-100 text-red-800", partial: "bg-yellow-100 text-yellow-800",
};

export default function InvoiceDetail() {
  const [, params] = useRoute("/billing/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const id = params?.id ?? "";
  const { data: inv, refetch } = useGetInvoice(id, { query: { enabled: !!id } });
  const update = useUpdateInvoice();
  const [paidAmount, setPaidAmount] = useState("");
  const [status, setStatus] = useState("");

  if (!inv) return <div className="p-6 text-muted-foreground">Loading...</div>;

  const handleSave = () => {
    const data: Record<string, any> = {};
    if (paidAmount) data.paidAmount = Number(paidAmount);
    if (status) data.status = status;
    update.mutate({ id, data: data as any }, {
      onSuccess: () => { toast({ title: "Invoice updated" }); refetch(); setPaidAmount(""); setStatus(""); },
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/billing")}><ArrowLeft className="w-4 h-4" /></Button>
          <h1 className="text-2xl font-bold">Invoice</h1>
        </div>
        <Button variant="outline" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" />Print</Button>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b">
            <div>
              <p className="text-xs text-muted-foreground">Patient</p>
              <p className="font-semibold">{inv.patient?.firstName} {inv.patient?.lastName}</p>
              <p className="text-sm text-muted-foreground">{inv.patient?.phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Date</p>
              <p className="font-medium">{new Date(inv.createdAt).toLocaleDateString()}</p>
              <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[inv.status]}`}>{inv.status}</span>
            </div>
          </div>

          <table className="w-full text-sm">
            <thead><tr className="border-b text-muted-foreground text-left"><th className="pb-2 pr-4">Description</th><th className="pb-2 pr-4 text-right">Qty</th><th className="pb-2 text-right">Amount</th></tr></thead>
            <tbody>
              {(inv.items as any[]).map((item: any, i: number) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2 pr-4">{item.description}</td>
                  <td className="py-2 pr-4 text-right">{item.quantity ?? 1}</td>
                  <td className="py-2 text-right">SAR {(item.amount * (item.quantity ?? 1)).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-3 border-t space-y-1 text-sm">
            <div className="flex justify-between"><span>Total</span><span className="font-bold">SAR {Number(inv.totalAmount).toLocaleString()}</span></div>
            <div className="flex justify-between text-green-600"><span>Paid</span><span className="font-semibold">SAR {Number(inv.paidAmount).toLocaleString()}</span></div>
            <div className="flex justify-between text-red-600 font-semibold"><span>Balance</span><span>SAR {(Number(inv.totalAmount) - Number(inv.paidAmount)).toLocaleString()}</span></div>
          </div>
        </CardContent>
      </Card>

      {inv.status !== "paid" && (
        <Card>
          <CardContent className="pt-5 space-y-4">
            <h3 className="font-semibold text-sm">Record Payment</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-xs">Paid Amount (SAR)</Label><Input type="number" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} placeholder="0.00" /></div>
              <div className="space-y-1"><Label className="text-xs">Status</Label>
                <Select value={status || "_keep"} onValueChange={(v) => setStatus(v === "_keep" ? "" : v)}>
                  <SelectTrigger><SelectValue placeholder="Keep current" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_keep">Keep current</SelectItem>
                    {["paid","unpaid","partial"].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSave} disabled={update.isPending || (!paidAmount && !status)}>
              <Save className="w-4 h-4 mr-2" />{update.isPending ? "Saving..." : "Save Payment"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
