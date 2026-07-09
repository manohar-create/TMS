export interface TaskCard {
  id: string;
  code: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string | null;
  startDate?: string | null;
  completion: number;
  project?: { id: string; name: string; color?: string | null } | null;
  entity?: { id: string; name: string } | null;
  assignee?: { id: string; name: string; profilePicture?: string | null } | null;
  team?: { id: string; name: string; color?: string | null } | null;
  _count: { comments: number; checklist: number; subtasks: number };
}
