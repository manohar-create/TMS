-- ============================================================
-- Enterprise Task Management System - PostgreSQL Schema
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full-text search

-- ============================================================
-- USERS & AUTH
-- ============================================================
CREATE TYPE user_role AS ENUM ('super_admin', 'manager', 'team_lead', 'employee');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'invited');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role user_role NOT NULL DEFAULT 'employee',
  department VARCHAR(255),
  designation VARCHAR(255),
  country VARCHAR(100),
  timezone VARCHAR(100) DEFAULT 'UTC',
  reporting_manager_id UUID REFERENCES users(id),
  status user_status NOT NULL DEFAULT 'active',
  avatar_url TEXT,
  employee_id VARCHAR(50) UNIQUE,
  azure_ad_id VARCHAR(255) UNIQUE,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret VARCHAR(255),
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TYPE project_status AS ENUM ('planning', 'active', 'on_hold', 'delayed', 'completed', 'cancelled');
CREATE TYPE project_priority AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE project_type AS ENUM ('implementation', 'support', 'consulting', 'development', 'maintenance');

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(500) NOT NULL,
  code VARCHAR(100) UNIQUE NOT NULL,
  customer_name VARCHAR(500) NOT NULL,
  client VARCHAR(500),
  country VARCHAR(100) NOT NULL,
  state VARCHAR(100),
  city VARCHAR(100),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  manager_id UUID NOT NULL REFERENCES users(id),
  status project_status NOT NULL DEFAULT 'planning',
  type project_type NOT NULL DEFAULT 'implementation',
  priority project_priority NOT NULL DEFAULT 'medium',
  budget DECIMAL(15, 2),
  currency VARCHAR(10) DEFAULT 'USD',
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  description TEXT,
  color VARCHAR(20) DEFAULT '#6366f1',
  logo_url TEXT,
  modules_included TEXT[],
  departments TEXT[],
  tags TEXT[],
  notes TEXT,
  total_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_project_name UNIQUE (name)
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_manager ON projects(manager_id);
CREATE INDEX idx_projects_country ON projects(country);

-- Project-Employee Assignment
CREATE TABLE project_employees (
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  permission_view BOOLEAN DEFAULT TRUE,
  permission_edit BOOLEAN DEFAULT FALSE,
  permission_delete BOOLEAN DEFAULT FALSE,
  permission_create_tasks BOOLEAN DEFAULT FALSE,
  permission_upload_documents BOOLEAN DEFAULT FALSE,
  permission_approve_tasks BOOLEAN DEFAULT FALSE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id)
);

-- ============================================================
-- ENTITIES
-- ============================================================
CREATE TYPE entity_status AS ENUM ('active', 'inactive', 'completed');

CREATE TABLE entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(500) NOT NULL,
  code VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  timezone VARCHAR(100) DEFAULT 'UTC',
  currency VARCHAR(10) DEFAULT 'USD',
  language VARCHAR(100) DEFAULT 'English',
  start_date DATE,
  end_date DATE,
  status entity_status NOT NULL DEFAULT 'active',
  owner_id UUID REFERENCES users(id),
  description TEXT,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_entity_per_project UNIQUE (project_id, name)
);

CREATE TABLE entity_employees (
  entity_id UUID REFERENCES entities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (entity_id, user_id)
);

-- ============================================================
-- TEAMS
-- ============================================================
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  manager_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active',
  color VARCHAR(20) DEFAULT '#6366f1',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE team_members (
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (team_id, user_id)
);

CREATE TABLE team_projects (
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  PRIMARY KEY (team_id, project_id)
);

-- ============================================================
-- TASKS
-- ============================================================
CREATE TYPE task_status AS ENUM ('new', 'open', 'assigned', 'in_progress', 'waiting', 'blocked', 'completed', 'closed', 'rejected', 'cancelled');
CREATE TYPE task_priority AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE task_type AS ENUM ('task', 'bug', 'feature', 'story', 'epic', 'milestone');
CREATE TYPE task_source AS ENUM ('manual', 'project', 'email', 'teams', 'excel_import', 'api', 'recurring');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(1000) NOT NULL,
  description TEXT,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  entity_id UUID REFERENCES entities(id),
  module VARCHAR(255),
  sprint VARCHAR(255),
  type task_type NOT NULL DEFAULT 'task',
  milestone VARCHAR(255),
  parent_task_id UUID REFERENCES tasks(id),
  team_id UUID REFERENCES teams(id),
  is_team_task BOOLEAN DEFAULT FALSE,
  assignee_id UUID REFERENCES users(id),
  reporter_id UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  due_date DATE NOT NULL,
  start_date DATE,
  estimated_hours DECIMAL(6, 2),
  actual_hours DECIMAL(6, 2),
  priority task_priority NOT NULL DEFAULT 'medium',
  status task_status NOT NULL DEFAULT 'new',
  source task_source NOT NULL DEFAULT 'manual',
  tags TEXT[],
  completion_percent INTEGER DEFAULT 0 CHECK (completion_percent >= 0 AND completion_percent <= 100),
  reminder TIMESTAMP,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurring_pattern VARCHAR(100),
  approval_required BOOLEAN DEFAULT FALSE,
  approval_status approval_status,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP,
  linked_email_id VARCHAR(255),
  linked_teams_message_id VARCHAR(255),
  archived_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_source ON tasks(source);
CREATE INDEX idx_tasks_search ON tasks USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Task Checklist
CREATE TABLE task_checklist_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_by UUID REFERENCES users(id),
  completed_at TIMESTAMP,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task Comments
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES task_comments(id),
  edited BOOLEAN DEFAULT FALSE,
  edited_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_task_comments_task ON task_comments(task_id);

