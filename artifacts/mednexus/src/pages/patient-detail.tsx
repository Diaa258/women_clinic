import { useRoute, useLocation } from "wouter";
import { useGetPatientSummary, useListEncounters, useListPrescriptions, useListInvoices, useListPregnancyRecords } from "@workspace/api-client-react";
import { ArrowLeft, Phone, Mail, Calendar, Droplets, Heart, AlertTriangle, Baby, Stethoscope, Pill, Receipt, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_COLORS: Record<string, string> = {
  paid: "bg-green-100 text-green-800", unpaid: "bg-red-100 text-red-800", partial: "bg-yellow-100 text-yellow-800",
};

export default function PatientDetail() {
  const [, params] = useRoute("/patients/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ?? "";

  const { data: summary, isLoading } = useGetPatientSummary(id, { query: { enabled: !!id } });
  const { data: encounters } = useListEncounters({ patientId: id }, { query: { enabled: !!id } });
  const { data: prescriptions } = useListPrescriptions({ patientId: id }, { query: { enabled: !!id } });
  const { data: invoices } = useListInvoices({ patientId: id }, { query: { enabled: !!id } });
  const { data: pregnancies } = useListPregnancyRecords({ patientId: id }, { query: { enabled: !!id } });

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading patient...</div>;
  if (!summary) return <div className="p-6">Patient not found.</div>;

  const patient = summary.patient;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/patients")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{patient.firstName} {patient.lastName}</h1>
          <p className="text-muted-foreground text-sm">Patient profile</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                  {patient.firstName[0]}{patient.lastName[0]}
                </div>
                <div>
                  <p className="font-semibold text-lg">{patient.firstName} {patient.lastName}</p>
                  {patient.bloodGroup && (
                    <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">{patient.bloodGroup}</span>
                  )}
                </div>
              </div>
              {patient.phone && <div className="flex items-center gap-2 text-sm"><Phone className="w-3.5 h-3.5 text-muted-foreground" />{patient.phone}</div>}
              {patient.email && <div className="flex items-center gap-2 text-sm"><Mail className="w-3.5 h-3.5 text-muted-foreground" />{patient.email}</div>}
              {patient.dateOfBirth && <div className="flex items-center gap-2 text-sm"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />{patient.dateOfBirth} ({new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} yrs)</div>}
              {patient.maritalStatus && <div className="text-sm capitalize text-muted-foreground">Marital: {patient.maritalStatus}</div>}
              {patient.address && <div className="text-sm text-muted-foreground">{patient.address}</div>}
            </CardContent>
          </Card>

          {(patient.allergies || patient.chronicDiseases) && (
            <Card className="border-orange-200">
              <CardContent className="p-4 space-y-2">
                {patient.allergies && (
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                    <div><p className="text-xs font-semibold text-orange-600">Allergies</p><p className="text-sm">{patient.allergies}</p></div>
                  </div>
                )}
                {patient.chronicDiseases && (
                  <div className="flex items-start gap-2">
                    <Heart className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                    <div><p className="text-xs font-semibold text-red-600">Chronic Diseases</p><p className="text-sm">{patient.chronicDiseases}</p></div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{summary.totalVisits}</p><p className="text-xs text-muted-foreground">Total Visits</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{summary.pendingInvoices}</p><p className="text-xs text-muted-foreground">Pending Bills</p></CardContent></Card>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Active pregnancy */}
          {summary.activePregnancy && (
            <Card className="border-pink-200 bg-pink-50/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-pink-700">
                  <Baby className="w-4 h-4" /> Active Pregnancy — Week {summary.activePregnancy.currentWeek} / 40
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full bg-pink-100 rounded-full h-2 mb-2">
                  <div className="bg-pink-500 h-2 rounded-full" style={{ width: `${(summary.activePregnancy.currentWeek / 40) * 100}%` }} />
                </div>
                <p className="text-sm text-pink-700">EDD: {summary.activePregnancy.eddDate}</p>
                {summary.activePregnancy.fetalNotes && <p className="text-sm text-muted-foreground mt-1">{summary.activePregnancy.fetalNotes}</p>}
              </CardContent>
            </Card>
          )}

          {/* Encounters */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Recent Visits</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setLocation(`/encounters/new?patientId=${id}`)}>
                <Plus className="w-3 h-3 mr-1" /> New
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {(encounters?.data ?? []).slice(0, 4).map((enc) => (
                <div key={enc.id} className="p-3 rounded-lg border hover:bg-muted/30 cursor-pointer" onClick={() => setLocation(`/encounters/${enc.id}`)}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{new Date(enc.visitDate).toLocaleDateString()}</p>
                    {enc.followUpDate && <p className="text-xs text-muted-foreground">Follow-up: {enc.followUpDate}</p>}
                  </div>
                  {enc.diagnosis && <p className="text-sm text-muted-foreground">{enc.diagnosis}</p>}
                </div>
              ))}
              {(encounters?.data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground py-2">No visits recorded.</p>}
            </CardContent>
          </Card>

          {/* Prescriptions */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2"><Pill className="w-4 h-4" /> Prescriptions</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setLocation(`/prescriptions/new?patientId=${id}`)}>
                <Plus className="w-3 h-3 mr-1" /> New
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {(prescriptions?.data ?? []).slice(0, 3).map((rx) => (
                <div key={rx.id} className="p-3 rounded-lg border hover:bg-muted/30 cursor-pointer" onClick={() => setLocation(`/prescriptions/${rx.id}`)}>
                  <div className="flex justify-between mb-1">
                    <p className="text-sm font-medium">{new Date(rx.createdAt).toLocaleDateString()}</p>
                    <p className="text-xs text-muted-foreground">{(rx.medications as any[]).length} medication(s)</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{(rx.medications as any[])[0]?.medication}</p>
                </div>
              ))}
              {(prescriptions?.data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground py-2">No prescriptions.</p>}
            </CardContent>
          </Card>

          {/* Invoices */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2"><Receipt className="w-4 h-4" /> Invoices</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setLocation(`/billing/new?patientId=${id}`)}>
                <Plus className="w-3 h-3 mr-1" /> New
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {(invoices?.data ?? []).slice(0, 3).map((inv) => (
                <div key={inv.id} className="p-3 rounded-lg border hover:bg-muted/30 cursor-pointer flex items-center justify-between" onClick={() => setLocation(`/billing/${inv.id}`)}>
                  <div>
                    <p className="text-sm font-medium">{new Date(inv.createdAt).toLocaleDateString()}</p>
                    <p className="text-sm text-muted-foreground">SAR {Number(inv.totalAmount).toLocaleString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[inv.status]}`}>{inv.status}</span>
                </div>
              ))}
              {(invoices?.data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground py-2">No invoices.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
