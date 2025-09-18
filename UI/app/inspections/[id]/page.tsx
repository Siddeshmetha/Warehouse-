"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import inspectionService from "@/services/inspectionService"

export default function InspectionDetailsPage() {
  return (
    <ProtectedRoute requiredRoles={["Admin", "Inspector", "Warehouse Manager"]}>
      <WithSidebar>
        <InspectionDetailsContent />
      </WithSidebar>
    </ProtectedRoute>
  )
}

function InspectionDetailsContent() {
  const params = useParams()
  const router = useRouter()
  const id = Number(params?.id)
  const [data, setData] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    if (!id) return
    ;(async () => {
      const res = await inspectionService.getInspection(id)
      setData(res)
      setLoading(false)
    })()
  }, [id])

  const onComplete = async () => {
    setCompleting(true)
    await inspectionService.completeInspection(id)
    const refreshed = await inspectionService.getInspection(id)
    setData(refreshed)
    setCompleting(false)
  }

  if (loading) {
    return (
      <div className="flex items-center text-muted-foreground"><Loader2 className="h-4 w-4 mr-2 animate-spin"/>Loading...</div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inspection #{id}</h1>
          <p className="text-muted-foreground">Status: {data?.Status || data?.status}</p>
        </div>
        <Button onClick={onComplete} disabled={completing}>
          {completing && <Loader2 className="h-4 w-4 mr-2 animate-spin"/>}
          Complete Inspection
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Checklist Responses</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {(data?.inspection_items || data?.InspectionItems || []).map((it: any, idx: number) => (
            <div key={idx} className="rounded-md border p-3">
              <div className="flex items-center justify-between">
                <div className="font-medium">Item #{it.checklist_item_id}</div>
                <Badge variant={it.status === "fail" ? "destructive" : it.status === "pass" ? "default" : "secondary"}>
                  {it.status?.toUpperCase()}
                </Badge>
              </div>
              {it.notes && <div className="text-sm text-muted-foreground mt-1">{it.notes}</div>}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evidence</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {(data?.evidence || data?.Evidence || []).map((ev: any, idx: number) => (
            <div key={idx} className="rounded-md border p-3">
              <div className="font-medium break-all">{ev.file_path}</div>
              {String(ev.file_path).match(/\.(png|jpg|jpeg|gif)$/i) && (
                <img src={ev.file_path} alt="evidence" className="mt-2 max-h-64 rounded" />
              )}
              {String(ev.file_path).match(/\.(mp4|webm|ogg)$/i) && (
                <video src={ev.file_path} controls className="mt-2 max-h-64 rounded" />
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}


