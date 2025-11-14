
export type Effort = 'Low' | 'Medium' | 'High' | null;
export type Impact = 'Low' | 'Medium' | 'High' | null;
export type TaskStatus = 'pending_priority' | 'todo' | 'delegated' | 'done';
export type Quadrant = 'Quick Win' | 'Deep Work' | 'Busywork' | 'Low Priority' | null;

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  effort: Effort;
  impact: Impact;
  quadrant: Quadrant;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
}

export interface GeminiResponse {
  reply: string;
  tasks: Task[];
}