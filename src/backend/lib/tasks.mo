import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import TaskTypes "../types/tasks";

module {
  public type TaskStore = Map.Map<CommonTypes.TaskId, TaskTypes.Task>;
  public type CategoryStore = Map.Map<CommonTypes.CategoryId, TaskTypes.Category>;

  /// Create a new task for the given owner; returns the new Task.
  public func createTask(
    tasks : TaskStore,
    nextId : Nat,
    owner : CommonTypes.UserId,
    input : TaskTypes.CreateTaskInput,
  ) : TaskTypes.Task {
    let now = Time.now();
    let task : TaskTypes.Task = {
      id = nextId;
      owner;
      title = input.title;
      description = input.description;
      priority = input.priority;
      status = #pending;
      categoryId = input.categoryId;
      dueDate = input.dueDate;
      createdAt = now;
      updatedAt = now;
    };
    tasks.add(nextId, task);
    task;
  };

  /// Update an existing task; traps if not found or caller is not owner.
  public func updateTask(
    tasks : TaskStore,
    owner : CommonTypes.UserId,
    input : TaskTypes.UpdateTaskInput,
  ) : TaskTypes.Task {
    let existing = switch (tasks.get(input.id)) {
      case (?t) t;
      case null Runtime.trap("Task not found");
    };
    if (not Principal.equal(existing.owner, owner)) {
      Runtime.trap("Unauthorized");
    };
    let updated : TaskTypes.Task = {
      existing with
      title = input.title;
      description = input.description;
      priority = input.priority;
      categoryId = input.categoryId;
      dueDate = input.dueDate;
      updatedAt = Time.now();
    };
    tasks.add(input.id, updated);
    updated;
  };

  /// Toggle the completed/pending status of a task; traps if not found or caller is not owner.
  public func toggleTaskStatus(
    tasks : TaskStore,
    owner : CommonTypes.UserId,
    taskId : CommonTypes.TaskId,
  ) : TaskTypes.Task {
    let existing = switch (tasks.get(taskId)) {
      case (?t) t;
      case null Runtime.trap("Task not found");
    };
    if (not Principal.equal(existing.owner, owner)) {
      Runtime.trap("Unauthorized");
    };
    let newStatus : TaskTypes.Status = switch (existing.status) {
      case (#pending) #completed;
      case (#completed) #pending;
    };
    let updated : TaskTypes.Task = {
      existing with
      status = newStatus;
      updatedAt = Time.now();
    };
    tasks.add(taskId, updated);
    updated;
  };

  /// Delete a task; traps if not found or caller is not owner.
  public func deleteTask(
    tasks : TaskStore,
    owner : CommonTypes.UserId,
    taskId : CommonTypes.TaskId,
  ) : () {
    let existing = switch (tasks.get(taskId)) {
      case (?t) t;
      case null Runtime.trap("Task not found");
    };
    if (not Principal.equal(existing.owner, owner)) {
      Runtime.trap("Unauthorized");
    };
    tasks.remove(taskId);
  };

  /// Return filtered tasks for the given owner.
  public func getFilteredTasks(
    tasks : TaskStore,
    owner : CommonTypes.UserId,
    filter : TaskTypes.TaskFilter,
  ) : [TaskTypes.Task] {
    let result = tasks.entries()
      .filter(func((_, t) : (CommonTypes.TaskId, TaskTypes.Task)) : Bool {
        if (not Principal.equal(t.owner, owner)) return false;
        switch (filter.categoryId) {
          case (?cid) {
            switch (t.categoryId) {
              case (?tc) if (tc != cid) return false;
              case null return false;
            };
          };
          case null {};
        };
        switch (filter.priority) {
          case (?p) {
            switch (p, t.priority) {
              case (#low, #low) {};
              case (#medium, #medium) {};
              case (#high, #high) {};
              case _ return false;
            };
          };
          case null {};
        };
        switch (filter.status) {
          case (?s) {
            switch (s, t.status) {
              case (#pending, #pending) {};
              case (#completed, #completed) {};
              case _ return false;
            };
          };
          case null {};
        };
        switch (filter.searchText) {
          case (?search) {
            let lower = search.toLower();
            if (
              not t.title.toLower().contains(#text lower) and
              not t.description.toLower().contains(#text lower)
            ) return false;
          };
          case null {};
        };
        true;
      })
      .map(func((_, t) : (CommonTypes.TaskId, TaskTypes.Task)) : TaskTypes.Task { t })
      .toArray();
    result;
  };

  /// Return dashboard summary counts for the given owner.
  public func getDashboardSummary(
    tasks : TaskStore,
    owner : CommonTypes.UserId,
  ) : TaskTypes.DashboardSummary {
    let now = Time.now();
    var total = 0;
    var completed = 0;
    var pending = 0;
    var overdue = 0;
    tasks.entries().forEach(func((_, t) : (CommonTypes.TaskId, TaskTypes.Task)) {
      if (Principal.equal(t.owner, owner)) {
        total += 1;
        switch (t.status) {
          case (#completed) { completed += 1 };
          case (#pending) {
            pending += 1;
            switch (t.dueDate) {
              case (?due) {
                if (due < now) { overdue += 1 };
              };
              case null {};
            };
          };
        };
      };
    });
    { totalTasks = total; completedCount = completed; pendingCount = pending; overdueCount = overdue };
  };

  /// Create a new category for the given owner; returns the new Category.
  public func createCategory(
    categories : CategoryStore,
    nextId : Nat,
    owner : CommonTypes.UserId,
    name : Text,
  ) : TaskTypes.Category {
    let category : TaskTypes.Category = {
      id = nextId;
      name;
      owner;
    };
    categories.add(nextId, category);
    category;
  };

  /// Rename an existing category; traps if not found or caller is not owner.
  public func renameCategory(
    categories : CategoryStore,
    owner : CommonTypes.UserId,
    categoryId : CommonTypes.CategoryId,
    newName : Text,
  ) : TaskTypes.Category {
    let existing = switch (categories.get(categoryId)) {
      case (?c) c;
      case null Runtime.trap("Category not found");
    };
    if (not Principal.equal(existing.owner, owner)) {
      Runtime.trap("Unauthorized");
    };
    let updated : TaskTypes.Category = { existing with name = newName };
    categories.add(categoryId, updated);
    updated;
  };

  /// Delete a category; traps if not found or caller is not owner.
  public func deleteCategory(
    tasks : TaskStore,
    categories : CategoryStore,
    owner : CommonTypes.UserId,
    categoryId : CommonTypes.CategoryId,
  ) : () {
    let existing = switch (categories.get(categoryId)) {
      case (?c) c;
      case null Runtime.trap("Category not found");
    };
    if (not Principal.equal(existing.owner, owner)) {
      Runtime.trap("Unauthorized");
    };
    categories.remove(categoryId);
    // Detach removed category from tasks belonging to owner
    tasks.entries()
      .filter(func((_, t) : (CommonTypes.TaskId, TaskTypes.Task)) : Bool {
        Principal.equal(t.owner, owner) and t.categoryId == ?categoryId
      })
      .forEach(func((id, t) : (CommonTypes.TaskId, TaskTypes.Task)) {
        tasks.add(id, { t with categoryId = null });
      });
  };

  /// Return all categories owned by the given user.
  public func getUserCategories(
    categories : CategoryStore,
    owner : CommonTypes.UserId,
  ) : [TaskTypes.Category] {
    categories.entries()
      .filter(func((_, c) : (CommonTypes.CategoryId, TaskTypes.Category)) : Bool {
        Principal.equal(c.owner, owner)
      })
      .map(func((_, c) : (CommonTypes.CategoryId, TaskTypes.Category)) : TaskTypes.Category { c })
      .toArray();
  };
};
