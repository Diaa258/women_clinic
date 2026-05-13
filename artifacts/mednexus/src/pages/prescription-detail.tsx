import { useRoute, useLocation } from "wouter";
import { useGetPrescription } from "@workspace/api-client-react";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrescriptionDetail() {
  const [, params] = useRoute("/prescriptions/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ?? "";
  const { data: rx } = useGetPrescription(id, { query: { enabled: !!id } });

  if (!rx) return <div className="p-6 text-muted-foreground">Loading...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/prescriptions")}><ArrowLeft className="w-4 h-4" /></Button>
          <h1 className="text-2xl font-bold">Prescription</h1>
        </div>
        <Button variant="outline" onClick={() => window.print()}><Printer className="w-4 h-4 mr-2" />Print</Button>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b">
            <div>
              <p className="text-xs text-muted-foreground">Patient</p>
              <p className="font-semibold">{rx.patient?.firstName} {rx.patient?.lastName}</p>
              <p className="text-sm text-muted-foreground">{rx.patient?.phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Prescribed By</p>
              <p className="font-semibold">Dr. {rx.doctor?.user?.firstName} {rx.doctor?.user?.lastName}</p>
              <p className="text-sm text-muted-foreground">{rx.doctor?.specialization}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Date</p>
              <p className="font-medium">{new Date(rx.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Medications</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 pr-4">Medication</th>
                  <th className="pb-2 pr-4">Dosage</th>
                  <th className="pb-2 pr-4">Frequency</th>
                  <th className="pb-2">Duration</th>
                </tr>
              </thead>
              <tbody>
                {(rx.medications as any[]).map((med: any, i: number) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{med.medication}</td>
                    <td className="py-2 pr-4">{med.dosage}</td>
                    <td className="py-2 pr-4">{med.frequency}</td>
                    <td className="py-2">{med.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rx.notes && (
            <div className="pt-3 border-t">
              <p className="text-xs text-muted-foreground mb-1">Notes</p>
              <p className="text-sm">{rx.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
