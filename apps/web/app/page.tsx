const stats = [
  { label: "Total Projects", value: "42" },
  { label: "Active Projects", value: "26" },
  { label: "Delayed Projects", value: "4" },
  { label: "Completed Projects", value: "12" },
  { label: "Total Tasks", value: "1,298" },
  { label: "Pending Tasks", value: "281" },
  { label: "Overdue Tasks", value: "33" },
  { label: "Today's Tasks", value: "48" },
  { label: "High Priority Tasks", value: "77" },
  { label: "Team Performance", value: "84%" },
  { label: "Personal Performance", value: "88%" }
];

const modules = [
  "Projects",
  "Entities",
  "Tasks",
  "Teams",
  "Employees",
  "Calendar",
  "Reports",
  "Integrations",
  "Settings",
  "Audit Logs"
];

export default function HomePage() {
  const now = new Date();
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 p-6 lg:p-10">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="card flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">Welcome back, Manager</h1>
            <p className="text-sm text-slate-300">
              {now.toLocaleDateString()} • {now.toLocaleTimeString()}
            </p>
          </div>
          <div className="rounded-xl bg-brand-600/20 px-4 py-2 text-sm text-brand-100">
            Centralized Enterprise Task Hub
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {stats.map((item) => (
            <div key={item.label} className="card">
              <p className="text-xs text-slate-400">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <h2 className="text-lg font-semibold text-white">Project Progress</h2>
            <div className="mt-4 space-y-3">
              {[
                ["SAP SuccessFactors - SG", 72],
                ["HRMS Rollout - India", 55],
                ["Payroll Harmonization - AU", 87]
              ].map(([name, value]) => (
                <div key={String(name)} className="space-y-1">
                  <div className="flex justify-between text-sm text-slate-300">
                    <span>{String(name)}</span>
                    <span>{value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-brand-600 transition-all duration-500"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-white">Upcoming Deadlines</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>UAT Sign-off - Jul 12</li>
              <li>Training Completion - Jul 16</li>
              <li>Go Live Checklist - Jul 20</li>
              <li>Hypercare Review - Jul 25</li>
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card">
            <h3 className="text-lg font-semibold text-white">Module Navigation</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {modules.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-white">Recent Activities</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>Task TASK-00087 moved to In Progress</li>
              <li>New entity "Singapore" created in project SAP SF</li>
              <li>Teams message suggested 2 action items</li>
            </ul>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-white">Notifications</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>Approval required for TASK-00102</li>
              <li>3 tasks due tomorrow</li>
              <li>Project timeline updated</li>
            </ul>
          </div>
        </section>
      </section>
    </main>
  );
}
