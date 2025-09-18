"use client"

import { useState } from "react"
import { WarehouseTable } from "@/components/warehouses/warehouse-table"
import { WarehouseForm } from "@/components/warehouses/warehouse-form"
import { WarehouseDetails } from "@/components/warehouses/warehouse-details"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import type { Warehouse, CreateWarehouseForm } from "@/lib/types"

type ViewMode = "list" | "create" | "edit" | "details"

export default function WarehousesPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleCreateWarehouse = () => {
    setSelectedWarehouse(null)
    setViewMode("create")
  }

  const handleEditWarehouse = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse)
    setViewMode("edit")
  }

  const handleViewDetails = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse)
    setViewMode("details")
  }

  const handleDeleteWarehouse = (warehouse: Warehouse) => {
    // In a real app, this would show a confirmation dialog
    console.log("Deleting warehouse:", warehouse.id)
  }

  const handleFormSubmit = async (data: CreateWarehouseForm) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500))

      if (viewMode === "create") {
        console.log("Creating warehouse:", data)
      } else {
        console.log("Updating warehouse:", selectedWarehouse?.id, data)
      }

      setViewMode("list")
      setSelectedWarehouse(null)
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormCancel = () => {
    setViewMode("list")
    setSelectedWarehouse(null)
  }

  const handleEditFromDetails = () => {
    setViewMode("edit")
  }

  const handleCloseDetails = () => {
    setViewMode("list")
    setSelectedWarehouse(null)
  }

  return (
    <ProtectedRoute requiredRoles={["Admin", "Warehouse Manager"]}>
      <WithSidebar>
        <div className="space-y-6">
        {viewMode === "list" ? (
          <>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Warehouses</h1>
              <p className="text-muted-foreground">Manage warehouse locations, capacity, and assignments</p>
            </div>
            <WarehouseTable
              onCreateWarehouse={handleCreateWarehouse}
              onEditWarehouse={handleEditWarehouse}
              onDeleteWarehouse={handleDeleteWarehouse}
              onViewDetails={handleViewDetails}
            />
          </>
        ) : viewMode === "details" && selectedWarehouse ? (
          <>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleCloseDetails}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Warehouse Details</h1>
                <p className="text-muted-foreground">Detailed information and statistics</p>
              </div>
            </div>
            <WarehouseDetails
              warehouse={selectedWarehouse}
              onEdit={handleEditFromDetails}
              onClose={handleCloseDetails}
            />
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleFormCancel}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {viewMode === "create" ? "Create Warehouse" : "Edit Warehouse"}
                </h1>
                <p className="text-muted-foreground">
                  {viewMode === "create"
                    ? "Add a new warehouse location to the system"
                    : `Update ${selectedWarehouse?.name}'s information`}
                </p>
              </div>
            </div>
            <WarehouseForm
              warehouse={selectedWarehouse}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              isLoading={isLoading}
            />
          </>
        )}
        </div>
      </WithSidebar>
    </ProtectedRoute>
  )
}
