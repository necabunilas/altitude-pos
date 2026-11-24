import { requireStaff } from "@/lib/auth";
import AdminNav from "../AdminNav";
import RestockView from "./RestockView";

export const dynamic = "force-dynamic";

export default async function RestockPage() {
  await requireStaff();
  return (
    <div className="bg-cream">
      <AdminNav />
      <RestockView />
    </div>
  );
}
