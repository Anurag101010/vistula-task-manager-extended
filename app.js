// Advanced Task Manager - talks to the Supabase REST API with fetch()
let CONFIG;
let tasks = [];

const $ = (id) => document.getElementById(id);

// Escape text before putting it into HTML (prevents XSS)
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// One helper for every request: adds the URL and the required headers
async function api(path, options = {}) {
  const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: CONFIG.supabaseKey,
      // Old-style anon keys are JWTs (start with "eyJ"); new sb_publishable_ keys are not
      ...(CONFIG.supabaseKey.startsWith("eyJ") && { Authorization: `Bearer ${CONFIG.supabaseKey}` }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}

function showError(err) {
  console.error(err);
  $("message").textContent = "Something went wrong: " + err.message;
}

// GET /categories?select=*
async function loadCategories() {
  const categories = await api("categories?select=*&order=name.asc");
  const options = categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  const current = $("category").value;
  const currentFilter = $("filter-category").value;
  $("category").innerHTML = options;
  $("filter-category").innerHTML = `<option value="all">All</option>` + options;
  if (current) $("category").value = current;
  if (currentFilter) $("filter-category").value = currentFilter;
}

// GET /tasks?select=*,categories(name)  (+ optional filters)
async function loadTasks() {
  let query = "tasks?select=*,categories(name)&order=id.desc";
  const cat = $("filter-category").value;
  const status = $("filter-status").value;
  if (cat && cat !== "all") query += `&category_id=eq.${encodeURIComponent(cat)}`;
  if (status !== "all") query += `&completed=eq.${status}`;
  tasks = await api(query);
  renderTasks();
}

function renderTasks() {
  if (tasks.length === 0) {
    $("task-list").innerHTML = "<li>No tasks match. Add one above.</li>";
    return;
  }
  $("task-list").innerHTML = tasks.map((t) => `
    <li class="${t.completed ? "done" : ""}">
      <input type="checkbox" style="width:auto;margin-top:6px" ${t.completed ? "checked" : ""}
             aria-label="Completed" onchange="toggleTask(${t.id}, this.checked)">
      <div class="body">
        <div class="title">${esc(t.title)}</div>
        <div class="cat">${esc(t.categories?.name ?? "No category")}</div>
        <div class="desc">${esc(t.description)}</div>
      </div>
      <div class="actions">
        <button class="secondary" onclick="startEdit(${t.id})">Edit</button>
        <button class="danger" onclick="deleteTask(${t.id})">Delete</button>
      </div>
    </li>`).join("");
}

// POST /tasks  or  PATCH /tasks?id=eq.X
async function saveTask(e) {
  e.preventDefault();
  const id = $("task-id").value;
  const body = {
    title: $("title").value.trim(),
    description: $("description").value.trim() || null,
    category_id: Number($("category").value),
  };
  try {
    if (id) await api(`tasks?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(body) });
    else await api("tasks", { method: "POST", body: JSON.stringify(body) });
    resetForm();
    await loadTasks();
  } catch (err) { showError(err); }
}

// PATCH /tasks?id=eq.X  (completed true/false)
async function toggleTask(id, completed) {
  try {
    await api(`tasks?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ completed }) });
    await loadTasks();
  } catch (err) { showError(err); }
}

// DELETE /tasks?id=eq.X
async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  try {
    await api(`tasks?id=eq.${id}`, { method: "DELETE" });
    await loadTasks();
  } catch (err) { showError(err); }
}

function startEdit(id) {
  const t = tasks.find((x) => x.id === id);
  $("task-id").value = t.id;
  $("title").value = t.title;
  $("description").value = t.description ?? "";
  $("category").value = t.category_id;
  $("form-title").textContent = "Edit task";
  $("save-btn").textContent = "Save changes";
  $("cancel-btn").hidden = false;
  $("title").focus();
}

function resetForm() {
  $("task-form").reset();
  $("task-id").value = "";
  $("form-title").textContent = "New task";
  $("save-btn").textContent = "Add task";
  $("cancel-btn").hidden = true;
}

// POST /categories
async function addCategory(e) {
  e.preventDefault();
  try {
    await api("categories", { method: "POST", body: JSON.stringify({ name: $("category-name").value.trim() }) });
    $("category-form").reset();
    await loadCategories();
  } catch (err) { showError(err); }
}

async function init() {
  try {
    CONFIG = await (await fetch("config.json")).json();
    await loadCategories();
    await loadTasks();
  } catch (err) { showError(err); }
}

$("task-form").addEventListener("submit", saveTask);
$("category-form").addEventListener("submit", addCategory);
$("cancel-btn").addEventListener("click", resetForm);
$("filter-category").addEventListener("change", () => loadTasks().catch(showError));
$("filter-status").addEventListener("change", () => loadTasks().catch(showError));
init();
