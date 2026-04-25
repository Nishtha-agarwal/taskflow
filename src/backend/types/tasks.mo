import CommonTypes "common";

module {
  public type Priority = { #low; #medium; #high };
  public type Status = { #pending; #completed };

  public type Category = {
    id : CommonTypes.CategoryId;
    name : Text;
    owner : CommonTypes.UserId;
  };

  public type Task = {
    id : CommonTypes.TaskId;
    owner : CommonTypes.UserId;
    title : Text;
    description : Text;
    priority : Priority;
    status : Status;
    categoryId : ?CommonTypes.CategoryId;
    dueDate : ?CommonTypes.Timestamp;
    createdAt : CommonTypes.Timestamp;
    updatedAt : CommonTypes.Timestamp;
  };

  public type CreateTaskInput = {
    title : Text;
    description : Text;
    priority : Priority;
    categoryId : ?CommonTypes.CategoryId;
    dueDate : ?CommonTypes.Timestamp;
  };

  public type UpdateTaskInput = {
    id : CommonTypes.TaskId;
    title : Text;
    description : Text;
    priority : Priority;
    categoryId : ?CommonTypes.CategoryId;
    dueDate : ?CommonTypes.Timestamp;
  };

  public type TaskFilter = {
    categoryId : ?CommonTypes.CategoryId;
    priority : ?Priority;
    status : ?Status;
    searchText : ?Text;
  };

  public type DashboardSummary = {
    totalTasks : Nat;
    completedCount : Nat;
    pendingCount : Nat;
    overdueCount : Nat;
  };
};
