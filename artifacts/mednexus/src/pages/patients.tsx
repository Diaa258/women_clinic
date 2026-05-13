import { useState } from "react";
import { useLocation } from "wouter";
import { useListPatients } from "@workspace/api-client-react";
import { Search, Plus, ChevronRight, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const BLOOD_COLORS: Record<string, string> = {
  "A+": "bg-red-100 text-red-700", "A-": "bg-red-50 text-red-600",
  "B+": "bg-blue-100 text-blue-700", "B-": "bg-blue-50 text-blue-600",
  "O+": "bg-green-100 text-green-700", "O-": "bg-green-50 text-green-600",
  "AB+": "bg-purple-100 text-purple-700", "AB-": "bg-purple-50 text-purple-600",
};

export default function Patients() {
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const { data, isLoading } = useListPatients({ search: search || undefined, limit: 50 });

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patients</h1>
          <p className="text-muted-foreground text-sm mt-1">{data?.total ?? 0} registered patients</p>
        </div>
        <Button onClick={() => setLocation("/patients/new")}>
          <Plus className="w-4 h-4 mr-2" />
          Register Patient
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, phone or national ID..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">Loading patients...</div>
      ) : (
        <div className="grid gap-3">
          {(data?.data ?? []).map((patient) => (
            <Card key={patient.id} className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setLocation(`/patients/${patient.id}`)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                    {patient.firstName[0]}{patient.lastName[0]}
                  </div>
                  <div>
                    <p className="font-semibold">{patient.firstName} {patient.lastName}</p>
                    <p className="text-sm text-muted-foreground">{patient.phone} {patient.nationalId ? `· ${patient.nationalId}` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {patient.bloodGroup && (
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${BLOOD_COLORS[patient.bloodGroup] ?? "bg-gray-100 text-gray-600"}`}>
                      {patient.bloodGroup}
                    </span>
                  )}
                  {patient.maritalStatus && (
                    <span className="text-xs text-muted-foreground capitalize">{patient.maritalStatus}</span>
                  )}
                  {patient.dateOfBirth && (
                    <span className="text-xs text-muted-foreground">
                      {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} yrs
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
          {(data?.data?.length ?? 0) === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No patients found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
