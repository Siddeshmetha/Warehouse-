import api from "@/lib/api/axios"

export const checklistService = {
  getChecklists: async () => {
    const res = await api.get("/checklists")
    return res.data
  },
  getChecklist: async (id: number) => {
    const res = await api.get(`/checklists/${id}`)
    return res.data
  },
  createChecklist: async (data: any) => {
    const res = await api.post("/checklists", data)
    return res.data
  },
  updateChecklist: async (id: number, data: any) => {
    const res = await api.put(`/checklists/${id}`, data)
    return res.data
  },
  deleteChecklist: async (id: number) => {
    const res = await api.delete(`/checklists/${id}`)
    return res.data
  },
}

export default checklistService


