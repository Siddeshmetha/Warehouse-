import api from "@/lib/api/axios"

export const authService = {
  login: async (email: string, password: string) => {
    // Backend currently exposes POST /login
    const res = await api.post("/login", { EmailId: email, Password: password })
    return res.data
  },

  register: async (userData: any) => {
    // Placeholder: adjust when backend provides /auth/register
    const res = await api.post("/auth/register", userData)
    return res.data
  },

  getProfile: async () => {
    // Placeholder: adjust when backend provides /auth/me
    const res = await api.get("/auth/me")
    return res.data
  },
}

export default authService


