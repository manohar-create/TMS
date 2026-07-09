/* Seed data: demo users for every role, an implementation template,
   projects with entities/teams/tasks, and sample integration suggestions. */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const day = (offset: number) => new Date(Date.now() + offset * 86400000);

async function main() {
  console.log('Seeding TaskFlow…');
  const password = await bcrypt.hash('Password123!', 10);

  // ─── Users ───
  const [admin, manager, lead, emma, raj, mei, liam, sofia] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@taskflow.io' },
      update: {},
      create: {
        email: 'admin@taskflow.io', name: 'Alex Morgan', employeeId: 'EMP-001',
        role: 'SUPER_ADMIN', passwordHash: password, department: 'IT',
        designation: 'Head of Delivery', country: 'Singapore', timezone: 'Asia/Singapore',
      },
    }),
    prisma.user.upsert({
      where: { email: 'manager@taskflow.io' },
      update: {},
      create: {
        email: 'manager@taskflow.io', name: 'Priya Sharma', employeeId: 'EMP-002',
        role: 'MANAGER', passwordHash: password, department: 'PMO',
        designation: 'Senior Project Manager', country: 'India', timezone: 'Asia/Kolkata',
      },
    }),
    prisma.user.upsert({
      where: { email: 'lead@taskflow.io' },
      update: {},
      create: {
        email: 'lead@taskflow.io', name: 'Daniel Chen', employeeId: 'EMP-003',
        role: 'TEAM_LEAD', passwordHash: password, department: 'SAP',
        designation: 'SAP Team Lead', country: 'Singapore', timezone: 'Asia/Singapore',
      },
    }),
    prisma.user.upsert({
      where: { email: 'emma@taskflow.io' },
      update: {},
      create: {
        email: 'emma@taskflow.io', name: 'Emma Wilson', employeeId: 'EMP-004',
        role: 'EMPLOYEE', passwordHash: password, department: 'SAP',
        designation: 'SAP Consultant', country: 'Australia', timezone: 'Australia/Sydney',
      },
    }),
    prisma.user.upsert({
      where: { email: 'raj@taskflow.io' },
      update: {},
      create: {
        email: 'raj@taskflow.io', name: 'Raj Patel', employeeId: 'EMP-005',
        role: 'EMPLOYEE', passwordHash: password, department: 'Payroll',
        designation: 'Payroll Analyst', country: 'India', timezone: 'Asia/Kolkata',
      },
    }),
    prisma.user.upsert({
      where: { email: 'mei@taskflow.io' },
      update: {},
      create: {
        email: 'mei@taskflow.io', name: 'Mei Lin', employeeId: 'EMP-006',
        role: 'EMPLOYEE', passwordHash: password, department: 'HR',
        designation: 'HRIS Specialist', country: 'Singapore', timezone: 'Asia/Singapore',
      },
    }),
    prisma.user.upsert({
      where: { email: 'liam@taskflow.io' },
      update: {},
      create: {
        email: 'liam@taskflow.io', name: 'Liam O\'Brien', employeeId: 'EMP-007',
        role: 'EMPLOYEE', passwordHash: password, department: 'Finance',
        designation: 'Finance Consultant', country: 'Australia', timezone: 'Australia/Sydney',
      },
    }),
    prisma.user.upsert({
      where: { email: 'sofia@taskflow.io' },
      update: {},
      create: {
        email: 'sofia@taskflow.io', name: 'Sofia García', employeeId: 'EMP-008',
        role: 'EMPLOYEE', passwordHash: password, department: 'SAP',
        designation: 'Integration Consultant', country: 'Spain', timezone: 'Europe/Madrid',
      },
    }),
  ]);
  await prisma.user.update({ where: { id: lead.id }, data: { reportingToId: manager.id } });
  for (const u of [emma, raj, mei, liam, sofia]) {
    await prisma.user.update({ where: { id: u.id }, data: { reportingToId: lead.id } });
  }

  // ─── Default implementation template ───
  const templateExists = await prisma.taskTemplate.findFirst({ where: { isDefault: true } });
  if (!templateExists) {
    await prisma.taskTemplate.create({
      data: {
        name: 'SAP Implementation Plan',
        description: 'Standard implementation lifecycle applied to every new project',
        isDefault: true,
        items: {
          create: [
            { title: 'Kickoff Meeting', order: 0, offsetDays: 0, durationDays: 2, priority: 'HIGH', estimatedHours: 8, description: 'Project kickoff with all stakeholders' },
            { title: 'Requirement Gathering', order: 1, offsetDays: 2, durationDays: 10, priority: 'HIGH', estimatedHours: 60, description: 'Workshops and requirement documentation' },
            { title: 'Configuration', order: 2, offsetDays: 12, durationDays: 20, priority: 'HIGH', estimatedHours: 120, description: 'System configuration per approved requirements' },
            { title: 'Testing', order: 3, offsetDays: 32, durationDays: 12, priority: 'CRITICAL', estimatedHours: 80, description: 'Unit, integration and UAT cycles' },
            { title: 'Training', order: 4, offsetDays: 44, durationDays: 5, priority: 'MEDIUM', estimatedHours: 24, description: 'Key-user and end-user training' },
            { title: 'Go Live', order: 5, offsetDays: 49, durationDays: 2, priority: 'CRITICAL', estimatedHours: 16, description: 'Cutover and production go-live' },
            { title: 'Hypercare', order: 6, offsetDays: 51, durationDays: 15, priority: 'HIGH', estimatedHours: 60, description: 'Post go-live support period' },
            { title: 'Closure', order: 7, offsetDays: 66, durationDays: 3, priority: 'MEDIUM', estimatedHours: 8, description: 'Sign-off, documentation and handover' },
          ],
        },
      },
    });
  }

  if (await prisma.project.count() > 0) {
    console.log('Projects already seeded, skipping.');
    return;
  }

  // ─── Project 1: SAP SuccessFactors (multi-entity) ───
  const sf = await prisma.project.create({
    data: {
      name: 'SAP SuccessFactors Rollout', code: 'SF-2026', customerName: 'GlobalTech Holdings',
      client: 'GlobalTech', country: 'Singapore', state: '', city: 'Singapore',
      startDate: day(-40), endDate: day(50), managerId: manager.id, status: 'ACTIVE',
      type: 'Implementation', priority: 'HIGH', budget: 450000, currency: 'USD',
      description: 'Global rollout of SAP SuccessFactors Employee Central and Payroll across APAC entities.',
      color: '#6366f1', modulesIncluded: ['Employee Central', 'Payroll', 'Time Off', 'Onboarding'],
      departments: ['SAP', 'HR', 'Payroll'], tags: ['sap', 'hcm', 'apac'], createdById: admin.id,
      members: {
        create: [
          { userId: lead.id, canEdit: true, canApprove: true },
          { userId: emma.id }, { userId: raj.id }, { userId: mei.id }, { userId: sofia.id },
        ],
      },
    },
  });

  const [sg, ind, aus] = await Promise.all([
    prisma.entity.create({
      data: {
        projectId: sf.id, name: 'Singapore', code: 'SF-SG', country: 'Singapore',
        timezone: 'Asia/Singapore', currency: 'SGD', language: 'English',
        startDate: day(-40), endDate: day(10), status: 'ACTIVE', ownerId: lead.id,
        description: 'Singapore headquarters entity — pilot rollout.',
      },
    }),
    prisma.entity.create({
      data: {
        projectId: sf.id, name: 'India', code: 'SF-IN', country: 'India',
        timezone: 'Asia/Kolkata', currency: 'INR', language: 'English',
        startDate: day(-20), endDate: day(30), status: 'ACTIVE', ownerId: manager.id,
        description: 'India entity — includes payroll localization.',
      },
    }),
    prisma.entity.create({
      data: {
        projectId: sf.id, name: 'Australia', code: 'SF-AU', country: 'Australia',
        timezone: 'Australia/Sydney', currency: 'AUD', language: 'English',
        startDate: day(0), endDate: day(50), status: 'ACTIVE', ownerId: emma.id,
        description: 'Australia entity — phase 2.',
      },
    }),
  ]);

  const goLive = await prisma.milestone.create({
    data: { projectId: sf.id, name: 'Singapore Go-Live', dueDate: day(12), description: 'Pilot entity production cutover' },
  });
  await prisma.milestone.create({
    data: { projectId: sf.id, name: 'UAT Sign-off — India', dueDate: day(25) },
  });

  // ─── Project 2: Payroll migration ───
  const payroll = await prisma.project.create({
    data: {
      name: 'ADP Payroll Migration', code: 'ADP-2026', customerName: 'Nexus Manufacturing',
      client: 'Nexus', country: 'Australia', city: 'Melbourne',
      startDate: day(-90), endDate: day(-5), managerId: manager.id, status: 'DELAYED',
      type: 'Migration', priority: 'CRITICAL', budget: 180000, currency: 'AUD',
      description: 'Migration from legacy payroll to ADP GlobalView.',
      color: '#f59e0b', modulesIncluded: ['Payroll', 'Time'], departments: ['Payroll', 'Finance'],
      tags: ['payroll', 'migration'], createdById: manager.id,
      members: { create: [{ userId: raj.id }, { userId: liam.id, canApprove: true }] },
    },
  });

  // ─── Project 3: completed ───
  await prisma.project.create({
    data: {
      name: 'Workday HCM Support', code: 'WD-2025', customerName: 'Orion Retail Group',
      client: 'Orion', country: 'Spain', city: 'Madrid',
      startDate: day(-200), endDate: day(-30), managerId: manager.id, status: 'COMPLETED',
      type: 'Support', priority: 'MEDIUM', budget: 90000, currency: 'EUR', progress: 100,
      description: 'Annual managed support for Workday HCM.', color: '#10b981',
      modulesIncluded: ['Core HCM'], departments: ['HR'], tags: ['workday', 'support'],
      createdById: admin.id, members: { create: [{ userId: mei.id }, { userId: sofia.id }] },
    },
  });

  // ─── Team ───
  const sapTeam = await prisma.team.create({
    data: {
      name: 'SAP Team', description: 'SuccessFactors implementation squad', managerId: lead.id,
      projectId: sf.id, color: '#6366f1',
      members: {
        create: [
          { userId: lead.id, isLead: true }, { userId: emma.id }, { userId: raj.id },
          { userId: mei.id }, { userId: sofia.id },
        ],
      },
    },
  });
  await prisma.team.create({
    data: {
      name: 'Payroll Squad', description: 'Payroll migration and localization team',
      managerId: manager.id, projectId: payroll.id, color: '#f59e0b',
      members: { create: [{ userId: raj.id, isLead: true }, { userId: liam.id }] },
    },
  });

  // ─── Tasks ───
  const mk = (data: any) => prisma.task.create({ data });

  const kickoff = await mk({
    title: 'Kickoff Meeting', projectId: sf.id, entityId: sg.id, status: 'COMPLETED',
    priority: 'HIGH', source: 'PROJECT', type: 'DELIVERABLE', assigneeId: manager.id,
    reporterId: manager.id, createdById: admin.id, startDate: day(-40), dueDate: day(-38),
    completedAt: day(-38), completionPct: 100, estimatedHours: 8, actualHours: 6,
    description: 'Project kickoff with GlobalTech stakeholders across all entities.',
  });
  const reqTask = await mk({
    title: 'Requirement Gathering — Singapore', projectId: sf.id, entityId: sg.id,
    status: 'COMPLETED', priority: 'HIGH', source: 'PROJECT', assigneeId: mei.id,
    reporterId: lead.id, createdById: lead.id, startDate: day(-38), dueDate: day(-25),
    completedAt: day(-26), completionPct: 100, estimatedHours: 60, actualHours: 52,
    module: 'Employee Central',
  });
  const configTask = await mk({
    title: 'Configure Employee Central — Singapore', projectId: sf.id, entityId: sg.id,
    status: 'IN_PROGRESS', priority: 'HIGH', source: 'PROJECT', assigneeId: emma.id,
    reporterId: lead.id, createdById: lead.id, startDate: day(-25), dueDate: day(5),
    completionPct: 70, estimatedHours: 120, actualHours: 85, module: 'Employee Central',
    milestoneId: goLive.id, sprint: 'Sprint 4',
    tags: ['configuration', 'ec'],
  });
  await prisma.taskDependency.create({ data: { taskId: configTask.id, blockerId: reqTask.id } });

  const uat = await mk({
    title: 'UAT Cycle 1 — Singapore', projectId: sf.id, entityId: sg.id, status: 'WAITING',
    priority: 'CRITICAL', source: 'PROJECT', assigneeId: mei.id, reporterId: lead.id,
    createdById: lead.id, startDate: day(3), dueDate: day(10), estimatedHours: 40,
    approvalRequired: true, milestoneId: goLive.id, module: 'Employee Central',
  });
  await prisma.taskDependency.create({ data: { taskId: uat.id, blockerId: configTask.id } });

  await mk({
    title: 'Payroll schema localization — India', projectId: sf.id, entityId: ind.id,
    status: 'IN_PROGRESS', priority: 'HIGH', source: 'MANUAL', assigneeId: raj.id,
    reporterId: lead.id, createdById: lead.id, startDate: day(-10), dueDate: day(8),
    completionPct: 40, estimatedHours: 80, actualHours: 30, module: 'Payroll', sprint: 'Sprint 4',
  });
  await mk({
    title: 'Data migration mapping — Australia', projectId: sf.id, entityId: aus.id,
    status: 'ASSIGNED', priority: 'MEDIUM', source: 'MANUAL', assigneeId: emma.id,
    reporterId: lead.id, createdById: lead.id, startDate: day(2), dueDate: day(20),
    estimatedHours: 40, module: 'Employee Central',
  });
  await mk({
    title: 'Fix integration auth failure (SFAPI)', projectId: sf.id, entityId: sg.id,
    status: 'BLOCKED', priority: 'CRITICAL', source: 'EMAIL', type: 'BUG', assigneeId: sofia.id,
    reporterId: lead.id, createdById: lead.id, startDate: day(-4), dueDate: day(-1),
    estimatedHours: 12, actualHours: 9, module: 'Integration Center',
    description: 'OAuth token renewal fails for the SFAPI integration user. Waiting on client basis team.',
    sourceRef: { source: 'EMAIL', sender: 'basis@globaltech.com' },
  });
  await mk({
    title: 'Weekly status report to client', projectId: sf.id, status: 'ASSIGNED',
    priority: 'MEDIUM', source: 'RECURRING', recurrence: 'WEEKLY', assigneeId: manager.id,
    reporterId: manager.id, createdById: manager.id, dueDate: day(2), estimatedHours: 2,
  });

  // team task (visible to all SAP Team members)
  const teamTask = await mk({
    title: 'Prepare go-live readiness checklist', teamId: sapTeam.id, projectId: sf.id,
    status: 'IN_PROGRESS', priority: 'HIGH', source: 'MANUAL', assigneeId: lead.id,
    reporterId: lead.id, createdById: emma.id, dueDate: day(6), completionPct: 30,
    description: 'Collaborative checklist covering cutover, comms, and rollback plan.',
  });
  await prisma.checklistItem.createMany({
    data: [
      { taskId: teamTask.id, title: 'Cutover runbook drafted', done: true, order: 0 },
      { taskId: teamTask.id, title: 'Rollback plan reviewed', done: false, order: 1 },
      { taskId: teamTask.id, title: 'Client comms plan approved', done: false, order: 2 },
    ],
  });
  await prisma.comment.create({
    data: {
      taskId: teamTask.id, authorId: emma.id,
      body: 'Drafted the runbook — @Daniel Chen please review the cutover window section.',
      mentions: [lead.id], reactions: { '👍': [lead.id, mei.id] },
    },
  });
  await prisma.comment.create({
    data: { taskId: teamTask.id, authorId: lead.id, body: 'Reviewed. Let\'s lock the window for Saturday 02:00 SGT.' },
  });

  // payroll project tasks (overdue → project delayed)
  await mk({
    title: 'Parallel run reconciliation', projectId: payroll.id, status: 'IN_PROGRESS',
    priority: 'CRITICAL', source: 'PROJECT', assigneeId: raj.id, reporterId: manager.id,
    createdById: manager.id, startDate: day(-20), dueDate: day(-3), completionPct: 80,
    estimatedHours: 60, actualHours: 66,
  });
  await mk({
    title: 'GL posting validation', projectId: payroll.id, status: 'OPEN', priority: 'HIGH',
    source: 'PROJECT', assigneeId: liam.id, reporterId: manager.id, createdById: manager.id,
    startDate: day(-8), dueDate: day(-2), estimatedHours: 24,
  });
  await mk({
    title: 'Cutover sign-off with Nexus', projectId: payroll.id, status: 'WAITING',
    priority: 'CRITICAL', source: 'MANUAL', assigneeId: manager.id, reporterId: manager.id,
    createdById: manager.id, dueDate: day(4), approvalRequired: true, estimatedHours: 4,
  });

  await mk({
    title: 'Update timesheet for last week', assigneeId: emma.id, reporterId: lead.id,
    createdById: lead.id, status: 'ASSIGNED', priority: 'LOW', source: 'MANUAL',
    dueDate: day(0), estimatedHours: 1,
  });

  // time logs
  await prisma.timeLog.createMany({
    data: [
      { taskId: configTask.id, userId: emma.id, startedAt: day(-3), endedAt: day(-3), hours: 6, note: 'Foundation objects' },
      { taskId: configTask.id, userId: emma.id, startedAt: day(-2), endedAt: day(-2), hours: 7.5, note: 'Event reason config' },
      { taskId: configTask.id, userId: sofia.id, startedAt: day(-1), endedAt: day(-1), hours: 4, note: 'RBP review' },
      { taskId: kickoff.id, userId: manager.id, startedAt: day(-38), endedAt: day(-38), hours: 6 },
    ],
  });

  // ─── Integration suggestions (Outlook + Teams inbox) ───
  await prisma.taskSuggestion.createMany({
    data: [
      {
        source: 'EMAIL', status: 'PENDING',
        subject: 'Follow up: UAT defect list for Singapore payroll',
        body: 'Hi team, please treat this as an action item — we need the corrected defect list by Friday. Deadline is strict as go-live depends on it.\n\nAlso, new client: Meridian Logistics is interested in module: Time Tracking — please add to pipeline or ignore.',
        sender: 'pmo@globaltech.com', recipients: ['manager@taskflow.io'],
        detectedKeywords: ['action item', 'deadline', 'follow up'],
        detectedClient: 'Meridian Logistics', detectedModule: 'Time Tracking',
        sourceRef: { messageId: 'AAMkAGI2...', webLink: 'https://outlook.office.com/mail/item/1' },
      },
      {
        source: 'TEAMS', status: 'PENDING',
        subject: 'Can you prepare the India payroll cutover plan? Need by Friday.',
        body: 'Posted in SAP Team > General by Priya Sharma',
        sender: 'Priya Sharma',
        detectedKeywords: ['can you', 'need by'],
        sourceRef: { conversationId: '19:abc123@thread.tacv2', teamName: 'SAP Team' },
      },
      {
        source: 'EMAIL', status: 'ACCEPTED',
        subject: 'Issue: SFAPI OAuth token renewal failing',
        body: 'The integration user token renewal is failing since last night.',
        sender: 'basis@globaltech.com', detectedKeywords: ['issue'],
      },
    ],
  });

  // ─── Integrations config ───
  await prisma.integrationConfig.createMany({
    data: [
      { provider: 'outlook', enabled: true, config: { tenantId: '', clientId: '', pollMinutes: 5 } },
      { provider: 'teams', enabled: true, config: { tenantId: '', clientId: '' } },
      { provider: 'azure-ad', enabled: false, config: { tenantId: '', clientId: '' } },
    ],
    skipDuplicates: true,
  });

  // ─── Settings & holidays ───
  await prisma.appSetting.upsert({
    where: { key: 'workingHours' },
    update: {},
    create: { key: 'workingHours', value: { start: '09:00', end: '18:00', workDays: [1, 2, 3, 4, 5] } },
  });
  await prisma.appSetting.upsert({
    where: { key: 'notifications' },
    update: {},
    create: {
      key: 'notifications',
      value: { email: true, teams: true, inApp: true, push: false, desktop: true },
    },
  });
  await prisma.holiday.createMany({
    data: [
      { name: 'National Day', date: day(30), country: 'Singapore' },
      { name: 'Diwali', date: day(45), country: 'India' },
    ],
  });

  // ─── Notifications & audit examples ───
  await prisma.notification.createMany({
    data: [
      { userId: emma.id, type: 'TASK_ASSIGNED', title: 'You were assigned "Configure Employee Central — Singapore"', link: `/tasks/${configTask.id}` },
      { userId: lead.id, type: 'APPROVAL_REQUIRED', title: '"UAT Cycle 1 — Singapore" will require your approval', link: `/tasks/${uat.id}` },
      { userId: manager.id, type: 'TASK_OVERDUE', title: '"GL posting validation" is overdue', link: '/tasks?view=overdue' },
    ],
  });
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'CREATE', entityType: 'Project', entityId: sf.id, entityName: sf.name, newValue: { code: 'SF-2026' }, ipAddress: '10.0.0.1' },
      { userId: lead.id, action: 'CREATE', entityType: 'Task', entityId: configTask.id, entityName: configTask.title, ipAddress: '10.0.0.7' },
      { userId: emma.id, action: 'UPDATE', entityType: 'Task', entityId: configTask.id, entityName: configTask.title, oldValue: { completionPct: 50 }, newValue: { completionPct: 70 }, ipAddress: '10.0.2.14' },
    ],
  });

  // recalc project progress
  for (const projectId of [sf.id, payroll.id]) {
    const [total, done] = await Promise.all([
      prisma.task.count({ where: { projectId, archived: false, parentId: null } }),
      prisma.task.count({ where: { projectId, archived: false, parentId: null, status: { in: ['COMPLETED', 'CLOSED'] } } }),
    ]);
    await prisma.project.update({
      where: { id: projectId },
      data: { progress: total ? Math.round((done / total) * 100) : 0 },
    });
  }

  console.log('Seed complete.');
  console.log('Logins (password: Password123!):');
  console.log('  Super Admin  admin@taskflow.io');
  console.log('  Manager      manager@taskflow.io');
  console.log('  Team Lead    lead@taskflow.io');
  console.log('  Employee     emma@taskflow.io');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
