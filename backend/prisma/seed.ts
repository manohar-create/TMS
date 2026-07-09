import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const DEFAULT_TASKS = [
  'Kickoff Meeting',
  'Requirement Gathering',
  'Configuration',
  'Testing',
  'Training',
  'Go Live',
  'Hypercare',
  'Closure',
];

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@tms.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@tms.com',
      passwordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      employeeId: 'EMP001',
      department: 'IT',
      designation: 'System Administrator',
      country: 'United States',
      settings: { create: {} },
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@tms.com' },
    update: {},
    create: {
      name: 'John Manager',
      email: 'manager@tms.com',
      passwordHash,
      role: 'MANAGER',
      status: 'ACTIVE',
      employeeId: 'EMP002',
      department: 'Project Management',
      designation: 'Project Manager',
      country: 'Singapore',
      reportingManagerId: admin.id,
      settings: { create: {} },
    },
  });

  const teamLead = await prisma.user.upsert({
    where: { email: 'lead@tms.com' },
    update: {},
    create: {
      name: 'Sarah Team Lead',
      email: 'lead@tms.com',
      passwordHash,
      role: 'TEAM_LEAD',
      status: 'ACTIVE',
      employeeId: 'EMP003',
      department: 'Implementation',
      designation: 'Team Lead',
      country: 'India',
      reportingManagerId: manager.id,
      settings: { create: {} },
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: 'employee@tms.com' },
    update: {},
    create: {
      name: 'Mike Employee',
      email: 'employee@tms.com',
      passwordHash,
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      employeeId: 'EMP004',
      department: 'Implementation',
      designation: 'Consultant',
      country: 'Australia',
      reportingManagerId: teamLead.id,
      settings: { create: {} },
    },
  });

  await prisma.taskTemplate.upsert({
    where: { id: 'default-template' },
    update: {},
    create: {
      id: 'default-template',
      name: 'Default Implementation',
      description: 'Standard project implementation tasks',
      projectType: 'SAP',
      tasks: DEFAULT_TASKS,
      isDefault: true,
    },
  });

  const project = await prisma.project.upsert({
    where: { code: 'SAP-SF-001' },
    update: {},
    create: {
      name: 'SAP SuccessFactors',
      code: 'SAP-SF-001',
      customerName: 'Acme Corporation',
      client: 'Acme Corp',
      country: 'Singapore',
      state: 'Central',
      city: 'Singapore',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
      managerId: manager.id,
      status: 'ACTIVE',
      projectType: 'SAP Implementation',
      priority: 'HIGH',
      budget: 500000,
      currency: 'USD',
      description: 'SAP SuccessFactors implementation for Acme Corporation across APAC region.',
      color: '#3B82F6',
      modulesIncluded: ['Employee Central', 'Recruiting', 'Performance'],
      departments: ['HR', 'IT', 'Finance'],
      tags: ['SAP', 'HCM', 'APAC'],
      members: {
        create: [
          { userId: manager.id },
          { userId: teamLead.id },
          { userId: employee.id },
        ],
      },
    },
  });

  const entitySG = await prisma.entity.upsert({
    where: { projectId_code: { projectId: project.id, code: 'SG' } },
    update: {},
    create: {
      name: 'Singapore',
      code: 'SG',
      projectId: project.id,
      country: 'Singapore',
      timezone: 'Asia/Singapore',
      currency: 'SGD',
      language: 'en',
      status: 'ACTIVE',
      ownerId: teamLead.id,
      description: 'Singapore entity implementation',
      members: { create: [{ userId: teamLead.id }, { userId: employee.id }] },
    },
  });

  const entityIN = await prisma.entity.upsert({
    where: { projectId_code: { projectId: project.id, code: 'IN' } },
    update: {},
    create: {
      name: 'India',
      code: 'IN',
      projectId: project.id,
      country: 'India',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      language: 'en',
      status: 'ACTIVE',
      ownerId: teamLead.id,
      description: 'India entity implementation',
    },
  });

  const entityAU = await prisma.entity.upsert({
    where: { projectId_code: { projectId: project.id, code: 'AU' } },
    update: {},
    create: {
      name: 'Australia',
      code: 'AU',
      projectId: project.id,
      parentId: entitySG.id,
      country: 'Australia',
      timezone: 'Australia/Sydney',
      currency: 'AUD',
      language: 'en',
      status: 'ACTIVE',
      ownerId: manager.id,
      description: 'Australia entity - child of Singapore',
    },
  });

  const team = await prisma.team.upsert({
    where: { name: 'SAP Team' },
    update: {},
    create: {
      name: 'SAP Team',
      description: 'Core SAP implementation team',
      managerId: teamLead.id,
      color: '#8B5CF6',
      members: {
        create: [
          { userId: manager.id },
          { userId: teamLead.id },
          { userId: employee.id },
        ],
      },
    },
  });

  const tasks = [
    { title: 'Kickoff Meeting', status: 'COMPLETED' as const, completionPct: 100, assigneeId: manager.id },
    { title: 'Requirement Gathering', status: 'COMPLETED' as const, completionPct: 100, assigneeId: teamLead.id },
    { title: 'Configuration', status: 'IN_PROGRESS' as const, completionPct: 65, assigneeId: employee.id, entityId: entitySG.id },
    { title: 'Testing', status: 'OPEN' as const, completionPct: 0, assigneeId: employee.id, entityId: entityIN.id },
    { title: 'Training', status: 'NEW' as const, completionPct: 0 },
    { title: 'Go Live', status: 'NEW' as const, completionPct: 0, priority: 'CRITICAL' as const },
    { title: 'Hypercare', status: 'NEW' as const, completionPct: 0 },
    { title: 'Closure', status: 'NEW' as const, completionPct: 0 },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    await prisma.task.create({
      data: {
        title: t.title,
        projectId: project.id,
        entityId: t.entityId,
        assigneeId: t.assigneeId,
        createdById: manager.id,
        reporterId: manager.id,
        status: t.status,
        priority: (t as any).priority || 'MEDIUM',
        source: 'PROJECT',
        completionPct: t.completionPct,
        position: i,
        startDate: new Date('2025-01-01'),
        dueDate: new Date(`2025-0${Math.min(i + 2, 9)}-15`),
        estimatedHours: 40,
      },
    });
  }

  await prisma.task.create({
    data: {
      title: 'Review Singapore payroll configuration',
      description: 'Review and validate payroll configuration for Singapore entity',
      projectId: project.id,
      entityId: entitySG.id,
      assigneeId: employee.id,
      createdById: teamLead.id,
      status: 'ASSIGNED',
      priority: 'HIGH',
      source: 'MANUAL',
      isTeamTask: true,
      teamId: team.id,
      dueDate: new Date('2025-07-15'),
      estimatedHours: 8,
    },
  });

  await prisma.milestone.create({
    data: {
      name: 'Phase 1 Go-Live',
      projectId: project.id,
      dueDate: new Date('2025-06-30'),
      description: 'Singapore and India go-live milestone',
      status: 'IN_PROGRESS',
    },
  });

  await prisma.holiday.createMany({
    data: [
      { name: 'New Year', date: new Date('2025-01-01'), country: 'Global' },
      { name: 'National Day', date: new Date('2025-08-09'), country: 'Singapore' },
      { name: 'Republic Day', date: new Date('2025-01-26'), country: 'India' },
    ],
    skipDuplicates: true,
  });

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  await prisma.project.update({
    where: { id: project.id },
    data: { progress: Math.round((completedCount / tasks.length) * 100) },
  });

  console.log('Seed completed!');
  console.log('Demo accounts (password: Admin@123):');
  console.log('  admin@tms.com - Super Admin');
  console.log('  manager@tms.com - Manager');
  console.log('  lead@tms.com - Team Lead');
  console.log('  employee@tms.com - Employee');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
