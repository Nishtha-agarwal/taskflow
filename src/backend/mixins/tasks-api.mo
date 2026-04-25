import Map "mo:core/Map";
import CommonTypes "../types/common";
import TaskTypes "../types/tasks";
import TaskLib "../lib/tasks";

mixin (
  tasks : TaskLib.TaskStore,
  categories : TaskLib.CategoryStore,
  nextTaskId : { var value : Nat },
  nextCategoryId : { var value : Nat },
) {

  // ── Task CRUD ──────────────────────────────────────────────────────────────

  public shared ({ caller }) func createTask(input : TaskTypes.CreateTaskInput) : async TaskTypes.Task {
    let id = nextTaskId.value;
    nextTaskId.value += 1;
    TaskLib.createTask(tasks, id, caller, input);
  };

  public shared ({ caller }) func updateTask(input : TaskTypes.UpdateTaskInput) : async TaskTypes.Task {
    TaskLib.updateTask(tasks, caller, input);
  };

  public shared ({ caller }) func toggleTaskStatus(taskId : CommonTypes.TaskId) : async TaskTypes.Task {
    TaskLib.toggleTaskStatus(tasks, caller, taskId);
  };

  public shared ({ caller }) func deleteTask(taskId : CommonTypes.TaskId) : async () {
    TaskLib.deleteTask(tasks, caller, taskId);
  };

  // ── Task Queries ───────────────────────────────────────────────────────────

  public shared query ({ caller }) func getTasks(filter : TaskTypes.TaskFilter) : async [TaskTypes.Task] {
    TaskLib.getFilteredTasks(tasks, caller, filter);
  };

  public shared query ({ caller }) func getDashboardSummary() : async TaskTypes.DashboardSummary {
    TaskLib.getDashboardSummary(tasks, caller);
  };

  // ── Category CRUD ──────────────────────────────────────────────────────────

  public shared ({ caller }) func createCategory(name : Text) : async TaskTypes.Category {
    let id = nextCategoryId.value;
    nextCategoryId.value += 1;
    TaskLib.createCategory(categories, id, caller, name);
  };

  public shared ({ caller }) func renameCategory(categoryId : CommonTypes.CategoryId, newName : Text) : async TaskTypes.Category {
    TaskLib.renameCategory(categories, caller, categoryId, newName);
  };

  public shared ({ caller }) func deleteCategory(categoryId : CommonTypes.CategoryId) : async () {
    TaskLib.deleteCategory(tasks, categories, caller, categoryId);
  };

  public shared query ({ caller }) func getCategories() : async [TaskTypes.Category] {
    TaskLib.getUserCategories(categories, caller);
  };
};
