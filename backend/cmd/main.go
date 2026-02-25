package main

import (
	"fmt"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"erp-backend/internal/config"
	"erp-backend/internal/database"
	"erp-backend/internal/domain"
	"erp-backend/internal/handler"
	"erp-backend/internal/middleware"
	"erp-backend/internal/repository"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/recover"
)

func main() {
	// Load cấu hình
	cfg := config.Load()
	log.Printf("🚀 Khởi động ERP Backend [%s] port %s", cfg.AppEnv, cfg.Port)

	// Kết nối MongoDB
	db := database.Connect(cfg.MongoURI, cfg.MongoDB)
	defer db.Disconnect()

	// Tạo indexes
	db.EnsureIndexes()

	// Khởi tạo repositories
	userRepo := repository.NewUserRepository(db)
	roleRepo := repository.NewGenericRepository(db, "roles")
	productRepo := repository.NewGenericRepository(db, "products")
	categoryRepo := repository.NewGenericRepository(db, "categories")
	orderRepo := repository.NewGenericRepository(db, "orders")
	customerRepo := repository.NewGenericRepository(db, "customers")
	inventoryRepo := repository.NewGenericRepository(db, "inventory")
	movementRepo := repository.NewGenericRepository(db, "inventory_movements")
	transactionRepo := repository.NewGenericRepository(db, "transactions")
	invoiceRepo := repository.NewGenericRepository(db, "invoices")
	employeeRepo := repository.NewGenericRepository(db, "employees")
	payrollRepo := repository.NewGenericRepository(db, "payroll")
	campaignRepo := repository.NewGenericRepository(db, "campaigns")
	voucherRepo := repository.NewGenericRepository(db, "vouchers")
	medicalRepo := repository.NewGenericRepository(db, "medical_records")
	articleRepo := repository.NewGenericRepository(db, "articles")
	logRepo := repository.NewGenericRepository(db, "logs")
	settingsRepo := repository.NewGenericRepository(db, "settings")

	// Khởi tạo handlers
	authHandler := handler.NewAuthHandler(userRepo, roleRepo, cfg)
	crudHandler := &handler.CRUDHandler{
		Products:     productRepo,
		Categories:   categoryRepo,
		Orders:       orderRepo,
		Customers:    customerRepo,
		Inventory:    inventoryRepo,
		Movements:    movementRepo,
		Transactions: transactionRepo,
		Invoices:     invoiceRepo,
		Employees:    employeeRepo,
		Payroll:      payrollRepo,
		Campaigns:    campaignRepo,
		Vouchers:     voucherRepo,
		Medical:      medicalRepo,
		Articles:     articleRepo,
		Logs:         logRepo,
		UserRepo:     userRepo,
	}
	dashHandler := &handler.DashboardHandler{
		Orders:       orderRepo,
		Products:     productRepo,
		Customers:    customerRepo,
		Transactions: transactionRepo,
		Employees:    employeeRepo,
		Inventory:    inventoryRepo,
	}

	reportRepo := repository.NewGenericRepository(db, "reports")
	reviewRepo := repository.NewGenericRepository(db, "reviews")
	commentRepo := repository.NewGenericRepository(db, "comments")
	publicHandler := &handler.PublicHandler{
		Products:   productRepo,
		Categories: categoryRepo,
		Campaigns:  campaignRepo,
		Articles:   articleRepo,
		Settings:   settingsRepo,
		Reports:    reportRepo,
		Vouchers:   voucherRepo,
		Orders:     orderRepo,
		Reviews:    reviewRepo,
		Comments:   commentRepo,
	}

	settingsHandler := &handler.SettingsHandler{
		Settings: settingsRepo,
	}

	// Seed dữ liệu mặc định
	authHandler.SeedDefaultData()

	// Khởi tạo Fiber app
	app := fiber.New(fiber.Config{
		AppName:      "ERP HoangAnh v1.0",
		BodyLimit:    10 * 1024 * 1024, // 10MB
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
		ErrorHandler: func(c *fiber.Ctx, err error) error {
			code := fiber.StatusInternalServerError
			if e, ok := err.(*fiber.Error); ok {
				code = e.Code
			}
			return c.Status(code).JSON(domain.APIResponse{
				Success: false, Error: err.Error(),
			})
		},
	})

	// Middleware toàn cục
	app.Use(recover.New())
	app.Use(middleware.RequestLogger())
	app.Use(middleware.SecurityHeaders())
	app.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.CORSOrigins,
		AllowMethods:     "GET,POST,PUT,DELETE,PATCH,OPTIONS",
		AllowHeaders:     "Origin,Content-Type,Accept,Authorization",
		AllowCredentials: true,
	}))
	app.Use(limiter.New(limiter.Config{
		Max:               cfg.RateLimitMax,
		Expiration:        time.Duration(cfg.RateLimitWindow) * time.Second,
		LimiterMiddleware: limiter.SlidingWindow{},
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(429).JSON(domain.APIResponse{
				Success: false, Error: "Quá nhiều yêu cầu, vui lòng thử lại sau",
			})
		},
	}))

	// ==================== ROUTES ====================

	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(domain.APIResponse{Success: true, Data: map[string]string{
			"status": "ok", "version": "1.0.0", "time": time.Now().Format(time.RFC3339),
		}})
	})

	// Auth routes (public)
	auth := app.Group("/api/auth")
	auth.Post("/login", authHandler.Login)
	auth.Post("/register", authHandler.Register)
	auth.Post("/refresh", authHandler.RefreshToken)

	// Public API (không cần đăng nhập) - cho trang chủ
	pub := app.Group("/api/public")
	pub.Get("/products", publicHandler.ListPublicProducts)
	pub.Get("/products/:id", publicHandler.GetPublicProduct)
	pub.Get("/categories", publicHandler.ListPublicCategories)
	pub.Get("/articles", publicHandler.ListPublicArticles)
	pub.Get("/articles/:id", publicHandler.GetPublicArticle)
	pub.Get("/settings", publicHandler.GetPublicSettings)
	pub.Post("/reports", publicHandler.SubmitReport)
	pub.Get("/voucher/check", publicHandler.CheckVoucher)
	pub.Post("/orders", publicHandler.CreatePublicOrder)
	pub.Get("/orders", publicHandler.GetCustomerOrders)
	// Reviews
	pub.Get("/products/:product_id/reviews", publicHandler.ListReviews)
	pub.Post("/products/:product_id/reviews", publicHandler.CreateReview)
	pub.Post("/reviews/:id/like", publicHandler.LikeReview)
	// Comments
	pub.Get("/products/:product_id/comments", publicHandler.ListComments)
	pub.Post("/products/:product_id/comments", publicHandler.CreateComment)
	pub.Post("/comments/:id/like", publicHandler.LikeComment)

	// Protected routes - cần đăng nhập
	api := app.Group("/api", middleware.AuthRequired(cfg))
	api.Get("/auth/me", authHandler.Me)
	api.Post("/auth/change-password", authHandler.ChangePassword)

	// Dashboard
	api.Get("/dashboard", dashHandler.GetDashboard)
	api.Get("/reports", dashHandler.GetReports)

	// Sản phẩm
	products := api.Group("/products")
	products.Get("/", crudHandler.ListProducts)
	products.Get("/:id", crudHandler.GetProduct)
	products.Post("/", middleware.RoleRequired(domain.RoleAdmin, domain.RoleWarehouse), crudHandler.CreateProduct)
	products.Put("/:id", middleware.RoleRequired(domain.RoleAdmin, domain.RoleWarehouse), crudHandler.UpdateProduct)
	products.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteProduct)

	// Danh mục
	categories := api.Group("/categories")
	categories.Get("/", crudHandler.ListCategories)
	categories.Post("/", middleware.RoleRequired(domain.RoleAdmin, domain.RoleWarehouse), crudHandler.CreateCategory)
	categories.Put("/:id", middleware.RoleRequired(domain.RoleAdmin, domain.RoleWarehouse), crudHandler.UpdateCategory)
	categories.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteCategory)

	// Đơn hàng
	orders := api.Group("/orders")
	orders.Get("/", crudHandler.ListOrders)
	orders.Get("/:id", crudHandler.GetOrder)
	orders.Post("/", middleware.RoleRequired(domain.RoleAdmin, domain.RoleSales), crudHandler.CreateOrder)
	orders.Put("/:id", middleware.RoleRequired(domain.RoleAdmin, domain.RoleSales), crudHandler.UpdateOrder)
	orders.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteOrder)

	// Khách hàng
	customers := api.Group("/customers")
	customers.Get("/", crudHandler.ListCustomers)
	customers.Get("/:id", crudHandler.GetCustomer)
	customers.Post("/", middleware.RoleRequired(domain.RoleAdmin, domain.RoleSales), crudHandler.CreateCustomer)
	customers.Put("/:id", middleware.RoleRequired(domain.RoleAdmin, domain.RoleSales), crudHandler.UpdateCustomer)
	customers.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteCustomer)

	// Kho hàng
	inventory := api.Group("/inventory")
	inventory.Get("/", crudHandler.ListInventory)
	inventory.Get("/movements", crudHandler.ListMovements)
	inventory.Post("/movements", middleware.RoleRequired(domain.RoleAdmin, domain.RoleWarehouse), crudHandler.CreateMovement)

	// Nhân sự
	employees := api.Group("/employees")
	employees.Get("/", middleware.RoleRequired(domain.RoleAdmin), crudHandler.ListEmployees)
	employees.Get("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.GetEmployee)
	employees.Post("/", middleware.RoleRequired(domain.RoleAdmin), crudHandler.CreateEmployee)
	employees.Put("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.UpdateEmployee)
	employees.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteEmployee)

	// Tài chính
	finance := api.Group("/finance")
	finance.Get("/transactions", middleware.RoleRequired(domain.RoleAdmin, domain.RoleAccountant), crudHandler.ListTransactions)
	finance.Post("/transactions", middleware.RoleRequired(domain.RoleAdmin, domain.RoleAccountant), crudHandler.CreateTransaction)
	finance.Get("/invoices", middleware.RoleRequired(domain.RoleAdmin, domain.RoleAccountant), crudHandler.ListInvoices)
	finance.Post("/invoices", middleware.RoleRequired(domain.RoleAdmin, domain.RoleAccountant), crudHandler.CreateInvoice)

	// Marketing
	marketing := api.Group("/marketing")
	marketing.Get("/campaigns", crudHandler.ListCampaigns)
	marketing.Post("/campaigns", middleware.RoleRequired(domain.RoleAdmin, domain.RoleMarketing), crudHandler.CreateCampaign)
	marketing.Get("/vouchers", crudHandler.ListVouchers)
	marketing.Post("/vouchers", middleware.RoleRequired(domain.RoleAdmin, domain.RoleMarketing), crudHandler.CreateVoucher)

	// Y tế
	medical := api.Group("/medical")
	medical.Get("/records", middleware.RoleRequired(domain.RoleAdmin, domain.RoleDoctor), crudHandler.ListMedicalRecords)
	medical.Post("/records", middleware.RoleRequired(domain.RoleAdmin, domain.RoleDoctor), crudHandler.CreateMedicalRecord)

	// Bài viết
	articles := api.Group("/articles")
	articles.Get("/", crudHandler.ListArticles)
	articles.Get("/:id", crudHandler.GetArticle)
	articles.Post("/", middleware.RoleRequired(domain.RoleAdmin, domain.RoleMarketing), crudHandler.CreateArticle)
	articles.Put("/:id", middleware.RoleRequired(domain.RoleAdmin, domain.RoleMarketing), crudHandler.UpdateArticle)
	articles.Delete("/:id", middleware.RoleRequired(domain.RoleAdmin), crudHandler.DeleteArticle)

	// Settings
	api.Get("/settings", settingsHandler.GetSettings)
	api.Put("/settings", middleware.RoleRequired(domain.RoleAdmin), settingsHandler.UpdateSettings)

	// Quản lý Users (Admin only)
	admin := api.Group("/admin", middleware.RoleRequired(domain.RoleAdmin))
	admin.Get("/users", crudHandler.ListUsers)
	admin.Post("/users", crudHandler.CreateUser)
	admin.Put("/users/:id", crudHandler.UpdateUser)
	admin.Delete("/users/:id", crudHandler.DeleteUser)

	// Graceful shutdown
	go func() {
		sigCh := make(chan os.Signal, 1)
		signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
		<-sigCh
		log.Println("🛑 Đang tắt server...")
		app.Shutdown()
	}()

	// In route table
	routes := app.GetRoutes()
	apiRoutes := 0
	for _, r := range routes {
		if strings.HasPrefix(r.Path, "/api") || r.Path == "/health" {
			apiRoutes++
		}
	}
	log.Printf("📋 Đã đăng ký %d API routes", apiRoutes)

	// Khởi chạy server
	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("✅ ERP Backend sẵn sàng tại http://0.0.0.0%s", addr)
	if err := app.Listen(addr); err != nil {
		log.Fatalf("❌ Lỗi khởi chạy server: %v", err)
	}
}
