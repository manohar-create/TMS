import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data (idempotent seed)
  await prisma.$transaction([
    prisma.activity.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.timeLog.deleteMany(),
    prisma.taskDependency.deleteMany(),
    prisma.checklistItem.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.attachment.deleteMany(),
    prisma.task.deleteMany(),
    prisma.milestone.deleteMany(),
    prisma.entity.deleteMany(),
    prisma.projectMember.deleteMany(),
    prisma.teamMember.deleteMany(),
    prisma.team.deleteMany(),
    prisma.project.deleteMany(),
    prisma.emailInbox.deleteMany(),
    prisma.invitation.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const password = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Alice Admin",
      email: "admin@tms.com",
      passwordHash: password,
      employeeId: "EMP-001",
      department: "Management",
      designation: "Super Admin",
      country: "Singapore",
      timezone: "Asia/Singapore",
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    },
  });

  const manager = await prisma.user.create({
    data: {
      name: "Michael Manager",
      email: "manager@tms.com",
      passwordHash: password,
      employeeId: "EMP-002",
      department: "Delivery",
      designation: "Project Manager",
      country: "India",
      timezone: "Asia/Kolkata",
      role: "MANAGER",
      status: "ACTIVE",
      reportingManagerId: admin.id,
    },
  });

  const lead = await prisma.user.create({
    data: {
      name: "Lena Lead",
      email: "lead@tms.com",
      passwordHash: password,
      employeeId: "EMP-003",
      department: "SAP",
      designation: "Team Lead",
      country: "India",
      timezone: "Asia/Kolkata",
      role: "TEAM_LEAD",
      status: "ACTIVE",
      reportingManagerId: manager.id,
    },
  });

  const emp1 = await prisma.user.create({
    data: {
      name: "Evan Employee",
      email: "employee@tms.com",
      passwordHash: password,
      employeeId: "EMP-004",
      department: "SAP",
      designation: "Consultant",
      country: "Australia",
      timezone: "Australia/Sydney",
      role: "EMPLOYEE",
      status: "ACTIVE",
      reportingManagerId: lead.id,
    },
  });

  const emp2 = await prisma.user.create({
    data: {
      name: "Priya Patel",
      email: "priya@tms.com",
      passwordHash: password,
      employeeId: "EMP-005",
      department: "Finance",
      designation: "Functional Consultant",
      country: "India",
      timezone: "Asia/Kolkata",
      role: "EMPLOYEE",
      status: "ACTIVE",
      reportingManagerId: lead.id,
    },
  });

  const allUsers = [admin, manager, lead, emp1, emp2];

  // Teams
  const sapTeam = await prisma.team.create({
    data: {
      name: "SAP Implementation Team",
      description: "Core SAP SuccessFactors delivery team",
      managerId: manager.id,
      color: "#6366f1",
      members: {
        create: [
          { userId: lead.id },
          { userId: emp1.id },
          { userId: emp2.id },
          { userId: manager.id },
        ],
      },
    },
  });

  await prisma.team.create({
    data: {
      name: "Finance & Payroll",
      description: "Finance, Payroll and HR configuration",
      managerId: manager.id,
      color: "#0ea5e9",
      members: { create: [{ userId: emp2.id }, { userId: lead.id }] },
    },
  });

  // Projects with entities + auto-generated implementation tasks
  const IMPLEMENTATION = [
    "Kickoff Meeting",
    "Requirement Gathering",
    "Configuration",
    "Testing",
    "Training",
    "Go Live",
    "Hypercare",
    "Closure",
  ];

  let taskSeq = 1000;
  const nextCode = () => `TSK-${++taskSeq}`;

  const projectsData = [
    {
      name: "SAP SuccessFactors Rollout",
      code: "SAP-SF-01",
      customerName: "Globex Corporation",
      country: "Singapore",
      status: "ACTIVE",
      type: "IMPLEMENTATION",
      priority: "HIGH",
      color: "#6366f1",
      entities: ["Singapore", "India", "Australia"],
    },
    {
      name: "Oracle ERP Migration",
      code: "ORA-ERP-02",
      customerName: "Initech",
      country: "United States",
      status: "DELAYED",
      type: "MIGRATION",
      priority: "CRITICAL",
      color: "#ef4444",
      entities: ["US East", "US West"],
    },
    {
      name: "Payroll Automation",
      code: "PAY-AUTO-03",
      customerName: "Umbrella Ltd",
      country: "United Kingdom",
      status: "COMPLETED",
      type: "IMPLEMENTATION",
      priority: "MEDIUM",
      color: "#10b981",
      entities: ["London"],
    },
  ];

  for (const p of projectsData) {
    const project = await prisma.project.create({
      data: {
        name: p.name,
        code: p.code,
        customerName: p.customerName,
        client: p.customerName,
        country: p.country,
        startDate: daysFromNow(-20),
        endDate: daysFromNow(90),
        managerId: manager.id,
        createdById: manager.id,
        status: p.status,
        type: p.type,
        priority: p.priority,
        budget: 250000,
        currency: "USD",
        color: p.color,
        description: `${p.name} implementation project for ${p.customerName}.`,
        modules: JSON.stringify(["Core", "Reporting", "Integrations"]),
        departments: JSON.stringify(["SAP", "Finance"]),
        tags: JSON.stringify(["enterprise", p.type.toLowerCase()]),
        members: {
          create: allUsers.map((u) => ({
            userId: u.id,
            permissions: JSON.stringify({
              view: true,
              edit: u.role !== "EMPLOYEE",
              delete: u.role === "SUPER_ADMIN",
              createTasks: true,
              uploadDocuments: true,
              approveTasks: u.role === "TEAM_LEAD" || u.role === "MANAGER",
            }),
          })),
        },
      },
    });

    const entities = [];
    let entIdx = 0;
    for (const en of p.entities) {
      entIdx++;
      const entity = await prisma.entity.create({
        data: {
          projectId: project.id,
          name: en,
          code: `${p.code}-E${entIdx}`,
          country: en,
          status: "ACTIVE",
          ownerId: lead.id,
        },
      });
      entities.push(entity);
    }

    // Milestone
    const milestone = await prisma.milestone.create({
      data: {
        projectId: project.id,
        name: "Go Live",
        dueDate: daysFromNow(60),
        status: "OPEN",
      },
    });

    // Auto-generated implementation tasks
    let idx = 0;
    for (const title of IMPLEMENTATION) {
      const isDone = p.status === "COMPLETED" || idx < 2;
      const assignee = [lead, emp1, emp2][idx % 3];
      await prisma.task.create({
        data: {
          code: nextCode(),
          title,
          description: `${title} for ${p.name}.`,
          projectId: project.id,
          entityId: entities[0]?.id,
          milestoneId: title === "Go Live" ? milestone.id : undefined,
          type: "TASK",
          assigneeId: assignee.id,
          reporterId: manager.id,
          createdById: manager.id,
          visibility: "PROJECT",
          startDate: daysFromNow(idx * 8 - 20),
          dueDate: daysFromNow(idx * 8 - 5),
          estimatedHours: 16,
          actualHours: isDone ? 14 : 4,
          priority: idx === 0 ? "HIGH" : "MEDIUM",
          status: isDone ? "COMPLETED" : idx === 2 ? "IN_PROGRESS" : "NEW",
          source: "PROJECT",
          completion: isDone ? 100 : idx === 2 ? 45 : 0,
          tags: JSON.stringify(["implementation"]),
        },
      });
      idx++;
    }
  }

  // A few extra ad-hoc tasks (individual + team + overdue + today)
  const firstProject = await prisma.project.findFirst();
  await prisma.task.create({
    data: {
      code: nextCode(),
      title: "Fix payroll tax calculation bug",
      description: "Critical bug in AU payroll tax computation.",
      projectId: firstProject?.id,
      type: "BUG",
      assigneeId: emp1.id,
      reporterId: lead.id,
      createdById: lead.id,
      visibility: "INDIVIDUAL",
      dueDate: daysFromNow(-2),
      priority: "CRITICAL",
      status: "IN_PROGRESS",
      source: "MANUAL",
      completion: 60,
    },
  });

  await prisma.task.create({
    data: {
      code: nextCode(),
      title: "Prepare weekly status deck",
      projectId: firstProject?.id,
      teamId: sapTeam.id,
      type: "TASK",
      assigneeId: emp2.id,
      reporterId: manager.id,
      createdById: manager.id,
      visibility: "TEAM",
      dueDate: new Date(),
      priority: "HIGH",
      status: "ASSIGNED",
      source: "TEAMS",
      completion: 0,
      approvalRequired: true,
      approvalStatus: "PENDING",
    },
  });

  // Email inbox suggestions
  await prisma.emailInbox.createMany({
    data: [
      {
        subject: "Action Item: Please configure new India entity before Friday",
        body: "Hi team, we have a new client requirement. Please add the India Payroll module. Deadline Friday.",
        sender: "client@globex.com",
        recipients: "delivery@tms.com",
        source: "OUTLOOK",
        detected: JSON.stringify({
          keywords: ["Action Item", "Please", "Deadline"],
          suggestedClient: "Globex Corporation",
          suggestedModule: "India Payroll",
        }),
        status: "SUGGESTED",
      },
      {
        subject: "Follow up on UAT sign-off",
        body: "Can you follow up with the finance team on the UAT sign-off? Need by Wednesday.",
        sender: "pm@initech.com",
        recipients: "delivery@tms.com",
        source: "TEAMS",
        detected: JSON.stringify({ keywords: ["Follow up", "Can you", "Need by"] }),
        status: "SUGGESTED",
      },
    ],
  });

  // Notifications + activity for admin/manager
  await prisma.notification.createMany({
    data: [
      {
        userId: emp1.id,
        type: "TASK_ASSIGNED",
        title: "New task assigned",
        body: "You have been assigned 'Fix payroll tax calculation bug'",
        link: "/tasks",
      },
      {
        userId: manager.id,
        type: "APPROVAL",
        title: "Approval required",
        body: "'Prepare weekly status deck' needs your approval",
        link: "/tasks",
      },
    ],
  });

  console.log("✅ Seed complete.");
  console.log("\nLogin credentials (password: password123):");
  console.log("  Super Admin : admin@tms.com");
  console.log("  Manager     : manager@tms.com");
  console.log("  Team Lead   : lead@tms.com");
  console.log("  Employee    : employee@tms.com");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
