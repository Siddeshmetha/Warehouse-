"use client"

import { useState } from "react"
import { UserTable } from "@/components/users/user-table"
import { UserForm } from "@/components/users/user-form"
import { DeleteUserDialog } from "@/components/users/delete-user-dialog"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { WithSidebar } from "@/components/layout/with-sidebar"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import type { User, CreateUserForm } from "@/lib/types"

type ViewMode = "list" | "create" | "edit"

export default function UsersPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleCreateUser = () => {
    setSelectedUser(null)
    setViewMode("create")
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setViewMode("edit")
  }

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user)
  }

  const handleFormSubmit = async (data: CreateUserForm) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500))

      if (viewMode === "create") {
        console.log("Creating user:", data)
        // In a real app, this would call an API to create the user
      } else {
        console.log("Updating user:", selectedUser?.id, data)
        // In a real app, this would call an API to update the user
      }

      setViewMode("list")
      setSelectedUser(null)
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormCancel = () => {
    setViewMode("list")
    setSelectedUser(null)
  }

  const handleConfirmDelete = async (user: User) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    console.log("Deleting user:", user.id)
    // In a real app, this would call an API to delete the user
    setUserToDelete(null)
  }

  return (
    <ProtectedRoute requiredRoles={["Admin"]}>
      <WithSidebar>
        <div className="space-y-6">
        {viewMode === "list" ? (
          <>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Users</h1>
              <p className="text-muted-foreground">Manage system users and their access permissions</p>
            </div>
            <UserTable onCreateUser={handleCreateUser} onEditUser={handleEditUser} onDeleteUser={handleDeleteUser} />
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={handleFormCancel}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {viewMode === "create" ? "Create User" : "Edit User"}
                </h1>
                <p className="text-muted-foreground">
                  {viewMode === "create"
                    ? "Add a new user to the system"
                    : `Update ${selectedUser?.fullName}'s information`}
                </p>
              </div>
            </div>
            <UserForm
              user={selectedUser}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              isLoading={isLoading}
            />
          </>
        )}
        </div>

        <DeleteUserDialog
          user={userToDelete}
          open={!!userToDelete}
          onOpenChange={(open) => !open && setUserToDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      </WithSidebar>
    </ProtectedRoute>
  )
}
