import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Zap, Users, QrCode, BarChart3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VOLT — Gym Management ERP" },
      { name: "description", content: "Premium gym management ERP: members, memberships, QR attendance, payments, inventory and reports." },
      { property: "og:title", content: "VOLT Gym Management ERP" },
      { property: "og:description", content: "Run your gym with premium dark-themed all-in-one ERP." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg volt-gradient flex items-center justify-center volt-glow">
            <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bold text-xl tracking-tight">VOLT</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Gym ERP</div>
          </div>
        </div>
        <Link to="/auth">
          <Button className="volt-glow">Staff Sign In</Button>
        </Link>
      </header>
      <main className="container mx-auto px-6 pt-16 pb-24 text-center">
        <div className="inline-block px-3 py-1 rounded-full border border-primary/40 text-primary text-xs uppercase tracking-widest mb-6">
          Premium Gym Management
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Power your gym with <span className="text-primary">VOLT</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-10">
          All-in-one ERP: members, memberships, QR attendance, trainers, payments, inventory,
          and reports — in one dark, premium interface.
        </p>
        <Link to="/auth">
          <Button size="lg" className="volt-glow text-base">Launch Console →</Button>
        </Link>
        <div className="grid md:grid-cols-4 gap-6 mt-20 max-w-5xl mx-auto">
          {[
            { icon: Users, title: "Members CRM", desc: "Full profiles, photos, notes" },
            { icon: QrCode, title: "QR Attendance", desc: "Scan-in with member QR codes" },
            { icon: BarChart3, title: "Reports", desc: "PDF & Excel exports" },
            { icon: ShieldCheck, title: "RBAC", desc: "Admin / Receptionist / Trainer" },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-6 rounded-xl bg-card border border-border">
                <Icon className="w-8 h-8 text-primary mb-3 mx-auto" />
                <div className="font-semibold mb-1">{f.title}</div>
                <div className="text-sm text-muted-foreground">{f.desc}</div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
