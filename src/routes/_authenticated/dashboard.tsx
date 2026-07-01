import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Users, CreditCard, DollarSign, Package, TrendingUp } from "lucide-react";
import { currency } from "@/lib/format";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — VOLT" }] }),
  component: Dashboard,
});

function StatCard({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string; hint?: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="text-3xl font-bold mt-1">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </div>
    </Card>
  );
}

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [members, active, today, payments, products] = await Promise.all([
        supabase.from("members").select("id", { count: "exact", head: true }),
        supabase.from("memberships").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("attendance").select("id", { count: "exact", head: true }).gte("check_in", new Date().toISOString().slice(0, 10)),
        supabase.from("payments").select("amount, paid_at").gte("paid_at", new Date(Date.now() - 30 * 86400000).toISOString()),
        supabase.from("products").select("id, stock, low_stock_threshold"),
      ]);
      const revenue = (payments.data ?? []).reduce((s, p) => s + Number(p.amount), 0);
      const lowStock = (products.data ?? []).filter((p) => p.stock <= (p.low_stock_threshold ?? 0)).length;
      return {
        members: members.count ?? 0,
        active: active.count ?? 0,
        today: today.count ?? 0,
        revenue,
        lowStock,
        payments: payments.data ?? [],
      };
    },
  });

  const { data: weekly } = useQuery({
    queryKey: ["weekly-attendance"],
    queryFn: async () => {
      const since = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
      const { data } = await supabase.from("attendance").select("check_in").gte("check_in", since);
      const buckets: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        buckets[d] = 0;
      }
      (data ?? []).forEach((a) => {
        const k = new Date(a.check_in).toISOString().slice(0, 10);
        if (k in buckets) buckets[k]++;
      });
      return Object.entries(buckets).map(([date, count]) => ({
        date: date.slice(5), count,
      }));
    },
  });

  const revenueSeries = (stats?.payments ?? []).reduce<Record<string, number>>((acc, p) => {
    const k = new Date(p.paid_at).toISOString().slice(0, 10);
    acc[k] = (acc[k] ?? 0) + Number(p.amount);
    return acc;
  }, {});
  const revenueData = Object.entries(revenueSeries)
    .sort()
    .slice(-14)
    .map(([date, amount]) => ({ date: date.slice(5), amount }));

  const { data: planDist } = useQuery({
    queryKey: ["plan-dist"],
    queryFn: async () => {
      const { data } = await supabase
        .from("memberships")
        .select("plan_id, membership_plans(name)")
        .eq("status", "active");
      const map: Record<string, number> = {};
      (data ?? []).forEach((m) => {
        const name = (m.membership_plans as unknown as { name: string } | null)?.name ?? "Unknown";
        map[name] = (map[name] ?? 0) + 1;
      });
      return Object.entries(map).map(([name, value]) => ({ name, value }));
    },
  });

  const COLORS = ["oklch(0.62 0.24 25)", "oklch(0.75 0.15 45)", "oklch(0.55 0.18 15)", "oklch(0.7 0.1 30)", "oklch(0.45 0.15 20)"];

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your gym operations" />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatCard icon={Users} label="Members" value={String(stats?.members ?? 0)} />
        <StatCard icon={CreditCard} label="Active" value={String(stats?.active ?? 0)} />
        <StatCard icon={TrendingUp} label="Today Check-ins" value={String(stats?.today ?? 0)} />
        <StatCard icon={DollarSign} label="30d Revenue" value={currency(stats?.revenue ?? 0)} />
        <StatCard icon={Package} label="Low Stock" value={String(stats?.lowStock ?? 0)} hint="Items below threshold" />
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="font-semibold mb-4">Weekly Check-ins</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekly ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.02 20)" />
              <XAxis dataKey="date" stroke="oklch(0.7 0.02 20)" />
              <YAxis stroke="oklch(0.7 0.02 20)" allowDecimals={false} />
              <Tooltip contentStyle={{ background: "oklch(0.19 0.015 20)", border: "1px solid oklch(0.28 0.02 20)" }} />
              <Bar dataKey="count" fill="oklch(0.62 0.24 25)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <div className="font-semibold mb-4">Revenue (last 14 days)</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.02 20)" />
              <XAxis dataKey="date" stroke="oklch(0.7 0.02 20)" />
              <YAxis stroke="oklch(0.7 0.02 20)" />
              <Tooltip contentStyle={{ background: "oklch(0.19 0.015 20)", border: "1px solid oklch(0.28 0.02 20)" }} />
              <Line type="monotone" dataKey="amount" stroke="oklch(0.62 0.24 25)" strokeWidth={2} dot={{ fill: "oklch(0.62 0.24 25)" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5 md:col-span-2">
          <div className="font-semibold mb-4">Active Memberships by Plan</div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={planDist ?? []} dataKey="value" nameKey="name" outerRadius={100} label>
                {(planDist ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip contentStyle={{ background: "oklch(0.19 0.015 20)", border: "1px solid oklch(0.28 0.02 20)" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}