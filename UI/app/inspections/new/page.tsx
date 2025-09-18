"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Image as ImageIcon, FileVideo } from "lucide-react"
import checklistService from "@/services/checklistService"
import inspectionService from "@/services/inspectionService"
import { useAuth } from "@/contexts/auth-context"

type Checklist = { id: number; name: string }
type ChecklistItem = { id: number; description: string; risk_weight: number }

type ItemResponse = {
  checklist_item_id: number
  status: "yes" | "no" | "na"
  notes?: string
}

export default function NewInspectionPage() {
  return (
    <ProtectedRoute requiredRoles={["Admin", "Inspector"]}>
      <WithSidebar>
        <NewInspectionForm />
      </WithSidebar>
    </ProtectedRoute>
  )
}

function NewInspectionForm() {
  const router = useRouter()
  const { user } = useAuth()

  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [selectedChecklistId, setSelectedChecklistId] = useState<number | null>(null)
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [responses, setResponses] = useState<Record<number, ItemResponse>>({})
  const [files, setFiles] = useState<File[]>([])
  const [itemFiles, setItemFiles] = useState<Record<number, File[]>>({})
  const [submitting, setSubmitting] = useState(false)
  const [loadingItems, setLoadingItems] = useState(false)

  // Load checklists
  useEffect(() => {
    ;(async () => {
      const data = await checklistService.getChecklists()
      setChecklists(data)
    })()
  }, [])

  // Load items when checklist changes
  useEffect(() => {
    if (!selectedChecklistId) return
    setLoadingItems(true)
    ;(async () => {
      const data = await checklistService.getChecklist(selectedChecklistId)
      setItems(data.items || [])
      // reset responses when checklist changes
      const next: Record<number, ItemResponse> = {}
      for (const it of data.items || []) {
        next[it.id] = { checklist_item_id: it.id, status: "na", notes: "" }
      }
      setResponses(next)
      setLoadingItems(false)
    })()
  }, [selectedChecklistId])

  const allValid = useMemo(() => {
    if (!selectedChecklistId || items.length === 0) return false
    return items.every((it) => responses[it.id]?.status)
  }, [selectedChecklistId, items, responses])

  const handleResponseChange = (itemId: number, patch: Partial<ItemResponse>) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: { ...(prev[itemId] || { checklist_item_id: itemId, status: "na" }), ...patch },
    }))
  }

  const onFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const onItemFilesSelected = (itemId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setItemFiles((prev) => ({ ...prev, [itemId]: Array.from(e.target.files || []) }))
    }
  }

  const onSubmit = async () => {
    if (!user) return
    if (!selectedChecklistId) return
    try {
      setSubmitting(true)
      // Create inspection with items
      const payload = {
        warehouse_id: 1, // adapt as needed
        inspector_id: user.id,
        manager_id: 1, // adapt as needed
        data: null,
        status: "In Progress",
        remarks: null,
        items: Object.values(responses).map((r) => ({
          checklist_item_id: r.checklist_item_id,
          status: r.status,
          notes: r.notes || "",
        })),
      }

      const created = await inspectionService.createInspection(payload)
      const inspectionId = created.Id_Inspections || created.id || created.Id || created.InspectionId

      // Upload evidence
      if (inspectionId && files.length > 0) {
        for (const file of files) {
          await inspectionService.uploadEvidence(inspectionId, file)
        }
      }

      // Upload per-item evidence
      if (inspectionId && Object.keys(itemFiles).length > 0) {
        for (const [itemIdStr, filesForItem] of Object.entries(itemFiles)) {
          const itemId = Number(itemIdStr)
          for (const file of filesForItem) {
            await inspectionService.uploadEvidence(inspectionId, file, undefined, itemId)
          }
        }
      }

      // Navigate to details
      router.push(`/inspections/${inspectionId}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Inspection</h1>
        <p className="text-muted-foreground">Select a checklist and record findings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Checklist</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label>Checklist</Label>
            <Select onValueChange={(v) => setSelectedChecklistId(Number(v))}>
              <SelectTrigger className="w-full md:w-80">
                <SelectValue placeholder="Choose a checklist" />
              </SelectTrigger>
              <SelectContent>
                {checklists.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {loadingItems && (
          <div className="flex items-center text-muted-foreground"><Loader2 className="h-4 w-4 mr-2 animate-spin"/>Loading items...</div>
        )}
        {!loadingItems && items.map((item) => (
          <Card key={item.id} className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">{item.description}</CardTitle>
                <Badge variant="secondary">Risk {item.risk_weight}</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div>
                <Label className="mb-2 block">Mark Answer</Label>
                <RadioGroup
                  value={responses[item.id]?.status || "na"}
                  onValueChange={(v) => handleResponseChange(item.id, { status: v as any })}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id={`yes-${item.id}`} />
                    <Label htmlFor={`yes-${item.id}`}>Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id={`no-${item.id}`} />
                    <Label htmlFor={`no-${item.id}`}>No</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="na" id={`na-${item.id}`} />
                    <Label htmlFor={`na-${item.id}`}>N/A</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor={`notes-${item.id}`} className="mb-2 block">Notes (optional)</Label>
                <Textarea
                  id={`notes-${item.id}`}
                  value={responses[item.id]?.notes || ""}
                  onChange={(e) => handleResponseChange(item.id, { notes: e.target.value })}
                  placeholder="Add any remarks"
                />
              </div>

              <div>
                <Label className="mb-2 block">Camera Image Option</Label>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => onItemFilesSelected(item.id, e)}
                />
                {itemFiles[item.id]?.length ? (
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {itemFiles[item.id].map((f, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1">{f.name}</span>
                    ))}
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evidence Upload</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <input type="file" multiple accept="image/*,video/*" onChange={onFilesSelected} />
          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {files.map((f, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1">
                  {f.type.startsWith("image/") ? <ImageIcon className="h-3 w-3"/> : <FileVideo className="h-3 w-3"/>}
                  {f.name}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button disabled={!allValid || submitting} onClick={onSubmit}>
          {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin"/>}
          Create Inspection
        </Button>
      </div>
    </div>
  )
}


