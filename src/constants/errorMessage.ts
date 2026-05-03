export const AUTH_ERRORS = {
  EMAIL_EXISTS: "Email already exists",
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCOUNT_DELETED:
    "This account was deleted. Contact support to reactivate it.",
  USER_NOT_FOUND: "User not found",
  FAILED_CREATION: "Failed to create user",
  REQUIRED_NAME: "Name is required",
} as const;

export const TASK_ERRORS = {
  NOT_FOUND: "Task not found",
  UNAUTHORIZED: "You don't own this task",
  TITLE_REQUIRED: "Title is required",
  TITLE_TOO_SHORT: "Title must be at least 3 characters",
  TITLE_TOO_LONG: "Title is too long (max 100 characters)",
  FAILED_CREATION: "Failed to create task",
  FAILED_UPDATE: "Failed to update task",
  FAILED_DELETE: "Failed to delete task",
  EXISTING_TASK: "Task with this ID already exists",
} as const;
