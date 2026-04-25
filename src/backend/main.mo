import Map "mo:core/Map";
import CommonTypes "types/common";
import TaskTypes "types/tasks";
import TaskLib "lib/tasks";
import TasksMixin "mixins/tasks-api";

actor {
  let tasks : TaskLib.TaskStore = Map.empty<CommonTypes.TaskId, TaskTypes.Task>();
  let categories : TaskLib.CategoryStore = Map.empty<CommonTypes.CategoryId, TaskTypes.Category>();
  let nextTaskId = { var value : Nat = 0 };
  let nextCategoryId = { var value : Nat = 0 };

  include TasksMixin(tasks, categories, nextTaskId, nextCategoryId);
};
