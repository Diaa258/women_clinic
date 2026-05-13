import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthGuard } from "@/components/auth-guard";
import { MainLayout } from "@/components/layout/main-layout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Patients from "@/pages/patients";
import PatientDetail from "@/pages/patient-detail";
import NewPatient from "@/pages/new-patient";
import Appointments from "@/pages/appointments";
import NewAppointment from "@/pages/new-appointment";
import Queue from "@/pages/queue";
import Encounters from "@/pages/encounters";
import EncounterDetail from "@/pages/encounter-detail";
import NewEncounter from "@/pages/new-encounter";
import Prescriptions from "@/pages/prescriptions";
import PrescriptionDetail from "@/pages/prescription-detail";
import NewPrescription from "@/pages/new-prescription";
import Pregnancy from "@/pages/pregnancy";
import PregnancyDetail from "@/pages/pregnancy-detail";
import Billing from "@/pages/billing";
import InvoiceDetail from "@/pages/invoice-detail";
import NewInvoice from "@/pages/new-invoice";
import Branches from "@/pages/branches";
import Users from "@/pages/users";
import Doctors from "@/pages/doctors";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function ProtectedRoutes() {
  return (
    <AuthGuard>
      <MainLayout>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/patients/new" component={NewPatient} />
          <Route path="/patients/:id" component={PatientDetail} />
          <Route path="/patients" component={Patients} />
          <Route path="/appointments/new" component={NewAppointment} />
          <Route path="/appointments" component={Appointments} />
          <Route path="/queue" component={Queue} />
          <Route path="/encounters/new" component={NewEncounter} />
          <Route path="/encounters/:id" component={EncounterDetail} />
          <Route path="/encounters" component={Encounters} />
          <Route path="/prescriptions/new" component={NewPrescription} />
          <Route path="/prescriptions/:id" component={PrescriptionDetail} />
          <Route path="/prescriptions" component={Prescriptions} />
          <Route path="/pregnancy/:id" component={PregnancyDetail} />
          <Route path="/pregnancy" component={Pregnancy} />
          <Route path="/billing/new" component={NewInvoice} />
          <Route path="/billing/:id" component={InvoiceDetail} />
          <Route path="/billing" component={Billing} />
          <Route path="/branches" component={Branches} />
          <Route path="/users" component={Users} />
          <Route path="/doctors" component={Doctors} />
          <Route path="/" component={Dashboard} />
          <Route component={NotFound} />
        </Switch>
      </MainLayout>
    </AuthGuard>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
