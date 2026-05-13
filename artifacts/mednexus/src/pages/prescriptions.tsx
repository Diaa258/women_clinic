import { useListPrescriptions } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Plus, Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Prescriptions() {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useListPrescriptions({ limit: 50 });

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Prescriptions</h1><p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} prescriptions</p></div>
        <Button onClick={() => setLocation("/prescriptions/new")}><Plus className="w-4 h-4 mr-2" />New Prescription</Button>
      </div>
      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="space-y-3">
          {(data?.data ?? []).map((rx) => (
            <Card key={rx.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation(`/prescriptions/${rx.id}`)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{rx.patient?.firstName} {rx.patient?.lastName}</p>
                  <p className="text-sm text-muted-foreground">Dr. {rx.doctor?.user?.firstName} {rx.doctor?.user?.lastName} · {new Date(rx.createdAt).toLocaleDateString()}</p>
                  <p className="text-sm text-muted-foreground mt-1">{(rx.medications as any[]).map((m: any) => m.medication).join(", ")}</p>
                </div>
                <span className="text-sm text-muted-foreground">{(rx.medications as any[]).length} meds</span>
              </CardContent>
            </Card>
          ))}
          {(data?.data?.length ?? 0) === 0 && (
            <div className="text-center py-12 text-muted-foreground"><Pill className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No prescriptions</p></div>
          )}
        </div>
      )}
    </div>
  );
}
