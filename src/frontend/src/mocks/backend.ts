import type { backendInterface, Task, Category, DashboardSummary } from "../backend";
import { Priority, Status } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const owner = Principal.anonymous();

const sampleCategories: Category[] = [
  { id: BigInt(1), owner, name: "Work" },
  { id: BigInt(2), owner, name: "Personal" },
  { id: BigInt(3), owner, name: "Side Hustle" },
];

const now = BigInt(Date.now()) * BigInt(1_000_000);
const dayMs = BigInt(86400000) * BigInt(1_000_000);

const sampleTasks: Task[] = [
  {
    id: BigInt(1),
    title: "Finalize presentation slides for client meeting",
    description: "Prepare the Q3 review slides with updated metrics and projections.",
    priority: Priority.high,
    status: Status.pending,
    owner,
    categoryId: BigInt(1),
    dueDate: now + dayMs,
    createdAt: now - dayMs * BigInt(2),
    updatedAt: now - dayMs,
  },
  {
    id: BigInt(2),
    title: "Review Q3 marketing strategy doc",
    description: "Go through the marketing strategy document and provide feedback.",
    priority: Priority.high,
    status: Status.pending,
    owner,
    categoryId: BigInt(1),
    dueDate: now + dayMs * BigInt(2),
    createdAt: now - dayMs,
    updatedAt: now,
  },
  {
    id: BigInt(3),
    title: "Deploy update v2.1 to production server",
    description: "Deploy the latest release with bug fixes and performance improvements.",
    priority: Priority.high,
    status: Status.pending,
    owner,
    categoryId: BigInt(1),
    dueDate: now + dayMs,
    createdAt: now - dayMs * BigInt(3),
    updatedAt: now - dayMs,
  },
  {
    id: BigInt(4),
    title: "Schedule team sync for next sprint",
    description: "Set up the sprint planning meeting and send calendar invites.",
    priority: Priority.low,
    status: Status.pending,
    owner,
    categoryId: BigInt(1),
    dueDate: now + dayMs * BigInt(3),
    createdAt: now - dayMs,
    updatedAt: now,
  },
  {
    id: BigInt(5),
    title: "Write blog post draft: Productivity Tips",
    description: "Draft a blog post about top productivity tips for remote teams.",
    priority: Priority.low,
    status: Status.completed,
    owner,
    categoryId: BigInt(3),
    createdAt: now - dayMs * BigInt(5),
    updatedAt: now - dayMs,
  },
  {
    id: BigInt(6),
    title: "Update personal budget spreadsheet",
    description: "Add last month's expenses and review savings goals.",
    priority: Priority.medium,
    status: Status.pending,
    owner,
    categoryId: BigInt(2),
    dueDate: now + dayMs * BigInt(7),
    createdAt: now - dayMs * BigInt(2),
    updatedAt: now - dayMs,
  },
];

const dashboardSummary: DashboardSummary = {
  totalTasks: BigInt(sampleTasks.length),
  pendingCount: BigInt(sampleTasks.filter((t) => t.status === Status.pending).length),
  completedCount: BigInt(sampleTasks.filter((t) => t.status === Status.completed).length),
  overdueCount: BigInt(1),
};

let tasks = [...sampleTasks];
let categories = [...sampleCategories];
let nextTaskId = sampleTasks.length + 1;
let nextCategoryId = sampleCategories.length + 1;

export const mockBackend: backendInterface = {
  async getTasks(filter) {
    let result = [...tasks];
    if (filter.status !== undefined) result = result.filter((t) => t.status === filter.status);
    if (filter.priority !== undefined) result = result.filter((t) => t.priority === filter.priority);
    if (filter.categoryId !== undefined) result = result.filter((t) => t.categoryId === filter.categoryId);
    if (filter.searchText) {
      const q = filter.searchText.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    }
    return result;
  },

  async getDashboardSummary() {
    return {
      totalTasks: BigInt(tasks.length),
      pendingCount: BigInt(tasks.filter((t) => t.status === Status.pending).length),
      completedCount: BigInt(tasks.filter((t) => t.status === Status.completed).length),
      overdueCount: dashboardSummary.overdueCount,
    };
  },

  async getCategories() {
    return [...categories];
  },

  async createTask(input) {
    const task: Task = {
      id: BigInt(nextTaskId++),
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: Status.pending,
      owner,
      categoryId: input.categoryId,
      dueDate: input.dueDate,
      createdAt: BigInt(Date.now()) * BigInt(1_000_000),
      updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    };
    tasks.push(task);
    return task;
  },

  async updateTask(input) {
    const idx = tasks.findIndex((t) => t.id === input.id);
    if (idx === -1) throw new Error("Task not found");
    tasks[idx] = {
      ...tasks[idx],
      title: input.title,
      description: input.description,
      priority: input.priority,
      categoryId: input.categoryId,
      dueDate: input.dueDate,
      updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    };
    return tasks[idx];
  },

  async deleteTask(taskId) {
    tasks = tasks.filter((t) => t.id !== taskId);
  },

  async toggleTaskStatus(taskId) {
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error("Task not found");
    tasks[idx] = {
      ...tasks[idx],
      status: tasks[idx].status === Status.pending ? Status.completed : Status.pending,
      updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    };
    return tasks[idx];
  },

  async createCategory(name) {
    const cat: Category = { id: BigInt(nextCategoryId++), owner, name };
    categories.push(cat);
    return cat;
  },

  async renameCategory(categoryId, newName) {
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx === -1) throw new Error("Category not found");
    categories[idx] = { ...categories[idx], name: newName };
    return categories[idx];
  },

  async deleteCategory(categoryId) {
    categories = categories.filter((c) => c.id !== categoryId);
  },
};
