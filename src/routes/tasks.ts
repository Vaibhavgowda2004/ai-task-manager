import { json, error } from "../utils/response";

export async function handleTasks(request: Request, env: any) {
  const url = new URL(request.url);
  const method = request.method;

// GET ALL WITH PAGINATION + FILTERING (PRO VERSION)
if (url.pathname === "/tasks" && method === "GET") {
  const status = url.searchParams.get("status");
  const search = url.searchParams.get("search");
  const page = Number(url.searchParams.get("page")) || 1;
  const limit = Number(url.searchParams.get("limit")) || 5;

  const offset = (page - 1) * limit;

  let baseQuery = "FROM tasks WHERE 1=1";
  const bindings: any[] = [];

  if (status) {
    baseQuery += " AND status = ?";
    bindings.push(status);
  }

  if (search) {
    baseQuery += " AND title LIKE ?";
    bindings.push(`%${search}%`);
  }

  // 🔹 Get total count

  const countQuery = `SELECT COUNT(*) as total ${baseQuery}`;
  const { results: countResult } = await env.ai_task_db
    .prepare(countQuery)
    .bind(...bindings)
    .all();

  const totalRecords = countResult[0].total;
  const totalPages = Math.ceil(totalRecords / limit);

  // 🔹 Get paginated data
  const sort = url.searchParams.get("sort") === "asc" ? "ASC" : "DESC";
  const dataQuery = `SELECT * ${baseQuery} ORDER BY id ${sort} LIMIT ? OFFSET ?`;
  const { results } = await env.ai_task_db
    .prepare(dataQuery)
    .bind(...bindings, limit, offset)
    .all();

  return json({
    totalRecords,
    totalPages,
    currentPage: page,
    pageSize: limit,
    data: results
  });
}

  // GET BY ID
  if (url.pathname.startsWith("/tasks/") && method === "GET") {
    const id = Number(url.pathname.split("/")[2]);

    const { results } = await env.ai_task_db
      .prepare("SELECT * FROM tasks WHERE id = ?")
      .bind(id)
      .all();

    if (!results.length) return error("Task not found", 404);

    return json(results[0]);
  }

  // POST
  if (url.pathname === "/tasks" && method === "POST") {
    const body: any = await request.json();

    if (!body.title) return error("Title is required");

    const result = await env.ai_task_db
      .prepare("INSERT INTO tasks (title, status) VALUES (?, ?)")
      .bind(body.title, "pending")
      .run();

    return json(
      {
        id: result.meta.last_row_id,
        title: body.title,
        status: "pending",
      },
      201
    );
  }

  // PATCH
  if (url.pathname.startsWith("/tasks/") && method === "PATCH") {
    const id = Number(url.pathname.split("/")[2]);

    const { results } = await env.ai_task_db
      .prepare("SELECT * FROM tasks WHERE id = ?")
      .bind(id)
      .all();

    if (!results.length) return error("Task not found", 404);

    const newStatus =
      results[0].status === "pending" ? "completed" : "pending";

    await env.ai_task_db
      .prepare("UPDATE tasks SET status = ? WHERE id = ?")
      .bind(newStatus, id)
      .run();

    return json({ id, status: newStatus });
  }
  
  // PUT
if (url.pathname.startsWith("/tasks/") && method === "PUT") {
  const id = Number(url.pathname.split("/")[2]);
  const body: any = await request.json();

  if (!body.title) return error("Title is required");

  const { results } = await env.ai_task_db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .bind(id)
    .all();

  if (!results.length) return error("Task not found", 404);

  await env.ai_task_db
    .prepare("UPDATE tasks SET title = ? WHERE id = ?")
    .bind(body.title, id)
    .run();

  return json({ id, title: body.title });
}
  // DELETE
if (url.pathname.startsWith("/tasks/") && method === "DELETE") {
  const id = Number(url.pathname.split("/")[2]);

  const { results } = await env.ai_task_db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .bind(id)
    .all();

  if (!results.length) return error("Task not found", 404);

  await env.ai_task_db
    .prepare("DELETE FROM tasks WHERE id = ?")
    .bind(id)
    .run();

  return json({ message: "Task deleted successfully" });
}

// SAVE USER PREFERENCES (KV)
if (url.pathname === "/preferences" && method === "POST") {
  const body: any = await request.json();

  await env.TASK_KV.put(
    "user-preferences",
    JSON.stringify(body)
  );

  return json({ message: "Preferences saved successfully" });
}

// GET USER PREFERENCES (KV)
if (url.pathname === "/preferences" && method === "GET") {
  const data = await env.TASK_KV.get("user-preferences");

  return json({
    preferences: data ? JSON.parse(data) : null
  });
}


// AI SUGGESTION ENDPOINT
if (url.pathname === "/ai/suggest" && method === "POST") {
  const body: any = await request.json();

  if (!body.prompt) return error("Prompt is required");

  const response = await env.AI.run(
    "@cf/meta/llama-3-8b-instruct",
    {
      messages: [
        {
          role: "system",
          content: "You are a productivity assistant."
        },
        {
          role: "user",
          content: body.prompt
        }
      ]
    }
  );

  return json({
    suggestion: response.response
  });
}

  return error("Route not found", 404);
}