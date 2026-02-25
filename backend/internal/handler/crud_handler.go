package handler

import (
	"context"
	"time"

	"erp-backend/internal/domain"
	"erp-backend/internal/repository"
	"erp-backend/internal/utils"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// CRUDHandler xử lý CRUD chung cho các module
type CRUDHandler struct {
	Products     *repository.GenericRepository
	Categories   *repository.GenericRepository
	Orders       *repository.GenericRepository
	Customers    *repository.GenericRepository
	Inventory    *repository.GenericRepository
	Movements    *repository.GenericRepository
	Transactions *repository.GenericRepository
	Invoices     *repository.GenericRepository
	Employees    *repository.GenericRepository
	Payroll      *repository.GenericRepository
	Campaigns    *repository.GenericRepository
	Vouchers     *repository.GenericRepository
	Medical      *repository.GenericRepository
	Articles     *repository.GenericRepository
	Logs         *repository.GenericRepository
	UserRepo     *repository.UserRepository
}

// ==================== SẢN PHẨM ====================

// ListProducts lấy danh sách sản phẩm
func (h *CRUDHandler) ListProducts(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"name": bson.M{"$regex": search, "$options": "i"}},
			{"sku": bson.M{"$regex": search, "$options": "i"}},
		}
	}
	if catID := c.Query("category_id"); catID != "" {
		if oid, err := primitive.ObjectIDFromHex(catID); err == nil {
			filter["category_id"] = oid
		}
	}

	var products []domain.Product
	total, err := h.Products.List(context.Background(), filter, pq, &products)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy danh sách sản phẩm"})
	}
	if products == nil {
		products = []domain.Product{}
	}

	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: products, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

// CreateProduct tạo sản phẩm mới
func (h *CRUDHandler) CreateProduct(c *fiber.Ctx) error {
	var product domain.Product
	if err := c.BodyParser(&product); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if product.Name == "" || product.SKU == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Tên và mã SKU là bắt buộc"})
	}

	product.Slug = utils.Slugify(product.Name)
	product.CreatedAt = time.Now()
	product.UpdatedAt = time.Now()
	if !product.IsActive {
		product.IsActive = true
	}

	id, err := h.Products.Create(context.Background(), product)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo sản phẩm: " + err.Error()})
	}
	product.ID = id

	return c.Status(201).JSON(domain.APIResponse{Success: true, Message: "Tạo sản phẩm thành công", Data: product})
}

// GetProduct lấy chi tiết sản phẩm
func (h *CRUDHandler) GetProduct(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}

	var product domain.Product
	if err := h.Products.FindByID(context.Background(), id, &product); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy sản phẩm"})
	}

	return c.JSON(domain.APIResponse{Success: true, Data: product})
}

// UpdateProduct cập nhật sản phẩm
func (h *CRUDHandler) UpdateProduct(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}

	var update map[string]interface{}
	if err := c.BodyParser(&update); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	delete(update, "_id")
	delete(update, "id")

	if err := h.Products.Update(context.Background(), id, bson.M(update)); err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi cập nhật sản phẩm"})
	}

	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật sản phẩm thành công"})
}

// DeleteProduct xóa sản phẩm (soft delete)
func (h *CRUDHandler) DeleteProduct(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}
	if err := h.Products.SoftDelete(context.Background(), id); err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi xóa sản phẩm"})
	}
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa sản phẩm"})
}

// ==================== DANH MỤC ====================

func (h *CRUDHandler) ListCategories(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()
	pq.Limit = 100 // Lấy hết danh mục

	var categories []domain.Category
	total, err := h.Categories.List(context.Background(), nil, pq, &categories)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy danh mục"})
	}
	if categories == nil {
		categories = []domain.Category{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: categories, Total: total, Page: 1, Limit: 100, TotalPages: 1,
	}})
}

func (h *CRUDHandler) CreateCategory(c *fiber.Ctx) error {
	var cat domain.Category
	if err := c.BodyParser(&cat); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	cat.Slug = utils.Slugify(cat.Name)
	cat.CreatedAt = time.Now()
	cat.UpdatedAt = time.Now()
	cat.IsActive = true

	id, err := h.Categories.Create(context.Background(), cat)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo danh mục"})
	}
	cat.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: cat})
}

func (h *CRUDHandler) UpdateCategory(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	h.Categories.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật danh mục thành công"})
}

func (h *CRUDHandler) DeleteCategory(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.Categories.SoftDelete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa danh mục"})
}

// ==================== ĐƠN HÀNG ====================

