import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DEFAULT_IMPLEMENTATION_TASKS } from '@tms/shared';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@nexus.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'System Admin',
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      status: 'ACTIVE',
      employeeId: 'EMP-001',
      department: 'IT',
      designation: 'Super Admin',
      country: 'Singapore',
      timezone: 'Asia/Singapore',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@nexus.local' },
    update: {},
    create: {
      email: 'manager@nexus.local',
      name: 'Priya Sharma',
      passwordHash: await bcrypt.hash('Manager@123', 10),
      role: UserRole.MANAGER,
      status: 'ACTIVE',
      employeeId: 'EMP-002',
      department: 'Delivery',
      designation: 'Project Manager',
      country: 'India',
      timezone: 'Asia/Kolkata',
    },
  });

  const lead = await prisma.user.upsert({
    where: { email: 'lead@nexus.local' },
    update: {},
    create: {
      email: 'lead@nexus.local',
      name: 'Alex Chen',
      passwordHash: await bcrypt.hash('Lead@12345', 10),
      role: UserRole.TEAM_LEAD,
      status: 'ACTIVE',
      employeeId: 'EMP-003',
      department: 'SAP',
      designation: 'Team Lead',
      country: 'Singapore',
      timezone: 'Asia/Singapore',
      reportingManagerId: manager.id,
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: 'employee@nexus.local' },
    update: {},
    create: {
      email: 'employee@nexus.local',
      name: 'Jordan Lee',
      passwordHash: await bcrypt.hash('Employee@123', 10),
      role: UserRole.EMPLOYEE,
      status: 'ACTIVE',
      employeeId: 'EMP-004',
      department: 'SAP',
      designation: 'Consultant',
      country: 'Australia',
      timezone: 'Australia/Sydney',
      reportingManagerId: lead.id,
    },
  });

  const employee2 = await prisma.user.upsert({
    where: { email: 'anita@nexus.local' },
    update: {},
    create: {
      email: 'anita@nexus.local',
      name: 'Anita Rao',
      passwordHash: await bcrypt.hash('Employee@123', 10),
      role: UserRole.EMPLOYEE,
      status: 'ACTIVE',
      employeeId: 'EMP-005',
      department: 'HR',
      designation: 'Analyst',
      country: 'India',
      timezone: 'Asia/Kolkata',
      reportingManagerId: manager.id,
    },
  });

  for (const user of [admin, manager, lead, employee, employee2]) {
    await prisma.dashboardPreference.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        widgets: [
          'totalProjects',
          'activeProjects',
          'delayedProjects',
          'completedProjects',
          'totalTasks',
          'pendingTasks',
          'overdueTasks',
          'todaysTasks',
          'highPriorityTasks',
          'teamPerformance',
          'personalPerformance',
          'projectProgressChart',
          'employeeProductivityChart',
          'taskCompletionChart',
          'priorityDistributionChart',
          'monthlyPerformanceChart',
          'countryWiseProjectsChart',
          'recentActivities',
          'notifications',
          'upcomingDeadlines',
        ],
        theme: 'light',
      },
    });
  }

  const team = await prisma.team.upsert({
    where: { name: 'SAP Team' },
    update: {},
    create: {
      name: 'SAP Team',
      description: 'SuccessFactors implementation specialists',
      managerId: lead.id,
      color: '#0F766E',
      status: 'ACTIVE',
      members: {
        create: [{ userId: lead.id }, { userId: employee.id }, { userId: employee2.id }],
      },
    },
  });

  let project = await prisma.project.findUnique({ where: { code: 'SF-2026' } });
  if (!project) {
    project = await prisma.project.create({
      data: {
        name: 'SAP SuccessFactors',
        code: 'SF-2026',
        customerName: 'Contoso Global',
        client: 'Contoso',
        country: 'Singapore',
        state: 'Central',
        city: 'Singapore',
        startDate: new Date('2026-01-15'),
        endDate: new Date('2026-09-30'),
        managerId: manager.id,
        status: 'ACTIVE',
        type: 'Implementation',
        priority: 'HIGH',
        budget: 450000,
        currency: 'USD',
        description: 'Multi-country SuccessFactors Employee Central rollout.',
        color: '#0F766E',
        modulesIncluded: ['Employee Central', 'Recruiting', 'Onboarding'],
        departments: ['HR', 'Payroll', 'Finance', 'IT'],
        tags: ['SAP', 'HCM', 'Global'],
        notes: 'Priority strategic account',
        members: {
          create: [
            { userId: manager.id },
            { userId: lead.id },
            { userId: employee.id },
            { userId: employee2.id },
          ],
        },
      },
    });

    await prisma.entity.createMany({
      data: [
        {
          name: 'Singapore',
          code: 'SG',
          projectId: project.id,
          country: 'Singapore',
          timezone: 'Asia/Singapore',
          currency: 'SGD',
          language: 'en',
          ownerId: lead.id,
          status: 'ACTIVE',
        },
        {
          name: 'India',
          code: 'IN',
          projectId: project.id,
          country: 'India',
          timezone: 'Asia/Kolkata',
          currency: 'INR',
          language: 'en',
          ownerId: employee2.id,
          status: 'ACTIVE',
        },
        {
          name: 'Australia',
          code: 'AU',
          projectId: project.id,
          country: 'Australia',
          timezone: 'Australia/Sydney',
          currency: 'AUD',
          language: 'en',
          ownerId: employee.id,
          status: 'ACTIVE',
        },
      ],
    });

    const entities = await prisma.entity.findMany({ where: { projectId: project.id } });
    let counter = 1;
    for (const template of DEFAULT_IMPLEMENTATION_TASKS) {
      await prisma.task.create({
        data: {
          taskNumber: `TMS-${String(counter).padStart(5, '0')}`,
          title: template.title,
          description: `Implementation phase: ${template.title}`,
          projectId: project.id,
          entityId: entities[0]?.id,
          createdById: manager.id,
          reporterId: manager.id,
          assigneeId: counter % 2 === 0 ? employee.id : lead.id,
          estimatedHours: template.estimatedHours,
          priority: template.priority as any,
          status: counter <= 2 ? 'COMPLETED' : counter === 3 ? 'IN_PROGRESS' : 'ASSIGNED',
          source: 'PROJECT',
          startDate: new Date('2026-01-15'),
          dueDate: new Date(2026, counter, 15),
          completionPercent: counter <= 2 ? 100 : counter === 3 ? 45 : 0,
          completedAt: counter <= 2 ? new Date() : undefined,
          tags: ['implementation', 'auto'],
        },
      });
      counter += 1;
    }

    await prisma.task.create({
      data: {
        taskNumber: `TMS-${String(counter).padStart(5, '0')}`,
        title: 'Team standup notes consolidation',
        description: 'Visible to all SAP Team members',
        projectId: project.id,
        teamId: team.id,
        isTeamTask: true,
        createdById: employee.id,
        reporterId: employee.id,
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        source: 'MANUAL',
        startDate: new Date(),
        dueDate: new Date(Date.now() + 3 * 86400000),
        tags: ['team'],
      },
    });

    const tasks = await prisma.task.findMany({ where: { projectId: project.id } });
    const completed = tasks.filter((t) => ['COMPLETED', 'CLOSED'].includes(t.status)).length;
    await prisma.project.update({
      where: { id: project.id },
      data: { progress: Math.round((completed / tasks.length) * 1000) / 10 },
    });

    await prisma.milestone.createMany({
      data: [
        {
          name: 'Configuration Complete',
          projectId: project.id,
          dueDate: new Date('2026-04-30'),
          status: 'PENDING',
        },
        {
          name: 'Go Live',
          projectId: project.id,
          dueDate: new Date('2026-08-15'),
          status: 'PENDING',
        },
      ],
    });
  }

  await prisma.project.upsert({
    where: { code: 'PAY-EU' },
    update: {},
    create: {
      name: 'Payroll Harmonization EU',
      code: 'PAY-EU',
      customerName: 'Fabrikam',
      client: 'Fabrikam',
      country: 'Germany',
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-06-30'),
      managerId: manager.id,
      status: 'ACTIVE',
      type: 'Transformation',
      priority: 'MEDIUM',
      budget: 180000,
      currency: 'EUR',
      description: 'EU payroll process harmonization',
      color: '#1D4ED8',
      modulesIncluded: ['Payroll'],
      departments: ['Payroll', 'Finance'],
      tags: ['EU', 'Payroll'],
      members: { create: [{ userId: manager.id }, { userId: employee2.id }] },
    },
  });

  await prisma.taskTemplate.upsert({
    where: { name: 'Standard Implementation' },
    update: {},
    create: {
      name: 'Standard Implementation',
      description: 'Default implementation lifecycle tasks',
      isDefault: true,
      tasks: DEFAULT_IMPLEMENTATION_TASKS as any,
    },
  });

  await prisma.workingHours.deleteMany();
  await prisma.workingHours.createMany({
    data: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
      dayOfWeek,
      startTime: '09:00',
      endTime: '18:00',
      enabled: true,
    })),
  });

  await prisma.holiday.createMany({
    data: [
      { name: 'New Year', date: new Date('2026-01-01'), country: 'Global', recurring: true },
      { name: 'Labour Day', date: new Date('2026-05-01'), country: 'Singapore', recurring: true },
    ],
    skipDuplicates: true,
  });

  await prisma.integrationConfig.upsert({
    where: { provider: 'outlook' },
    update: {},
    create: { provider: 'outlook', enabled: false, metadata: { mode: 'ready' } },
  });
  await prisma.integrationConfig.upsert({
    where: { provider: 'teams' },
    update: {},
    create: { provider: 'teams', enabled: false, metadata: { mode: 'ready' } },
  });

  await prisma.emailSuggestion.create({
    data: {
      subject: 'Action Item: Follow up on SF configuration deadline',
      body: 'Please complete configuration. New client: Contoso Asia. Module: Employee Central. Need by Friday.',
      sender: 'pm@contoso.com',
      recipients: ['manager@nexus.local'],
      receivedAt: new Date(),
      status: 'PENDING',
      suggestedTitle: 'Follow up on SF configuration deadline',
      suggestedType: 'TASK',
      metadata: {
        matchedKeywords: ['action item', 'follow up', 'deadline'],
        lineItems: [
          { type: 'NEW_CLIENT', value: 'Contoso Asia', action: 'ADD_OR_IGNORE' },
          { type: 'NEW_MODULE', value: 'Employee Central', action: 'ADD_OR_IGNORE' },
        ],
      },
    },
  });

  await prisma.teamsSuggestion.create({
    data: {
      message: 'Can you please do the UAT sign-off? Need by Friday for go-live.',
      sender: 'Alex Chen',
      channel: 'SAP-Implementation',
      conversationId: 'teams-msg-001',
      status: 'PENDING',
      suggestedTitle: 'UAT sign-off for go-live',
    },
  });

  await prisma.activity.createMany({
    data: [
      {
        type: 'PROJECT_CREATED',
        message: 'Project SAP SuccessFactors created',
        userId: manager.id,
        projectId: project!.id,
      },
      {
        type: 'TASK_ASSIGNED',
        message: 'Tasks assigned to SAP Team',
        userId: lead.id,
        projectId: project!.id,
      },
    ],
  });

  console.log('Seed complete');
  console.log('Admin:', adminEmail, adminPassword);
  console.log('Manager: manager@nexus.local / Manager@123');
  console.log('Lead: lead@nexus.local / Lead@12345');
  console.log('Employee: employee@nexus.local / Employee@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
