import api from "@/lib/api/axios"

export const managerService = {
  getPendingApprovals: async (managerId: number) => {
    // Placeholder endpoint; implement on backend if needed
    const res = await api.get(`/managers/${managerId}/approvals`)
    return res.data
  },
  approveInspection: async (managerId: number, data: { inspection_id: number; approve: boolean; remarks?: string }) => {
    const form = new FormData()
    form.append("inspection_id", String(data.inspection_id))
    form.append("approve", String(data.approve))
    if (data.remarks) form.append("remarks", data.remarks)
    const res = await api.post(`/inspections/managers/${managerId}/approvals`, form)
    return res.data
  },
}

export default managerService