func (h *CRUDHandler) ListOrders(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if status := c.Query("status"); status != "" {
		filter["status"] = status
	}
	if orderType := c.Query("type"); orderType != "" {
		filter["type"] = orderType
	}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"order_number": bson.M{"$regex": search, "$options": "i"}},
			{"customer_name": bson.M{"$regex": search, "$options": "i"}},
			{"customer_phone": bson.M{"$regex": search, "$options": "i"}},
		}
	}

	var orders []domain.Order
	total, err := h.Orders.List(context.Background(), filter, pq, &orders)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy đơn hàng"})
	}
	if orders == nil {
		orders = []domain.Order{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: orders, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateOrder(c *fiber.Ctx) error {
	var order domain.Order
	if err := c.BodyParser(&order); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}

	// Tạo mã đơn hàng tự động
	prefix := "DH"
	if order.Type == domain.OrderTypeB2B {
		prefix = "B2B"
	} else if order.Type == domain.OrderTypePOS {
		prefix = "POS"
	}
	order.OrderNumber = utils.GenerateOrderNumber(prefix)
	order.Status = domain.OrderStatusPending
	order.PaymentStatus = "pending"
	order.CreatedBy, _ = c.Locals("username").(string)
	order.CreatedAt = time.Now()
	order.UpdatedAt = time.Now()

	// Tính tổng tiền
	var subTotal float64
	for i, item := range order.Items {
		item.Total = float64(item.Quantity) * item.UnitPrice * (1 - item.Discount/100)
		order.Items[i] = item
		subTotal += item.Total
	}
	order.SubTotal = subTotal
	order.TotalAmount = subTotal - order.DiscountAmount + order.VATAmount

	id, err := h.Orders.Create(context.Background(), order)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo đơn hàng"})
	}
	order.ID = id

	return c.Status(201).JSON(domain.APIResponse{Success: true, Message: "Tạo đơn hàng thành công", Data: order})
}

func (h *CRUDHandler) GetOrder(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var order domain.Order
	if err := h.Orders.FindByID(context.Background(), id, &order); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy đơn hàng"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: order})
}

func (h *CRUDHandler) UpdateOrder(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	delete(update, "order_number")
	h.Orders.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật đơn hàng thành công"})
}

func (h *CRUDHandler) DeleteOrder(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.Orders.SoftDelete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa đơn hàng"})
}

// ==================== KHÁCH HÀNG ====================

func (h *CRUDHandler) ListCustomers(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if customerType := c.Query("type"); customerType != "" {
		filter["type"] = customerType
	}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"full_name": bson.M{"$regex": search, "$options": "i"}},
			{"phone": bson.M{"$regex": search, "$options": "i"}},
			{"email": bson.M{"$regex": search, "$options": "i"}},
			{"company_name": bson.M{"$regex": search, "$options": "i"}},
		}
	}

	var customers []domain.Customer
	total, err := h.Customers.List(context.Background(), filter, pq, &customers)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy khách hàng"})
	}
	if customers == nil {
		customers = []domain.Customer{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: customers, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateCustomer(c *fiber.Ctx) error {
	var customer domain.Customer
	if err := c.BodyParser(&customer); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if customer.FullName == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Tên khách hàng là bắt buộc"})
	}
	if customer.Type == "" {
		customer.Type = domain.CustomerTypeB2C
	}
	customer.CreatedAt = time.Now()
	customer.UpdatedAt = time.Now()

	id, err := h.Customers.Create(context.Background(), customer)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo khách hàng"})
	}
	customer.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: customer})
}

func (h *CRUDHandler) GetCustomer(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var customer domain.Customer
	if err := h.Customers.FindByID(context.Background(), id, &customer); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy khách hàng"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: customer})
}

func (h *CRUDHandler) UpdateCustomer(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	h.Customers.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật khách hàng thành công"})
}

func (h *CRUDHandler) DeleteCustomer(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.Customers.SoftDelete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa khách hàng"})
}

// ==================== KHO HÀNG ====================

func (h *CRUDHandler) ListInventory(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if warehouse := c.Query("warehouse"); warehouse != "" {
		filter["warehouse"] = warehouse
	}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"product_name": bson.M{"$regex": search, "$options": "i"}},
			{"product_sku": bson.M{"$regex": search, "$options": "i"}},
		}
	}

	var items []domain.Inventory
	total, err := h.Inventory.List(context.Background(), filter, pq, &items)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy tồn kho"})
	}
	if items == nil {
		items = []domain.Inventory{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: items, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateMovement(c *fiber.Ctx) error {
	var mv domain.InventoryMovement
	if err := c.BodyParser(&mv); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	mv.MovementNo = utils.GenerateOrderNumber("WH")
	mv.Status = "draft"
	mv.CreatedBy, _ = c.Locals("username").(string)
	mv.CreatedAt = time.Now()
	mv.UpdatedAt = time.Now()

	id, err := h.Movements.Create(context.Background(), mv)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo phiếu kho"})
	}
	mv.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: mv})
}

