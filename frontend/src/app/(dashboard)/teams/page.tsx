"use client";

import { useQuery } from "@tanstack/react-query";
import { teamsApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Plus } from "lucide-react";
import Link from "next/link";

export default function TeamsPage() {
  const { data: teams, isLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: () => teamsApi.list().then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Teams</h1>
          <p className="text-muted-foreground">Collaborate with your implementation teams</p>
        </div>
        <Button><Plus className="h-4 w-4" /> New Team</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(teams || []).map((t: {
            id: string; name: string; description?: string; color: string; status: string;
            manager?: { name: string }; _count: { members: number; tasks: number };
          }) => (
            <Link key={t.id} href={`/teams/${t.id}`}>
              <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: t.color + "20", color: t.color }}>
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{t.name}</h3>
                      <p className="text-xs text-muted-foreground">{t.manager?.name || "No manager"}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{t.description || "No description"}</p>
                  <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                    <span>{t._count.members} members</span>
                    <span>{t._count.tasks} tasks</span>
                    <span className="capitalize">{t.status.toLowerCase()}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
