"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import inspectionService from "@/services/inspectionService"
import managerService from "@/services/managerService"
import { useAuth } from "@/contexts/auth-context"

export default function ManagerApprovalReviewPage() {
  return (
    <ProtectedRoute requiredRoles={["Admin", "Warehouse Manager", "Manager"]}>
      <WithSidebar>
        <ReviewContent />
      </WithSidebar>
    </ProtectedRoute>
  )
}

function ReviewContent() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const { toast } = useToast()
  const id = Number(params?.id)

  const [data, setData] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [decision, setDecision] = useState<"approve" | "reject">("approve")
  const [remarks, setRemarks] = useState("")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    ;(async () => {
      const res = await inspectionService.getInspection(id)
      setData(res)
      setLoading(false)
    })()
  }, [id])

  const riskScore = data?.Risk_Score ?? data?.risk_score ?? 0
  const riskHigh = Number(riskScore) >= 70

  const onSubmit = async () => {
    if (!user) return
    setSubmitting(true)
    try {
      await managerService.approveInspection(user.id, {
        inspection_id: id,
        approved: decision === "approve",
        remarks,
      })
      toast({ title: "Decision submitted", description: `Inspection ${decision === "approve" ? "approved" : "rejected"}.` })
      router.push("/manager/approvals")
    } catch (e: any) {
      toast({ title: "Failed to submit decision", description: e?.message || "Please try again.", variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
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
          <h1 className="text-3xl font-bold tracking-tight">Review Inspection #{id}</h1>
          <p className="text-muted-foreground">Risk Score: <span className={riskHigh ? "text-red-600 font-semibold" : ""}>{riskScore}</span></p>
        {Boolean(data?.manager_approved ?? data?.Manager_Approved) && (
          <div className="mt-1">
            <Badge variant="secondary">Already Approved</Badge>
            {Boolean(data?.manager_remarks ?? data?.Manager_Remarks) && (
              <p className="text-sm text-muted-foreground mt-1">Remarks: {data?.manager_remarks ?? data?.Manager_Remarks}</p>
            )}
          </div>
        )}
        </div>
        <Badge variant={riskHigh ? "destructive" : "secondary"}>{riskHigh ? "High Risk" : "Normal Risk"}</Badge>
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
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {(data?.evidence || data?.Evidence || []).map((ev: any, idx: number) => (
            <div key={idx} className="rounded-md border p-3">
              <div className="font-medium break-all">{ev.file_path}</div>
              {String(ev.file_path).match(/\.(png|jpg|jpeg|gif)$/i) && (
                <img src={ev.file_path} alt="evidence" className="mt-2 w-full h-48 object-cover rounded" />
              )}
              {String(ev.file_path).match(/\.(mp4|webm|ogg)$/i) && (
                <video src={ev.file_path} controls className="mt-2 w-full h-48 object-cover rounded" />
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manager Approval</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div>
            <Label className="mb-2 block">Decision</Label>
            <RadioGroup value={decision} onValueChange={(v) => setDecision(v as any)} className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="approve" id="approve" />
                <Label htmlFor="approve" className="text-green-700">Approve</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="reject" id="reject" />
                <Label htmlFor="reject" className="text-red-700">Reject</Label>
              </div>
            </RadioGroup>
          </div>
          <div>
            <Label htmlFor="remarks" className="mb-2 block">Manager Remarks</Label>
            <Textarea id="remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add remarks..." />
          </div>
          <div className="flex gap-3">
            <Button variant="destructive" onClick={() => { setDecision("reject"); onSubmit(); }} disabled={submitting} className="bg-red-600 hover:bg-red-700">
              {submitting && decision === "reject" && <Loader2 className="h-4 w-4 mr-2 animate-spin"/>}
              Reject
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => { setDecision("approve"); onSubmit(); }} disabled={submitting}>
              {submitting && decision === "approve" && <Loader2 className="h-4 w-4 mr-2 animate-spin"/>}
              Approve
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
