import { useGetDashboardStats, useGetTodayOverview, useGetRevenueChart, useGetDoctorPerformance } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Users, Calendar, Activity, TrendingUp, AlertCircle, Baby } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_COLORS: Record<string, string> = {
  booked: "bg-blue-100 text-blue-800",
  arrived: "bg-yellow-100 text-yellow-800",
  waiting: "bg-orange-100 text-orange-800",
  in_progress: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function StatCard({ title, value, icon: Icon, sub, color = "text-primary" }: { title: string; value: string | number; icon: React.ElementType; sub?: string; color?: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`p-3 rounded-xl bg-primary/10 ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: stats } = useGetDashboardStats({});
  const { data: today } = useGetTodayOverview({});
  const { data: revenue } = useGetRevenueChart({});
  const { data: performance } = useGetDoctorPerformance({});

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Clinical Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Real-time overview of clinic operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Patients" value={stats?.totalPatients ?? 0} icon={Users} />
        <StatCard title="Today's Appointments" value={stats?.totalAppointmentsToday ?? 0} icon={Calendar} />
        <StatCard title="Active Pregnancies" value={stats?.activePregnancies ?? 0} icon={Baby} color="text-pink-500" />
        <StatCard title="Total Revenue" value={`SAR ${(stats?.totalRevenue ?? 0).toLocaleString()}`} icon={TrendingUp} color="text-green-500" sub={`SAR ${(stats?.pendingBills ?? 0).toLocaleString()} pending`} />
      </div>

      {/* Today's Queue + Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Revenue — Last 30 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenue ?? []}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`SAR ${v.toLocaleString()}`, "Revenue"]} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="url(#revGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Queue Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Waiting", value: today?.waitingCount ?? 0, color: "bg-orange-500" },
              { label: "In Progress", value: today?.inProgressCount ?? 0, color: "bg-purple-500" },
              { label: "Completed", value: today?.completedCount ?? 0, color: "bg-green-500" },
              { label: "Arrived", value: today?.arrivedCount ?? 0, color: "bg-yellow-500" },
              { label: "Cancelled", value: today?.cancelledCount ?? 0, color: "bg-red-500" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-sm">{item.label}</span>
                </div>
                <span className="text-sm font-semibold">{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Today's Queue */}
      {(today?.queueEntries?.length ?? 0) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 pr-4">#</th>
                    <th className="text-left py-2 pr-4">Patient</th>
                    <th className="text-left py-2 pr-4">Doctor</th>
                    <th className="text-left py-2 pr-4">Time</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {today?.queueEntries.slice(0, 8).map((entry) => (
                    <tr key={entry.appointmentId} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="py-2.5 pr-4 font-mono text-muted-foreground">{entry.queueNumber ?? "-"}</td>
                      <td className="py-2.5 pr-4 font-medium">{entry.patient?.firstName} {entry.patient?.lastName}</td>
                      <td className="py-2.5 pr-4 text-muted-foreground">Dr. {entry.doctor?.user?.firstName} {entry.doctor?.user?.lastName}</td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{new Date(entry.appointmentDate).toLocaleTimeString("en-SA", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[entry.status] ?? "bg-gray-100 text-gray-700"}`}>
                          {entry.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Doctor Performance */}
      {(performance?.length ?? 0) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Doctor Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 pr-4">Doctor</th>
                    <th className="text-left py-2 pr-4">Specialization</th>
                    <th className="text-right py-2 pr-4">Appointments</th>
                    <th className="text-right py-2 pr-4">Completed</th>
                    <th className="text-right py-2 pr-4">Patients</th>
                    <th className="text-right py-2">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {performance?.map((doc) => (
                    <tr key={doc.doctorId} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="py-2.5 pr-4 font-medium">{doc.doctorName}</td>
                      <td className="py-2.5 pr-4 text-muted-foreground">{doc.specialization}</td>
                      <td className="py-2.5 pr-4 text-right">{doc.totalAppointments}</td>
                      <td className="py-2.5 pr-4 text-right text-green-600 font-medium">{doc.completedAppointments}</td>
                      <td className="py-2.5 pr-4 text-right">{doc.totalPatients}</td>
                      <td className="py-2.5 text-right font-medium">SAR {doc.totalRevenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