func (h *CRUDHandler) ListMovements(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if mvType := c.Query("type"); mvType != "" {
		filter["type"] = mvType
	}
	var movements []domain.InventoryMovement
	total, err := h.Movements.List(context.Background(), filter, pq, &movements)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy phiếu kho"})
	}
	if movements == nil {
		movements = []domain.InventoryMovement{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: movements, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

// ==================== NHÂN SỰ ====================

func (h *CRUDHandler) ListEmployees(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"full_name": bson.M{"$regex": search, "$options": "i"}},
			{"employee_code": bson.M{"$regex": search, "$options": "i"}},
		}
	}
	if dept := c.Query("department"); dept != "" {
		filter["department"] = dept
	}

	var employees []domain.Employee
	total, err := h.Employees.List(context.Background(), filter, pq, &employees)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy nhân viên"})
	}
	if employees == nil {
		employees = []domain.Employee{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: employees, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateEmployee(c *fiber.Ctx) error {
	var emp domain.Employee
	if err := c.BodyParser(&emp); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	emp.Status = "active"
	emp.CreatedAt = time.Now()
	emp.UpdatedAt = time.Now()
	id, _ := h.Employees.Create(context.Background(), emp)
	emp.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: emp})
}

func (h *CRUDHandler) GetEmployee(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var emp domain.Employee
	if err := h.Employees.FindByID(context.Background(), id, &emp); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy nhân viên"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: emp})
}

func (h *CRUDHandler) UpdateEmployee(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	h.Employees.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật nhân viên thành công"})
}

func (h *CRUDHandler) DeleteEmployee(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.Employees.SoftDelete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa nhân viên"})
}

// ==================== TÀI CHÍNH ====================

func (h *CRUDHandler) ListTransactions(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if txType := c.Query("type"); txType != "" {
		filter["type"] = txType
	}

	var transactions []domain.Transaction
	total, err := h.Transactions.List(context.Background(), filter, pq, &transactions)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy giao dịch"})
	}
	if transactions == nil {
		transactions = []domain.Transaction{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: transactions, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateTransaction(c *fiber.Ctx) error {
	var tx domain.Transaction
	if err := c.BodyParser(&tx); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	tx.Code = utils.GenerateOrderNumber("TX")
	tx.Status = "pending"
	tx.CreatedBy, _ = c.Locals("username").(string)
	tx.CreatedAt = time.Now()
	tx.UpdatedAt = time.Now()

	id, _ := h.Transactions.Create(context.Background(), tx)
	tx.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: tx})
}

func (h *CRUDHandler) ListInvoices(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	var invoices []domain.Invoice
	total, err := h.Invoices.List(context.Background(), nil, pq, &invoices)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy hóa đơn"})
	}
	if invoices == nil {
		invoices = []domain.Invoice{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: invoices, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateInvoice(c *fiber.Ctx) error {
	var inv domain.Invoice
	if err := c.BodyParser(&inv); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	inv.InvoiceNumber = utils.GenerateOrderNumber("INV")
	inv.Status = "draft"
	inv.CreatedBy, _ = c.Locals("username").(string)
	inv.CreatedAt = time.Now()
	inv.UpdatedAt = time.Now()

	id, _ := h.Invoices.Create(context.Background(), inv)
	inv.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: inv})
}

// ==================== MARKETING ====================

func (h *CRUDHandler) ListCampaigns(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	var campaigns []domain.Campaign
	total, err := h.Campaigns.List(context.Background(), nil, pq, &campaigns)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy chiến dịch"})
	}
	if campaigns == nil {
		campaigns = []domain.Campaign{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: campaigns, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateCampaign(c *fiber.Ctx) error {
	var camp domain.Campaign
	if err := c.BodyParser(&camp); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	camp.Status = "draft"
	camp.CreatedBy, _ = c.Locals("username").(string)
	camp.CreatedAt = time.Now()
	camp.UpdatedAt = time.Now()
	id, _ := h.Campaigns.Create(context.Background(), camp)
	camp.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: camp})
}

