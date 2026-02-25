package handler

import (
	"context"
	"time"

	"erp-backend/internal/domain"
	"erp-backend/internal/repository"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
)

// DashboardHandler xử lý dữ liệu tổng quan
type DashboardHandler struct {
	Orders       *repository.GenericRepository
	Products     *repository.GenericRepository
	Customers    *repository.GenericRepository
	Transactions *repository.GenericRepository
	Employees    *repository.GenericRepository
	Inventory    *repository.GenericRepository
}

// DashboardData dữ liệu tổng quan
type DashboardData struct {
	TotalRevenue     float64            `json:"total_revenue"`
	TodayOrders      int64              `json:"today_orders"`
	TotalProducts    int64              `json:"total_products"`
	TotalCustomers   int64              `json:"total_customers"`
	TotalEmployees   int64              `json:"total_employees"`
	PendingOrders    int64              `json:"pending_orders"`
	LowStockItems    int64              `json:"low_stock_items"`
	MonthlyRevenue   []MonthlyRevenue   `json:"monthly_revenue"`
	RecentOrders     []domain.Order     `json:"recent_orders"`
	OrdersByStatus   map[string]int64   `json:"orders_by_status"`
}

type MonthlyRevenue struct {
	Month   string  `json:"month"`
	Revenue float64 `json:"revenue"`
}

// GetDashboard lấy dữ liệu tổng quan
func (h *DashboardHandler) GetDashboard(c *fiber.Ctx) error {
	ctx := context.Background()
	data := DashboardData{
		OrdersByStatus: make(map[string]int64),
	}

	// Đếm tổng
	data.TotalProducts, _ = h.Products.Count(ctx, nil)
	data.TotalCustomers, _ = h.Customers.Count(ctx, nil)
	data.TotalEmployees, _ = h.Employees.Count(ctx, nil)

	// Đơn hàng hôm nay
	today := time.Now().Truncate(24 * time.Hour)
	data.TodayOrders, _ = h.Orders.Count(ctx, bson.M{
		"created_at": bson.M{"$gte": today},
	})

	// Đơn chờ xử lý
	data.PendingOrders, _ = h.Orders.Count(ctx, bson.M{
		"status": bson.M{"$in": []string{"pending", "confirmed"}},
	})

	// Tổng doanh thu (đơn đã giao)
	pipeline := []bson.M{
		{"$match": bson.M{"status": "delivered", "deleted_at": bson.M{"$exists": false}}},
		{"$group": bson.M{"_id": nil, "total": bson.M{"$sum": "$total_amount"}}},
	}
	var revenueResult []struct {
		Total float64 `bson:"total"`
	}
	h.Orders.Aggregate(ctx, pipeline, &revenueResult)
	if len(revenueResult) > 0 {
		data.TotalRevenue = revenueResult[0].Total
	}

	// Đơn hàng gần nhất (5 đơn)
	pq := &domain.PaginationQuery{Page: 1, Limit: 5, Sort: "created_at", Order: "desc"}
	h.Orders.List(ctx, nil, pq, &data.RecentOrders)
	if data.RecentOrders == nil {
		data.RecentOrders = []domain.Order{}
	}

	// Thống kê theo trạng thái
	statuses := []string{"pending", "confirmed", "processing", "shipped", "delivered", "cancelled"}
	for _, s := range statuses {
		count, _ := h.Orders.Count(ctx, bson.M{"status": s})
		data.OrdersByStatus[s] = count
	}

	// Doanh thu 6 tháng gần nhất
	data.MonthlyRevenue = make([]MonthlyRevenue, 6)
	now := time.Now()
	for i := 5; i >= 0; i-- {
		month := now.AddDate(0, -i, 0)
		startOfMonth := time.Date(month.Year(), month.Month(), 1, 0, 0, 0, 0, time.UTC)
		endOfMonth := startOfMonth.AddDate(0, 1, 0)

		revPipeline := []bson.M{
			{"$match": bson.M{
				"status":     "delivered",
				"deleted_at": bson.M{"$exists": false},
				"created_at": bson.M{"$gte": startOfMonth, "$lt": endOfMonth},
			}},
			{"$group": bson.M{"_id": nil, "total": bson.M{"$sum": "$total_amount"}}},
		}
		var monthRevenue []struct {
			Total float64 `bson:"total"`
		}
		h.Orders.Aggregate(ctx, revPipeline, &monthRevenue)

		rev := 0.0
		if len(monthRevenue) > 0 {
			rev = monthRevenue[0].Total
		}
		data.MonthlyRevenue[5-i] = MonthlyRevenue{
			Month:   startOfMonth.Format("01/2006"),
			Revenue: rev,
		}
	}

	return c.JSON(domain.APIResponse{Success: true, Data: data})
}

// GetReports báo cáo tổng hợp
func (h *DashboardHandler) GetReports(c *fiber.Ctx) error {
	reportType := c.Query("type", "sales")

	ctx := context.Background()
	var result interface{}

	switch reportType {
	case "sales":
		// Báo cáo bán hàng theo ngày
		pipeline := []bson.M{
			{"$match": bson.M{"deleted_at": bson.M{"$exists": false}}},
			{"$group": bson.M{
				"_id":         bson.M{"$dateToString": bson.M{"format": "%Y-%m-%d", "date": "$created_at"}},
				"total":       bson.M{"$sum": "$total_amount"},
				"order_count": bson.M{"$sum": 1},
			}},
			{"$sort": bson.M{"_id": -1}},
			{"$limit": 30},
		}
		var salesReport []bson.M
		h.Orders.Aggregate(ctx, pipeline, &salesReport)
		result = salesReport

	case "inventory":
		// Báo cáo tồn kho
		pq := &domain.PaginationQuery{Page: 1, Limit: 100, Sort: "quantity", Order: "asc"}
		var items []domain.Inventory
		h.Inventory.List(ctx, nil, pq, &items)
		result = items

	case "customers":
		// Top khách hàng
		pq := &domain.PaginationQuery{Page: 1, Limit: 20, Sort: "total_spent", Order: "desc"}
		var customers []domain.Customer
		h.Customers.List(ctx, nil, pq, &customers)
		result = customers

	default:
		result = bson.M{"message": "Loại báo cáo không hợp lệ"}
	}

	return c.JSON(domain.APIResponse{Success: true, Data: result})
}
