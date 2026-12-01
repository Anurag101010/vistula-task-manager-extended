# Advanced Task Manager

**Student ID:** 74379
**Live application:** https://USERNAME.github.io/vistula-task-manager-extended/
**Statistics page:** https://USERNAME.github.io/vistula-task-manager-extended/statistics.html
**info.json:** https://USERNAME.github.io/vistula-task-manager-extended/info.json

## Database structure
| Table | Column | Type | Notes |
|---|---|---|---|
| categories | id | BIGINT | Primary key, auto-generated |
| categories | name | TEXT | Required |
| tasks | id | BIGINT | Primary key, auto-generated |
| tasks | title | TEXT | Required |
| tasks | description | TEXT | Optional |
| tasks | completed | BOOLEAN | Default false |
| tasks | category_id | BIGINT | Foreign key -> categories.id |

The SQL is in `database.sql`.

## Relationship between tasks and categories
One-to-many: one category can contain many tasks, and each task belongs to one category.
`tasks.category_id` is a foreign key that points to `categories.id`.

## Example REST API requests
Base URL: `https://YOUR-PROJECT-ID.supabase.co/rest/v1` (headers: `apikey` and `Authorization: Bearer <anon key>`)

```
GET   /categories?select=*
POST  /categories                          body: {"name":"Fitness"}
GET   /tasks?select=*,categories(name)
GET   /tasks?category_id=eq.1
GET   /tasks?completed=eq.false
PATCH /tasks?id=eq.1                       body: {"category_id":2}
```

## Pull Requests
- PR 1 (partner adds statistics page to my repo): PASTE-LINK-HERE
- PR 2 (I add statistics page to partner's repo): PASTE-LINK-HERE

## Security
Only the public anon key is used (in `config.json`). Row Level Security is enabled on both tables.
