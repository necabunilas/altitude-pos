import { addRestock, listRestock } from "@/lib/data";
import { isStaffAuthed } from "@/lib/auth";

// Staff: the low stock list, or add to it.
export async function GET() {
  if (!(await isStaffAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(await listRestock());
}

export async function POST(request) {
  if (!(await isStaffAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  try {
    return Response.json({ ok: true, item: await addRestock(body.name) }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
