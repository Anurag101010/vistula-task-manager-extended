# Advanced Task Manager

**Student ID:** 74379

**Live application:** https://anurag101010.github.io/vistula-task-manager-extended/
**Statistics page:** https://anurag101010.github.io/vistula-task-manager-extended/statistics.html
**info.json:** https://anurag101010.github.io/vistula-task-manager-extended/info.json

Built with HTML, CSS and JavaScript, GitHub Pages and Supabase (PostgreSQL + REST API). No separate backend server is used.

## Features
- Create, edit, complete/uncomplete and delete tasks
- Create categories and assign or change a task's category
- Category name shown next to each task
- Filter tasks by category and by completion status
- Statistics page (total, completed, incomplete, percentage, tasks per category) with a Refresh Statistics button

## Database structure
| Table | Column | Type | Notes |
|---|---|---|---|
| categories | id | BIGINT | Primary key, auto-generated |
| categories | name | TEXT | Required |
| tasks | id | BIGINT | Primary key, auto-generated |
| tasks | title | TEXT | Required |
| tasks | description | TEXT | Optional |
| tasks | completed | BOOLEAN | Default false |
| tasks | category_id | BIGINT | Foreign key referencing categories.id |

The SQL used to create the tables, relationship, Row Level Security policies and grants is in `database.sql`.

## Relationship between tasks and categories
One-to-many: one category can contain many tasks, and each task belongs to one category.
`tasks.category_id` is a foreign key that references `categories.id`.
Row Level Security is enabled on both tables, and the app only uses the public publishable key (in `config.json`).

## Example REST API requests
Base URL: `https://qlxzoirhmvqcbwvfnwex.supabase.co/rest/v1`
Headers: `apikey: <publishable key>` (and `Content-Type: application/json` for POST/PATCH)

```
GET   /categories?select=*
POST  /categories                          body: {"name":"Fitness"}
GET   /tasks?select=*,categories(name)
GET   /tasks?category_id=eq.1
GET   /tasks?completed=eq.false
PATCH /tasks?id=eq.1                       body: {"category_id":2}
```

## Pull Requests (team collaboration)
- PR 1 - partner adds the statistics page to my repository (merged): https://github.com/Anurag101010/vistula-task-manager-extended/pull/1
- PR 2 - I add the statistics page to my partner's repository (merged): https://github.com/anurag7codder/vistula-task-manager-extended/pull/2
