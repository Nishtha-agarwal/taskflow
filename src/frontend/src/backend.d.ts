import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type Timestamp = bigint;
export type TaskId = bigint;
export interface CreateTaskInput {
    categoryId?: CategoryId;
    title: string;
    dueDate?: Timestamp;
    description: string;
    priority: Priority;
}
export interface Task {
    id: TaskId;
    categoryId?: CategoryId;
    status: Status;
    title: string;
    owner: UserId;
    createdAt: Timestamp;
    dueDate?: Timestamp;
    description: string;
    updatedAt: Timestamp;
    priority: Priority;
}
export type CategoryId = bigint;
export interface TaskFilter {
    categoryId?: CategoryId;
    status?: Status;
    searchText?: string;
    priority?: Priority;
}
export interface UpdateTaskInput {
    id: TaskId;
    categoryId?: CategoryId;
    title: string;
    dueDate?: Timestamp;
    description: string;
    priority: Priority;
}
export interface DashboardSummary {
    pendingCount: bigint;
    totalTasks: bigint;
    overdueCount: bigint;
    completedCount: bigint;
}
export interface Category {
    id: CategoryId;
    owner: UserId;
    name: string;
}
export enum Priority {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum Status {
    pending = "pending",
    completed = "completed"
}
export interface backendInterface {
    createCategory(name: string): Promise<Category>;
    createTask(input: CreateTaskInput): Promise<Task>;
    deleteCategory(categoryId: CategoryId): Promise<void>;
    deleteTask(taskId: TaskId): Promise<void>;
    getCategories(): Promise<Array<Category>>;
    getDashboardSummary(): Promise<DashboardSummary>;
    getTasks(filter: TaskFilter): Promise<Array<Task>>;
    renameCategory(categoryId: CategoryId, newName: string): Promise<Category>;
    toggleTaskStatus(taskId: TaskId): Promise<Task>;
    updateTask(input: UpdateTaskInput): Promise<Task>;
}
