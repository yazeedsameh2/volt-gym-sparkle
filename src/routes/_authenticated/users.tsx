import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import { fmtDate } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/users")({
  head: () => ({ meta: [{ title: "Staff & Roles — VOLT" }] }),
  component: Users,
});

function Users() {
  const qc = useQueryClient();
  const { isAdmin } = useAuth();

  const { data: profiles = [] } = useQuery({
    queryKey: ["staff"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*, user_roles(role)").order("created_at");
      return data ?? [];
    },
  });

  const setRole = useMutation({
    mutationFn: async ({ user_id, role }: { user_id: string; role: "admin" | "receptionist" | "trainer" }) => {
      await supabase.from("user_roles").delete().eq("user_id", user_id);
      const { error } = await supabase.from("user_roles").insert({ user_id, role });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Role updated"); qc.invalidateQueries({ queryKey: ["staff"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!isAdmin) return <Card className="p-6">Admin only.</Card>;

  return (
    <div>
      <PageHeader title="Staff & Roles" description="Assign roles to staff accounts" />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Joined</th><th className="p-3">Role</th></tr></thead>
          <tbody>
            {profiles.map((p) => {
              const roles = (p.user_roles as unknown as { role: string }[]) ?? [];
              const role = roles[0]?.role ?? "";
              return (
                <tr key={p.id} className="border-t border-border">
                  <td className="p-3 font-medium">{p.full_name || "—"}</td>
                  <td className="p-3">{p.email}</td>
                  <td className="p-3 text-muted-foreground">{fmtDate(p.created_at)}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Badge>{role || "none"}</Badge>
                      <Select value={role} onValueChange={(v: "admin" | "receptionist" | "trainer") => setRole.mutate({ user_id: p.id, role: v })}>
                        <SelectTrigger className="w-40"><SelectValue placeholder="Change" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="receptionist">Receptionist</SelectItem>
                          <SelectItem value="trainer">Trainer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}