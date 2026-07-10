import { PrismaClient, UserRole, TaskStatus, TaskPriority, TaskSource, ProjectStatus, ProjectPriority } from '../generated';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hash(password: string) {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log('Seeding database...');

  const org = await prisma.organization.upsert({
    where: { slug: 'acme-consulting' },
    update: {},
    create: {
      name: 'Acme Consulting Group',
      slug: 'acme-consulting',
      settings: {
        widgets: {
          totalProjects: true,
          activeProjects: true,
          delayedProjects: true,
          completedProjects: true,
          totalTasks: true,
          pendingTasks: true,
          overdueTasks: true,
          todaysTasks: true,
          highPriorityTasks: true,
          teamPerformance: true,
          personalPerformance: true,
        },
        workingHours: { start: '09:00', end: '18:00', workDays: [1, 2, 3, 4, 5] },
        theme: 'system',
      },
    },
  });

  const [engineering, hr, finance, payroll] = await Promise.all(
    ['Engineering', 'HR', 'Finance', 'Payroll'].map((name) =>
      prisma.department.upsert({
        where: { organizationId_name: { organizationId: org.id, name } },
        update: {},
        create: { organizationId: org.id, name },
      }),
    ),
  );

  const passwordHash = await hash('Password123!');

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@acme.com' },
    update: {},
    create: {
      organizationId: org.id,
      employeeId: 'EMP-0001',
      name: 'Ava Sterling',
      email: 'admin@acme.com',
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      departmentId: engineering.id,
      designation: 'Chief Technology Officer',
      country: 'Singapore',
      timezone: 'Asia/Singapore',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@acme.com' },
    update: {},
    create: {
      organizationId: org.id,
      employeeId: 'EMP-0002',
      name: 'Daniel Cho',
      email: 'manager@acme.com',
      passwordHash,
      role: UserRole.MANAGER,
      departmentId: engineering.id,
      designation: 'Delivery Manager',
      country: 'India',
      timezone: 'Asia/Kolkata',
      reportingManagerId: superAdmin.id,
    },
  });

  const teamLead = await prisma.user.upsert({
    where: { email: 'lead@acme.com' },
    update: {},
    create: {
      organizationId: org.id,
      employeeId: 'EMP-0003',
      name: 'Priya Nair',
      email: 'lead@acme.com',
      passwordHash,
      role: UserRole.TEAM_LEAD,
      departmentId: engineering.id,
      designation: 'SAP Team Lead',
      country: 'India',
      timezone: 'Asia/Kolkata',
      reportingManagerId: manager.id,
    },
  });

  const employeeNames = [
    ['Employee A', 'employeeA@acme.com', engineering.id],
    ['Employee B', 'employeeB@acme.com', engineering.id],
    ['Hana Kobayashi', 'hr@acme.com', hr.id],
    ['Marco Rossi', 'finance@acme.com', finance.id],
    ['Grace Tan', 'payroll@acme.com', payroll.id],
  ] as const;

  const employees = [];
  let idx = 4;
  for (const [name, email, departmentId] of employeeNames) {
    const emp = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        organizationId: org.id,
        employeeId: `EMP-${String(idx).padStart(4, '0')}`,
        name,
        email,
        passwordHash,
        role: UserRole.EMPLOYEE,
        departmentId,
        designation: 'Consultant',
        country: 'India',
        timezone: 'Asia/Kolkata',
        reportingManagerId: teamLead.id,
      },
    });
    employees.push(emp);
    idx++;
  }

  const sapTeam = await prisma.team.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'SAP Team' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'SAP Team',
      description: 'Handles all SAP SuccessFactors implementation workstreams.',
      managerId: manager.id,
      color: '#6366F1',
    },
  });

  const allTeamMembers = [manager, teamLead, ...employees];
  for (const member of allTeamMembers) {
    await prisma.teamMember.upsert({
      where: { teamId_userId: { teamId: sapTeam.id, userId: member.id } },
      update: {},
      create: { teamId: sapTeam.id, userId: member.id },
    });
  }

  // Default implementation task template - auto-applied whenever a project is created.
  const existingTemplate = await prisma.taskTemplate.findFirst({
    where: { organizationId: org.id, isDefault: true },
  });
  if (!existingTemplate) {
    await prisma.taskTemplate.create({
      data: {
        organizationId: org.id,
        name: 'Standard Implementation Lifecycle',
        description: 'Automatically generated for every new project.',
        isDefault: true,
        items: {
          create: [
            { title: 'Kickoff Meeting', order: 1, offsetDaysFromStart: 0, durationDays: 1, defaultPriority: TaskPriority.HIGH },
            { title: 'Requirement Gathering', order: 2, offsetDaysFromStart: 1, durationDays: 7, defaultPriority: TaskPriority.HIGH },
            { title: 'Configuration', order: 3, offsetDaysFromStart: 8, durationDays: 14, defaultPriority: TaskPriority.MEDIUM },
            { title: 'Testing', order: 4, offsetDaysFromStart: 22, durationDays: 7, defaultPriority: TaskPriority.MEDIUM },
            { title: 'Training', order: 5, offsetDaysFromStart: 29, durationDays: 5, defaultPriority: TaskPriority.MEDIUM },
            { title: 'Go Live', order: 6, offsetDaysFromStart: 34, durationDays: 1, defaultPriority: TaskPriority.CRITICAL },
            { title: 'Hypercare', order: 7, offsetDaysFromStart: 35, durationDays: 14, defaultPriority: TaskPriority.HIGH },
            { title: 'Closure', order: 8, offsetDaysFromStart: 49, durationDays: 2, defaultPriority: TaskPriority.LOW },
          ],
        },
      },
    });
  }

  const project = await prisma.project.upsert({
    where: { organizationId_code: { organizationId: org.id, code: 'SF-2026-001' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'SAP SuccessFactors Rollout',
      code: 'SF-2026-001',
      customerName: 'Acme Global Holdings',
      client: 'Acme Global Holdings',
      country: 'Singapore',
      state: 'Central',
      city: 'Singapore',
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-12-31'),
      projectManagerId: manager.id,
      status: ProjectStatus.ACTIVE,
      type: 'Implementation',
      priority: ProjectPriority.HIGH,
      budget: 250000,
      currency: 'USD',
      progressPercent: 35,
      description: 'Multi-country SAP SuccessFactors HCM implementation across APAC entities.',
      color: '#6366F1',
      modulesIncluded: ['Employee Central', 'Payroll', 'Recruiting'],
      tags: ['SAP', 'HCM', 'APAC'],
      notes: 'Priority customer - executive sponsor engaged weekly.',
      createdById: superAdmin.id,
    },
  });

  await prisma.projectTeamAccess.upsert({
    where: { projectId_teamId: { projectId: project.id, teamId: sapTeam.id } },
    update: {},
    create: { projectId: project.id, teamId: sapTeam.id },
  });

  for (const member of [manager, teamLead, ...employees]) {
    await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: project.id, userId: member.id } },
      update: {},
      create: {
        projectId: project.id,
        userId: member.id,
        canEdit: member.role === UserRole.MANAGER,
        canDelete: false,
        canApproveTasks: member.role === UserRole.MANAGER || member.role === UserRole.TEAM_LEAD,
      },
    });
  }

  const entitiesData = [
    { name: 'Singapore', code: 'SG', country: 'Singapore', timezone: 'Asia/Singapore', currency: 'SGD', language: 'English' },
    { name: 'India', code: 'IN', country: 'India', timezone: 'Asia/Kolkata', currency: 'INR', language: 'English' },
    { name: 'Australia', code: 'AU', country: 'Australia', timezone: 'Australia/Sydney', currency: 'AUD', language: 'English' },
  ];
  const entities = [];
  for (const e of entitiesData) {
    const entity = await prisma.projectEntity.upsert({
      where: { projectId_code: { projectId: project.id, code: e.code } },
      update: {},
      create: {
        projectId: project.id,
        name: e.name,
        code: e.code,
        country: e.country,
        timezone: e.timezone,
        currency: e.currency,
        language: e.language,
        startDate: project.startDate,
        endDate: project.endDate,
        ownerId: teamLead.id,
      },
    });
    entities.push(entity);
  }

  const template = await prisma.taskTemplate.findFirst({
    where: { organizationId: org.id, isDefault: true },
    include: { items: { orderBy: { order: 'asc' } } },
  });

  let taskCounter = 1;
  const genTaskNumber = () => `TSK-${String(taskCounter++).padStart(5, '0')}`;

  if (template) {
    const startBase = project.startDate ?? new Date();
    for (const item of template.items) {
      const dueDate = new Date(startBase);
      dueDate.setDate(dueDate.getDate() + item.offsetDaysFromStart + item.durationDays);
      const startDate = new Date(startBase);
      startDate.setDate(startDate.getDate() + item.offsetDaysFromStart);

      await prisma.task.create({
        data: {
          organizationId: org.id,
          taskNumber: genTaskNumber(),
          title: item.title,
          description: `Auto-generated from "${template.name}" template.`,
          projectId: project.id,
          entityId: entities[0].id,
          priority: item.defaultPriority,
          status: item.order <= 2 ? TaskStatus.IN_PROGRESS : TaskStatus.NEW,
          source: TaskSource.PROJECT,
          startDate,
          dueDate,
          assigneeId: [manager, teamLead, ...employees][item.order % 4].id,
          reporterId: manager.id,
          createdById: superAdmin.id,
          completionPercent: item.order === 1 ? 100 : item.order === 2 ? 40 : 0,
        },
      });
    }
  }

  // A few ad-hoc / manual / team tasks for demo richness.
  await prisma.task.create({
    data: {
      organizationId: org.id,
      taskNumber: genTaskNumber(),
      title: 'Prepare payroll data mapping sheet',
      description: 'Map legacy payroll fields to SuccessFactors Employee Central fields for the India entity.',
      projectId: project.id,
      entityId: entities[1].id,
      priority: TaskPriority.HIGH,
      status: TaskStatus.ASSIGNED,
      source: TaskSource.MANUAL,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      assigneeId: employees[0].id,
      reporterId: teamLead.id,
      createdById: teamLead.id,
      tags: ['payroll', 'data-mapping'],
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      taskNumber: genTaskNumber(),
      title: 'Sync with client on Go-Live readiness',
      description: 'Follow up requested via email from the client stakeholder.',
      projectId: project.id,
      entityId: entities[0].id,
      priority: TaskPriority.CRITICAL,
      status: TaskStatus.OPEN,
      source: TaskSource.EMAIL,
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      assigneeId: manager.id,
      reporterId: manager.id,
      createdById: manager.id,
      tags: ['client', 'go-live'],
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      taskNumber: genTaskNumber(),
      title: 'Weekly SAP Team sync notes',
      description: 'Shared team task - everyone posts blockers and updates here.',
      projectId: project.id,
      teamId: sapTeam.id,
      isTeamTask: true,
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.IN_PROGRESS,
      source: TaskSource.MANUAL,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      reporterId: teamLead.id,
      createdById: teamLead.id,
    },
  });

  await prisma.linkedEmail.create({
    data: {
      subject: 'New Client Onboarding - Globex Corp (Recruiting Module)',
      sender: 'stakeholder@globex.com',
      recipients: ['manager@acme.com'],
      bodyPreview:
        'Hi team, we would like to onboard Globex Corp as a new client for the Recruiting module starting next quarter...',
      receivedAt: new Date(),
      suggestedTask: true,
      detectedEntity: 'New client detected: Globex Corp / Module: Recruiting',
    },
  });

  await prisma.holiday.createMany({
    data: [
      { organizationId: org.id, name: 'New Year', date: new Date('2026-01-01'), country: 'Global' },
      { organizationId: org.id, name: 'National Day', date: new Date('2026-08-09'), country: 'Singapore' },
    ],
    skipDuplicates: true,
  });

  await prisma.integrationConfig.upsert({
    where: { organizationId_provider: { organizationId: org.id, provider: 'OUTLOOK' } },
    update: {},
    create: { organizationId: org.id, provider: 'OUTLOOK', status: 'DISCONNECTED' },
  });
  await prisma.integrationConfig.upsert({
    where: { organizationId_provider: { organizationId: org.id, provider: 'TEAMS' } },
    update: {},
    create: { organizationId: org.id, provider: 'TEAMS', status: 'DISCONNECTED' },
  });

  console.log('Seed complete.');
  console.log('Demo logins (password: Password123!):');
  console.log('  Super Admin -> admin@acme.com');
  console.log('  Manager     -> manager@acme.com');
  console.log('  Team Lead   -> lead@acme.com');
  console.log('  Employee    -> employeeA@acme.com');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
