import { deleteRestock, setRestockBought } from "@/lib/data";
import { isStaffAuthed } from "@/lib/auth";

// Staff: tick an item off as bought ({ bought: true }) or put it back.
export async function PATCH(request, { params }) {
  if (!(await isStaffAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const item = await setRestockBought(Number(id), !!body.bought);
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true, item });
}

export async function DELETE(request, { params }) {
  if (!(await isStaffAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const item = await deleteRestock(Number(id));
  if (!item) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}
