import axios from "axios"

const api = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("warehouse_auth_token")
    if (token) {
      config.headers = config.headers || {}
      ;(config.headers as any)["Authorization"] = `Bearer ${token}`
    }
  } catch {}
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== "undefined") {
      window.location.href = "/login"
    }
    return Promise.reject(error)
  }
)

export default api


