import { redirect } from "next/navigation"
import { getAdminSession } from "@/lib/auth/admin"
import AdminDashboard from "@/components/admin/Dashboard"

export default async function AdminPage() {
  const ok = await getAdminSession()
  if (!ok) redirect("/admin/login")

  return <AdminDashboard />
}
