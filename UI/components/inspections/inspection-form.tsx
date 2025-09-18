"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Inspection, CreateInspectionForm } from "@/lib/types"
import { mockWarehouses, mockCommodities, mockUsers, mockChecklists } from "@/lib/mock-data"

interface InspectionFormProps {
  inspection?: Inspection
  onSubmit: (data: CreateInspectionForm) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export function InspectionForm({ inspection, onSubmit, onCancel, isLoading = false }: InspectionFormProps) {
  const [formData, setFormData] = useState<CreateInspectionForm>({
    warehouseId: inspection?.warehouseId || 0,
    commodityId: inspection?.commodityId || 0,
    checklistId: inspection?.checklistId || 0,
    inspectionDate: inspection?.inspectionDate || "",
    notes: inspection?.notes || "",
    location: undefined,
    warehouseCode: undefined,
    borrowerNameAddress: undefined,
    qualityUnderPledge: undefined,
    cmServiceName: undefined,
    auditName: undefined,
  })
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    inspection?.inspectionDate ? new Date(inspection.inspectionDate) : undefined,
  )

  const handleDateSelect = (date: Date | undefined) => {
    console.log("Date selected:", date)
    setSelectedDate(date)
  }
  const [error, setError] = useState("")

  // Get inspectors for the dropdown
  const inspectors = mockUsers.filter((user) => user.role === "Inspector" || user.role === "Admin")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Basic validation
    if (!formData.warehouseId || !formData.commodityId || !formData.checklistId || !selectedDate) {
      setError("Please fill in all required fields")
      return
    }

    const submissionData = {
      ...formData,
      inspectionDate: format(selectedDate, "yyyy-MM-dd"),
    }

    try {
      await onSubmit(submissionData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    }
  }

  const handleInputChange = (field: keyof CreateInspectionForm, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{inspection ? "Edit Inspection" : "Schedule New Inspection"}</CardTitle>
        <CardDescription>
          {inspection ? "Update inspection details and schedule" : "Schedule a new warehouse inspection"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="warehouse">Warehouse *</Label>
              <Select
                value={formData.warehouseId.toString()}
                onValueChange={(value) => handleInputChange("warehouseId", Number.parseInt(value))}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select warehouse" />
                </SelectTrigger>
                <SelectContent>
                  {mockWarehouses.map((warehouse) => (
                    <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                      {warehouse.name} - {warehouse.location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="commodity">Commodity *</Label>
              <Select
                value={formData.commodityId.toString()}
                onValueChange={(value) => handleInputChange("commodityId", Number.parseInt(value))}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select commodity" />
                </SelectTrigger>
                <SelectContent>
                  {mockCommodities.map((commodity) => (
                    <SelectItem key={commodity.id} value={commodity.id.toString()}>
                      {commodity.name} ({commodity.category})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="warehouseCode">WH ID</Label>
              <Input
                id="warehouseCode"
                value={formData.warehouseCode || ""}
                onChange={(e) => handleInputChange("warehouseCode", e.target.value)}
                placeholder="Enter warehouse code"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location || ""}
                onChange={(e) => handleInputChange("location", e.target.value)}
                placeholder="City / Address"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="checklist">Inspection Checklist *</Label>
            <Select
              value={formData.checklistId.toString()}
              onValueChange={(value) => handleInputChange("checklistId", Number.parseInt(value))}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select checklist" />
              </SelectTrigger>
              <SelectContent>
                {mockChecklists.map((checklist) => (
                  <SelectItem key={checklist.id} value={checklist.id.toString()}>
                    {checklist.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
  <Label htmlFor="inspectionDate">Inspection Date *</Label>
  <Input
    id="inspectionDate"
    type="date"
    value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
    onChange={(e) => setSelectedDate(new Date(e.target.value))}
    disabled={isLoading}
  />
  {selectedDate && (
    <p className="text-sm text-muted-foreground">
      Selected: {format(selectedDate, "yyyy-MM-dd")}
    </p>
  )}
</div>


          <div className="space-y-2">
            <Label htmlFor="borrowerNameAddress">Borrower Name & Address</Label>
            <Textarea
              id="borrowerNameAddress"
              value={formData.borrowerNameAddress || ""}
              onChange={(e) => handleInputChange("borrowerNameAddress", e.target.value)}
              placeholder="Enter borrower name and address"
              disabled={isLoading}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qualityUnderPledge">Quality under pledge</Label>
              <Input
                id="qualityUnderPledge"
                value={formData.qualityUnderPledge || ""}
                onChange={(e) => handleInputChange("qualityUnderPledge", e.target.value)}
                placeholder="e.g. Grade A"
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cmServiceName">Name of CM service</Label>
              <Input
                id="cmServiceName"
                value={formData.cmServiceName || ""}
                onChange={(e) => handleInputChange("cmServiceName", e.target.value)}
                placeholder="Enter CM service name"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="auditName">Audit Name</Label>
            <Input
              id="auditName"
              value={formData.auditName || ""}
              onChange={(e) => handleInputChange("auditName", e.target.value)}
              placeholder="Enter audit name"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Add any additional notes or special instructions"
              disabled={isLoading}
              rows={3}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {inspection ? "Updating..." : "Scheduling..."}
                </>
              ) : inspection ? (
                "Update Inspection"
              ) : (
                "Schedule Inspection"
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
