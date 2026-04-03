## Submission Notes

### What I'd test next
Given more time, I would:
- Test edge cases around invalid query parameters (page, limit, status)
- Add tests for concurrent updates and data consistency

### What surprised me
- Pagination logic had an issue where page calculation skipped initial results
- Status filtering used partial matching instead of exact matching, which could lead to incorrect results

### Questions before shipping
- What should happen if a task is reassigned — overwrite or reject?
