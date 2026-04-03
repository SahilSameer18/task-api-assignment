## Bug: Incorrect Pagination Logic

### Expected Behavior
When requesting page=1 and limit=1, the API should return the first task.

### Actual Behavior
The API skips the first task and returns incorrect results.

### Steps to Reproduce
1. Create 2 tasks
2. Call GET /tasks?page=1&limit=1
3. Observe that the first task is not returned

### Root Cause
In `taskService.js`, pagination offset is calculated incorrectly:

const offset = page * limit;

**Fix:**
Change offset calculation to:
(page - 1) * limit
