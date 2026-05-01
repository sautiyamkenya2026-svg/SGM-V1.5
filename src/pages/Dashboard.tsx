import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car, Wrench, Clock, AlertTriangle, TrendingUp, Plus, Search, Calendar, Activity, UserX, Timer, CarFront, Cog, Fuel, CircleDollarSign, PackageX } from "lucide-react";
import { activityFeed, bookings, jobs, inventory } from "@/lib/mock-data";
import { useNavigate } from "react-router-dom";

const stats = [
  { label: "Vehicles in garage", value: 12, icon: CarFront },
  { label: "Jobs in progress", value: jobs.filter(j => j.status !== "completed").length, icon: Cog },
  { label: "Waiting approval", value: jobs.filter(j => j.status === "approval").length, icon: Fuel },
  { label: "Today's revenue", value: "KSh 48,200", icon: CircleDollarSign },
  { label: "Low stock alerts", value: inventory.filter(i => i.qty < i.min).length, icon: PackageX },
];

const typeStyles: Record<string, string> = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-primary",
};

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary">Control Room</h1>
          <p className="text-sm text-muted-foreground">Live overview of today's garage operations</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm"><Search className="h-4 w-4 mr-2" />Search vehicle</Button>
          <Button variant="outline" size="sm"><Calendar className="h-4 w-4 mr-2" />Bookings</Button>
          <Button size="sm" onClick={() => navigate("/jobs")} className="bg-gradient-primary shadow-md">
            <Plus className="h-4 w-4 mr-2" />New Job Card
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map(s => (
          <Card key={s.label} className="stat-card bg-gradient-card">
            <div className="flex items-start justify-between">
              <div className="icon-box-lg">
                <s.icon className="h-5 w-5" strokeWidth={2.25} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-primary">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity feed */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="font-semibold">Live Activity</h2>
              <span className="flex h-2 w-2 rounded-full bg-success animate-pulse-soft" />
            </div>
            <Badge variant="secondary">Real-time</Badge>
          </div>
          <div className="space-y-3">
            {activityFeed.map((a, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b last:border-0">
                <div className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${typeStyles[a.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{a.text}</p>
                  <p className="text-xs text-muted-foreground">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right rail */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />Today's bookings</h2>
              <Badge variant="secondary">{bookings.length}</Badge>
            </div>
            <div className="space-y-2">
              {bookings.map(b => (
                <div key={b.plate} className="flex items-center justify-between rounded-md p-2 hover:bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{b.plate}</p>
                    <p className="text-xs text-muted-foreground">{b.customer} · {b.service}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary">{b.time}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 border-warning/50 bg-warning/5">
            <h2 className="font-semibold flex items-center gap-2 mb-3"><Timer className="h-4 w-4 text-warning" />Delayed jobs</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>JOB-0445 · KMCA 99K</span>
                <Badge className="bg-warning text-warning-foreground">+1h 02m</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span>JOB-0443 · KDE 882X</span>
                <Badge className="bg-warning text-warning-foreground">+0h 39m</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-5 border-muted">
            <h2 className="font-semibold flex items-center gap-2 mb-3"><UserX className="h-4 w-4 text-muted-foreground" />Idle mechanics</h2>
            <div className="flex items-center justify-between text-sm">
              <span>Samuel L.</span>
              <span className="text-xs text-muted-foreground">Idle 25m</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
