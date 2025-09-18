import api from "@/lib/api/axios"

export const inspectionService = {
  createInspection: async (data: any) => {
    const res = await api.post("/inspections", data)
    return res.data
  },
  getInspection: async (id: number) => {
    const res = await api.get(`/inspections/${id}`)
    return res.data
  },
  uploadEvidence: async (id: number, file: File, fileType?: string, checklistItemId?: number) => {
    const form = new FormData()
    form.append("file", file)
    if (fileType) form.append("file_type", fileType)
    if (checklistItemId) form.append("checklist_item_id", String(checklistItemId))
    const res = await api.post(`/inspections/${id}/evidence`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return res.data
  },
  completeInspection: async (id: number) => {
    const res = await api.post(`/inspections/${id}/complete`)
    return res.data
  },
}

export default inspectionService