func (h *CRUDHandler) ListVouchers(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	var vouchers []domain.Voucher
	total, err := h.Vouchers.List(context.Background(), nil, pq, &vouchers)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy voucher"})
	}
	if vouchers == nil {
		vouchers = []domain.Voucher{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: vouchers, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateVoucher(c *fiber.Ctx) error {
	var v domain.Voucher
	if err := c.BodyParser(&v); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	v.IsActive = true
	v.CreatedAt = time.Now()
	v.UpdatedAt = time.Now()
	id, _ := h.Vouchers.Create(context.Background(), v)
	v.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: v})
}

// ==================== Y TẾ ====================

func (h *CRUDHandler) ListMedicalRecords(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"patient_name": bson.M{"$regex": search, "$options": "i"}},
			{"record_no": bson.M{"$regex": search, "$options": "i"}},
		}
	}

	var records []domain.MedicalRecord
	total, err := h.Medical.List(context.Background(), filter, pq, &records)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy hồ sơ y tế"})
	}
	if records == nil {
		records = []domain.MedicalRecord{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: records, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateMedicalRecord(c *fiber.Ctx) error {
	var rec domain.MedicalRecord
	if err := c.BodyParser(&rec); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	rec.RecordNo = utils.GenerateOrderNumber("MR")
	rec.Status = "waiting"
	rec.CreatedBy, _ = c.Locals("username").(string)
	rec.CreatedAt = time.Now()
	rec.UpdatedAt = time.Now()
	id, _ := h.Medical.Create(context.Background(), rec)
	rec.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: rec})
}

// ==================== BÀI VIẾT ====================

func (h *CRUDHandler) ListArticles(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	filter := bson.M{}
	if search := c.Query("search"); search != "" {
		filter["$or"] = []bson.M{
			{"title": bson.M{"$regex": search, "$options": "i"}},
		}
	}
	if cat := c.Query("category"); cat != "" {
		filter["category"] = cat
	}

	var articles []domain.Article
	total, err := h.Articles.List(context.Background(), filter, pq, &articles)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy bài viết"})
	}
	if articles == nil {
		articles = []domain.Article{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: articles, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) GetArticle(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var article domain.Article
	if err := h.Articles.FindByID(context.Background(), id, &article); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy bài viết"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: article})
}

func (h *CRUDHandler) CreateArticle(c *fiber.Ctx) error {
	var article domain.Article
	if err := c.BodyParser(&article); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if article.Title == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Tiêu đề bài viết là bắt buộc"})
	}
	article.Slug = utils.Slugify(article.Title)
	article.IsPublished = true
	article.CreatedAt = time.Now()
	article.UpdatedAt = time.Now()
	if article.Author == "" {
		article.Author, _ = c.Locals("username").(string)
	}

	id, err := h.Articles.Create(context.Background(), article)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo bài viết"})
	}
	article.ID = id
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: article})
}

func (h *CRUDHandler) UpdateArticle(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	delete(update, "id")
	h.Articles.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật bài viết thành công"})
}

func (h *CRUDHandler) DeleteArticle(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.Articles.SoftDelete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa bài viết"})
}

// ==================== QUẢN LÝ USER (ADMIN) ====================

func (h *CRUDHandler) ListUsers(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()

	users, total, err := h.UserRepo.List(context.Background(), pq)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy danh sách tài khoản"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: users, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

func (h *CRUDHandler) CreateUser(c *fiber.Ctx) error {
	var user domain.User
	if err := c.BodyParser(&user); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}

	var password string
	// Parse password riêng
	var body struct {
		Password string `json:"password"`
	}
	c.BodyParser(&body)
	password = body.Password
	if password == "" {
		password = "123456"
	}

	hash, _ := utils.HashPassword(password)
	user.Password = hash
	user.IsActive = true
	if err := h.UserRepo.Create(context.Background(), &user); err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo tài khoản: " + err.Error()})
	}
	return c.Status(201).JSON(domain.APIResponse{Success: true, Data: user})
}

func (h *CRUDHandler) UpdateUser(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	var update map[string]interface{}
	c.BodyParser(&update)
	delete(update, "_id")
	delete(update, "password")
	h.UserRepo.Update(context.Background(), id, bson.M(update))
	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật tài khoản thành công"})
}

func (h *CRUDHandler) DeleteUser(c *fiber.Ctx) error {
	id, _ := primitive.ObjectIDFromHex(c.Params("id"))
	h.UserRepo.Delete(context.Background(), id)
	return c.JSON(domain.APIResponse{Success: true, Message: "Đã xóa tài khoản"})
}
