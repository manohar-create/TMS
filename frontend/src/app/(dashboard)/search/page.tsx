"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import Link from "next/link";
import { Search } from "lucide-react";

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";

  const { data, isLoading } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchApi.search(q).then((r) => r.data),
    enabled: !!q,
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  if (!q) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
        <p>Enter a search term in the header</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {data?.projects?.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Projects ({data.projects.length})</h3>
            <div className="space-y-2">
              {data.projects.map((p: { id: string; name: string; code: string; status: string }) => (
                <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                  <span className="text-sm font-medium">{p.name} ({p.code})</span>
                  <StatusBadge status={p.status} />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      {data?.tasks?.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Tasks ({data.tasks.length})</h3>
            <div className="space-y-2">
              {data.tasks.map((t: { id: string; title: string; status: string; taskNumber: number }) => (
                <Link key={t.id} href={`/tasks/${t.id}`} className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                  <span className="text-sm font-medium">#{t.taskNumber} {t.title}</span>
                  <StatusBadge status={t.status} />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      {data?.users?.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Employees ({data.users.length})</h3>
            <div className="space-y-2">
              {data.users.map((u: { id: string; name: string; email: string; department?: string }) => (
                <div key={u.id} className="flex items-center justify-between p-2">
                  <span className="text-sm font-medium">{u.name}</span>
                  <span className="text-xs text-muted-foreground">{u.email} · {u.department}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      {!data?.projects?.length && !data?.tasks?.length && !data?.users?.length && (
        <p className="text-center py-12 text-muted-foreground">No results found</p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Search Results</h1>
        <p className="text-muted-foreground">Search across projects, tasks, and employees</p>
      </div>
      <Suspense fallback={<div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
