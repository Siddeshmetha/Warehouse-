import api from "@/lib/api/axios"

export interface AnalyticsSummary {
  total_inspections: number
  approved_count: number
  pending_count: number
  avg_risk_score: number
}

export interface MonthlyData {
  month: string
  count: number
}

export interface RiskTrendData {
  month: string
  avg_risk: number
}

export interface StatusDistribution {
  pass?: number
  fail?: number
  na?: number
}

export interface AnalyticsData {
  summary: AnalyticsSummary
  monthly_inspections: MonthlyData[]
  status_distribution: StatusDistribution
  risk_trends: RiskTrendData[]
}

export interface WarehouseAnalytics {
  warehouse_id: number
  summary: AnalyticsSummary
}

class AnalyticsService {
  async getInspectionSummary(): Promise<AnalyticsData> {
    const response = await api.get("/analytics/inspections/summary")
    return response.data
  }

  async getWarehouseAnalytics(warehouseId: number): Promise<WarehouseAnalytics> {
    const response = await api.get(`/analytics/inspections/warehouse/${warehouseId}`)
    return response.data
  }
}

export default new AnalyticsService()
