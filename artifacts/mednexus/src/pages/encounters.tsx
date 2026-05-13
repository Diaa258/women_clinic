import { useListEncounters } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Plus, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Encounters() {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useListEncounters({ limit: 50 });

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Encounters</h1><p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} clinical visits</p></div>
        <Button onClick={() => setLocation("/encounters/new")}><Plus className="w-4 h-4 mr-2" />New Encounter</Button>
      </div>
      {isLoading ? <div className="text-center py-12 text-muted-foreground">Loading...</div> : (
        <div className="space-y-3">
          {(data?.data ?? []).map((enc) => (
            <Card key={enc.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation(`/encounters/${enc.id}`)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{enc.patient?.firstName} {enc.patient?.lastName}</p>
                  <p className="text-sm text-muted-foreground">Dr. {enc.doctor?.user?.firstName} {enc.doctor?.user?.lastName} · {new Date(enc.visitDate).toLocaleDateString()}</p>
                  {enc.diagnosis && <p className="text-sm text-muted-foreground mt-1">{enc.diagnosis}</p>}
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  {enc.vitalsBp && <p>BP: {enc.vitalsBp}</p>}
                  {enc.followUpDate && <p className="text-xs mt-1">Follow-up: {enc.followUpDate}</p>}
                </div>
              </CardContent>
            </Card>
          ))}
          {(data?.data?.length ?? 0) === 0 && (
            <div className="text-center py-12 text-muted-foreground"><Stethoscope className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No encounters recorded</p></div>
          )}
        </div>
      )}
    </div>
  );
}
