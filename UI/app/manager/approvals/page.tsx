"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import managerService from "@/services/managerService"
import { useAuth } from "@/contexts/auth-context"

export default function ManagerApprovalsPage() {
  return (
    <ProtectedRoute requiredRoles={["Admin", "Warehouse Manager", "Manager"]}>
      <WithSidebar>
        <ApprovalsContent />
      </WithSidebar>
    </ProtectedRoute>
  )
}

function ApprovalsContent() {
  const router = useRouter()
  const { user } = useAuth()
  const [rows, setRows] = useState<any[]>([])

  useEffect(() => {
    if (!user) return
    ;(async () => {
      try {
        const data = await managerService.getPendingApprovals(user.id)
        setRows(data || [])
      } catch (e) {
        setRows([])
      }
    })()
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pending Approvals</h1>
        <p className="text-muted-foreground">Review completed inspections awaiting your approval</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inspections</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Inspector</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id || r.Id_Inspections}>
                  <TableCell>{r.id || r.Id_Inspections}</TableCell>
                  <TableCell>{r.warehouse?.name || r.Warehouse_Name || r.Warehouse_Id}</TableCell>
                  <TableCell>{r.inspector?.name || r.Inspector_Name || r.Inspector_Id}</TableCell>
                  <TableCell>{r.created_at || r.Created_At}</TableCell>
                  <TableCell>{r.risk_score ?? r.Risk_Score ?? "-"}</TableCell>
                  <TableCell>{r.status || r.Status}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" onClick={() => router.push(`/manager/approvals/${r.id || r.Id_Inspections}`)}>Review</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
