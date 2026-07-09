'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#0ea5e9', '#a855f7', '#64748b'];

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-0">
        <CardTitle className="text-sm font-semibold text-foreground/90">{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64 pt-4">
        <ResponsiveContainer width="100%" height="100%">
          {children as any}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ProjectProgressChart({ data }: { data: { name: string; progress: number }[] }) {
  return (
    <ChartCard title="Project Progress">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
        <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
        <Bar dataKey="progress" fill="#6366f1" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}

export function TaskCompletionChart({ data }: { data: { status: string; count: number }[] }) {
  return (
    <ChartCard title="Task Completion">
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={2}>
          {data.map((entry, index) => (
            <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
      </PieChart>
    </ChartCard>
  );
}

export function PriorityDistributionChart({ data }: { data: { priority: string; count: number }[] }) {
  return (
    <ChartCard title="Priority Distribution">
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="priority" innerRadius={0} outerRadius={80} label>
          {data.map((entry, index) => (
            <Cell key={entry.priority} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
      </PieChart>
    </ChartCard>
  );
}

export function MonthlyPerformanceChart({ data }: { data: { month: string; completed: number }[] }) {
  return (
    <ChartCard title="Monthly Performance">
      <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
        <Line type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ChartCard>
  );
}

export function EmployeeProductivityChart({ data }: { data: { name: string; completedTasks: number }[] }) {
  return (
    <ChartCard title="Employee Productivity">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
        <Bar dataKey="completedTasks" fill="#22c55e" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ChartCard>
  );
}

export function CountryWiseChart({ data }: { data: { country: string; count: number }[] }) {
  return (
    <ChartCard title="Country-wise Projects">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="country" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: '1px solid hsl(var(--border))' }} />
        <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