-- Task Attachments
CREATE TABLE task_attachments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  file_name VARCHAR(500) NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  file_type VARCHAR(100),
  version INTEGER DEFAULT 1,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Task Dependencies
CREATE TABLE task_dependencies (
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  depends_on_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  dependency_type VARCHAR(50) DEFAULT 'blocks',
  PRIMARY KEY (task_id, depends_on_task_id)
);

-- Task Time Entries
CREATE TABLE time_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  hours DECIMAL(6, 2) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TYPE notification_type AS ENUM ('task_assigned', 'comment_added', 'due_tomorrow', 'task_completed', 'approval_required', 'overdue', 'project_updated', 'mention');

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title VARCHAR(500) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(500),
  read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);

-- ============================================================
-- INTEGRATIONS
-- ============================================================
CREATE TABLE email_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL DEFAULT 'outlook',
  email VARCHAR(255) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMP,
  connected BOOLEAN DEFAULT FALSE,
  last_sync_at TIMESTAMP,
  settings JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE teams_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_name VARCHAR(255),
  webhook_url TEXT,
  access_token TEXT,
  connected BOOLEAN DEFAULT FALSE,
  settings JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suggested Tasks from Integrations
CREATE TABLE integration_task_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source task_source NOT NULL,
  raw_content TEXT NOT NULL,
  suggested_title VARCHAR(1000),
  suggested_description TEXT,
  suggested_assignee_id UUID REFERENCES users(id),
  suggested_project_id UUID REFERENCES projects(id),
  suggested_due_date DATE,
  status VARCHAR(50) DEFAULT 'pending',
  created_task_id UUID REFERENCES tasks(id),
  user_id UUID NOT NULL REFERENCES users(id),
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TYPE audit_action AS ENUM ('created', 'updated', 'deleted', 'viewed', 'login', 'logout');
CREATE TYPE audit_entity_type AS ENUM ('project', 'task', 'entity', 'user', 'team', 'integration', 'system');

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  user_name VARCHAR(255),
  action audit_action NOT NULL,
  entity_type audit_entity_type NOT NULL,
  entity_id VARCHAR(255),
  entity_name VARCHAR(500),
  old_value JSONB,
  new_value JSONB,
  ip_address INET,
  user_agent TEXT,
  session_id VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================================
-- MILESTONES
-- ============================================================
CREATE TYPE milestone_status AS ENUM ('pending', 'completed', 'overdue');

CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(500) NOT NULL,
  due_date DATE NOT NULL,
  status milestone_status DEFAULT 'pending',
  description TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE milestone_tasks (
  milestone_id UUID REFERENCES milestones(id) ON DELETE CASCADE,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  PRIMARY KEY (milestone_id, task_id)
);

-- ============================================================
-- SPRINTS
-- ============================================================
CREATE TYPE sprint_status AS ENUM ('planning', 'active', 'completed');

CREATE TABLE sprints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  goal TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status sprint_status DEFAULT 'planning',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- API KEYS
-- ============================================================
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  key_hash VARCHAR(255) UNIQUE NOT NULL,
  key_prefix VARCHAR(20) NOT NULL,
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  permissions TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- CALENDAR EVENTS
-- ============================================================
CREATE TABLE calendar_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP,
  type VARCHAR(50) NOT NULL,
  color VARCHAR(20),
  project_id UUID REFERENCES projects(id),
  task_id UUID REFERENCES tasks(id),
  all_day BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TRIGGERS for auto-updating timestamps and project progress
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_entities_updated_at BEFORE UPDATE ON entities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-generate task_id sequence
CREATE SEQUENCE task_id_seq START 1000;

CREATE OR REPLACE FUNCTION generate_task_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.task_id IS NULL OR NEW.task_id = '' THEN
    NEW.task_id = 'TSK-' || LPAD(nextval('task_id_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_generate_task_id BEFORE INSERT ON tasks FOR EACH ROW EXECUTE FUNCTION generate_task_id();

-- Update project progress when tasks change
CREATE OR REPLACE FUNCTION update_project_progress()
RETURNS TRIGGER AS $$
DECLARE
  v_total INTEGER;
  v_completed INTEGER;
  v_progress INTEGER;
BEGIN
  SELECT COUNT(*), COUNT(CASE WHEN status = 'completed' THEN 1 END)
  INTO v_total, v_completed
  FROM tasks
  WHERE project_id = COALESCE(NEW.project_id, OLD.project_id)
    AND archived_at IS NULL;
  
  IF v_total > 0 THEN
    v_progress = ROUND((v_completed::DECIMAL / v_total) * 100);
  ELSE
    v_progress = 0;
  END IF;
  
  UPDATE projects SET
    total_tasks = v_total,
    completed_tasks = v_completed,
    progress = v_progress,
    updated_at = CURRENT_TIMESTAMP
  WHERE id = COALESCE(NEW.project_id, OLD.project_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_project_on_task_change
AFTER INSERT OR UPDATE OR DELETE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_project_progress();

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX idx_tasks_overdue ON tasks(due_date, status) WHERE status NOT IN ('completed', 'cancelled', 'closed');
CREATE INDEX idx_tasks_team ON tasks(team_id) WHERE team_id IS NOT NULL;
CREATE INDEX idx_project_employees_user ON project_employees(user_id);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Super admins see everything
CREATE POLICY super_admin_projects ON projects FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE id = current_user_id() AND role = 'super_admin')
    OR EXISTS (SELECT 1 FROM project_employees WHERE project_id = projects.id AND user_id = current_user_id())
    OR manager_id = current_user_id()
  );
