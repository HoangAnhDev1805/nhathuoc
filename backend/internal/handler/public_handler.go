package handler

import (
	"context"
	"time"

	"erp-backend/internal/domain"
	"erp-backend/internal/repository"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// PublicHandler xử lý các API công khai (không cần đăng nhập)
type PublicHandler struct {
	Products   *repository.GenericRepository
	Categories *repository.GenericRepository
	Campaigns  *repository.GenericRepository
	Articles   *repository.GenericRepository
	Settings   *repository.GenericRepository
	Reports    *repository.GenericRepository
	Vouchers   *repository.GenericRepository
	Orders     *repository.GenericRepository
	Reviews    *repository.GenericRepository
	Comments   *repository.GenericRepository
}

// ListPublicProducts trả về sản phẩm cho trang chủ
func (h *PublicHandler) ListPublicProducts(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()
	if pq.Limit > 50 {
		pq.Limit = 12
	}

	filter := bson.M{"is_active": true}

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
	if c.Query("featured") == "true" {
		filter["attributes.featured"] = "true"
	}

	var products []domain.Product
	total, err := h.Products.List(context.Background(), filter, pq, &products)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy sản phẩm"})
	}
	if products == nil {
		products = []domain.Product{}
	}

	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: products, Total: total, Page: pq.Page, Limit: pq.Limit,
		TotalPages: (total + int64(pq.Limit) - 1) / int64(pq.Limit),
	}})
}

// ListPublicCategories trả về danh mục cho trang chủ
func (h *PublicHandler) ListPublicCategories(c *fiber.Ctx) error {
	filter := bson.M{"is_active": true}
	pq := &domain.PaginationQuery{Page: 1, Limit: 50, Sort: "sort_order", Order: "asc"}

	var categories []domain.Category
	_, err := h.Categories.List(context.Background(), filter, pq, &categories)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy danh mục"})
	}
	if categories == nil {
		categories = []domain.Category{}
	}

	return c.JSON(domain.APIResponse{Success: true, Data: categories})
}

// ListPublicArticles trả về bài viết đã xuất bản
func (h *PublicHandler) ListPublicArticles(c *fiber.Ctx) error {
	pq := new(domain.PaginationQuery)
	c.QueryParser(pq)
	pq.DefaultPagination()
	if pq.Limit > 50 {
		pq.Limit = 12
	}

	filter := bson.M{"is_published": true}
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

// GetPublicArticle trả về chi tiết bài viết
func (h *PublicHandler) GetPublicArticle(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}
	var article domain.Article
	if err := h.Articles.FindByID(context.Background(), id, &article); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy bài viết"})
	}
	if !article.IsPublished {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Bài viết không khả dụng"})
	}
	// Tăng lượt xem
	h.Articles.Update(context.Background(), id, bson.M{"view_count": article.ViewCount + 1})
	article.ViewCount++
	return c.JSON(domain.APIResponse{Success: true, Data: article})
}

// GetPublicSettings trả về settings cho frontend
func (h *PublicHandler) GetPublicSettings(c *fiber.Ctx) error {
	var allSettings []domain.SiteSettings
	pq := &domain.PaginationQuery{Page: 1, Limit: 1, Sort: "updated_at", Order: "desc"}
	_, err := h.Settings.List(context.Background(), bson.M{}, pq, &allSettings)
	if err != nil || len(allSettings) == 0 {
		return c.JSON(domain.APIResponse{Success: true, Data: domain.SiteSettings{
			SiteName:     "Nhà Thuốc Hoàng Anh",
			ContactPhone: "1900 1234",
		}})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: allSettings[0]})
}

// SubmitReport nhận báo cáo lỗi từ khách hàng
func (h *PublicHandler) SubmitReport(c *fiber.Ctx) error {
	var body struct {
		Name    string `json:"name"`
		Email   string `json:"email"`
		Phone   string `json:"phone"`
		Subject string `json:"subject"`
		Content string `json:"content"`
		Type    string `json:"type"` // bug, feedback, complaint
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if body.Subject == "" || body.Content == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập tiêu đề và nội dung"})
	}
	if body.Type == "" {
		body.Type = "feedback"
	}

	doc := bson.M{
		"name": body.Name, "email": body.Email, "phone": body.Phone,
		"subject": body.Subject, "content": body.Content, "type": body.Type,
		"status": "new", "created_at": primitive.NewDateTimeFromTime(c.Context().Time()),
	}
	h.Reports.Create(context.Background(), doc)
	return c.JSON(domain.APIResponse{Success: true, Message: "Gửi báo cáo thành công"})
}

// GetPublicProduct trả về chi tiết sản phẩm
func (h *PublicHandler) GetPublicProduct(c *fiber.Ctx) error {
	id, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}

	var product domain.Product
	if err := h.Products.FindByID(context.Background(), id, &product); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy sản phẩm"})
	}
	if !product.IsActive {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Sản phẩm không khả dụng"})
	}

	return c.JSON(domain.APIResponse{Success: true, Data: product})
}

// CheckVoucher kiểm tra mã giảm giá
func (h *PublicHandler) CheckVoucher(c *fiber.Ctx) error {
	code := c.Query("code")
	if code == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập mã giảm giá"})
	}

	var voucher domain.Voucher
	err := h.Vouchers.FindOne(context.Background(), bson.M{"code": code, "is_active": true}, &voucher)
	if err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Mã giảm giá không tồn tại hoặc đã hết hạn"})
	}

	now := c.Context().Time()
	if !voucher.StartDate.IsZero() && now.Before(voucher.StartDate) {
		return c.JSON(domain.APIResponse{Success: false, Error: "Mã chưa đến thời gian sử dụng"})
	}
	if !voucher.EndDate.IsZero() && now.After(voucher.EndDate) {
		return c.JSON(domain.APIResponse{Success: false, Error: "Mã đã hết hạn"})
	}
	if voucher.UsageLimit > 0 && voucher.UsedCount >= voucher.UsageLimit {
		return c.JSON(domain.APIResponse{Success: false, Error: "Mã đã hết lượt sử dụng"})
	}

	return c.JSON(domain.APIResponse{Success: true, Data: map[string]interface{}{
		"code": voucher.Code, "type": voucher.Type, "value": voucher.Value,
		"max_discount": voucher.MaxDiscount, "min_order_amount": voucher.MinOrderAmount,
	}})
}

// CreatePublicOrder tạo đơn hàng từ trang chủ (không cần đăng nhập)
func (h *PublicHandler) CreatePublicOrder(c *fiber.Ctx) error {
	var body struct {
		Items []struct {
			ProductID string  `json:"product_id"`
			Name      string  `json:"name"`
			Unit      string  `json:"unit"`
			Price     float64 `json:"price"`
			Quantity  int     `json:"quantity"`
		} `json:"items"`
		CustomerName    string  `json:"customer_name"`
		CustomerPhone   string  `json:"customer_phone"`
		ShippingAddress string  `json:"shipping_address"`
		Note            string  `json:"note"`
		VoucherCode     string  `json:"voucher_code"`
		Discount        float64 `json:"discount"`
		ShippingFee     float64 `json:"shipping_fee"`
		Total           float64 `json:"total"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if body.CustomerName == "" || body.CustomerPhone == "" || body.ShippingAddress == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập đầy đủ thông tin giao hàng"})
	}
	if len(body.Items) == 0 {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Giỏ hàng trống"})
	}

	// Build order items
	var orderItems []domain.OrderItem
	var subTotal float64
	for _, it := range body.Items {
		pid, _ := primitive.ObjectIDFromHex(it.ProductID)
		total := it.Price * float64(it.Quantity)
		orderItems = append(orderItems, domain.OrderItem{
			ProductID: pid, ProductName: it.Name, Unit: it.Unit,
			Quantity: it.Quantity, UnitPrice: it.Price, Total: total,
		})
		subTotal += total
	}

	now := c.Context().Time()
	order := domain.Order{
		BaseModel:      domain.BaseModel{ID: primitive.NewObjectID(), CreatedAt: now, UpdatedAt: now},
		OrderNumber:    "WEB-" + primitive.NewObjectID().Hex()[18:],
		Type:           "b2c",
		Source:         "website",
		CustomerName:   body.CustomerName,
		CustomerPhone:  body.CustomerPhone,
		Items:          orderItems,
		SubTotal:       subTotal,
		DiscountAmount: body.Discount,
		TotalAmount:    body.Total,
		VoucherCode:    body.VoucherCode,
		PaymentMethod:  "cod",
		PaymentStatus:  "pending",
		Status:         "pending",
		ShippingAddr:   &domain.Address{FullName: body.CustomerName, Phone: body.CustomerPhone, Address: body.ShippingAddress},
		Note:           body.Note,
		CreatedBy:      "website",
	}

	id, err := h.Orders.Create(context.Background(), order)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Không thể tạo đơn hàng"})
	}

	return c.JSON(domain.APIResponse{Success: true, Message: "Đặt hàng thành công", Data: map[string]string{"id": id.Hex()}})
}

// ==================== REVIEWS ====================

// ListReviews lấy danh sách đánh giá của sản phẩm
func (h *PublicHandler) ListReviews(c *fiber.Ctx) error {
	pid, err := primitive.ObjectIDFromHex(c.Params("product_id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID sản phẩm không hợp lệ"})
	}
	pq := &domain.PaginationQuery{Page: 1, Limit: 50, Sort: "created_at", Order: "desc"}
	var reviews []domain.Review
	total, err := h.Reviews.List(context.Background(), bson.M{"product_id": pid}, pq, &reviews)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy đánh giá"})
	}
	if reviews == nil {
		reviews = []domain.Review{}
	}
	// Tính trung bình rating
	var sumRating int
	for _, r := range reviews {
		sumRating += r.Rating
	}
	avgRating := 0.0
	if len(reviews) > 0 {
		avgRating = float64(sumRating) / float64(len(reviews))
	}
	return c.JSON(domain.APIResponse{Success: true, Data: map[string]interface{}{
		"reviews": reviews, "total": total, "avg_rating": avgRating,
	}})
}

// CreateReview tạo đánh giá mới
func (h *PublicHandler) CreateReview(c *fiber.Ctx) error {
	pid, err := primitive.ObjectIDFromHex(c.Params("product_id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID sản phẩm không hợp lệ"})
	}
	var body struct {
		AuthorName string `json:"author_name"`
		AuthorID   string `json:"author_id"`
		Rating     int    `json:"rating"`
		Text       string `json:"text"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if body.AuthorName == "" || body.Rating < 1 || body.Rating > 5 || body.Text == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập đầy đủ tên, đánh giá (1-5) và nội dung"})
	}
	review := domain.Review{
		ID:         primitive.NewObjectID(),
		ProductID:  pid,
		AuthorName: body.AuthorName,
		AuthorID:   body.AuthorID,
		Rating:     body.Rating,
		Text:       body.Text,
		Helpful:    0,
		CreatedAt:  time.Now(),
	}
	if _, err := h.Reviews.Create(context.Background(), review); err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Không thể tạo đánh giá"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: review})
}

// LikeReview tăng helpful count
func (h *PublicHandler) LikeReview(c *fiber.Ctx) error {
	rid, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}
	var review domain.Review
	if err := h.Reviews.FindByID(context.Background(), rid, &review); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy đánh giá"})
	}
	h.Reviews.Update(context.Background(), rid, bson.M{"helpful": review.Helpful + 1})
	return c.JSON(domain.APIResponse{Success: true, Data: map[string]int{"helpful": review.Helpful + 1}})
}

// ==================== COMMENTS ====================

// ListComments lấy danh sách bình luận (cha + con) của sản phẩm
func (h *PublicHandler) ListComments(c *fiber.Ctx) error {
	pid, err := primitive.ObjectIDFromHex(c.Params("product_id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID sản phẩm không hợp lệ"})
	}
	pq := &domain.PaginationQuery{Page: 1, Limit: 100, Sort: "created_at", Order: "desc"}
	var allComments []domain.Comment
	_, err = h.Comments.List(context.Background(), bson.M{"product_id": pid}, pq, &allComments)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy bình luận"})
	}
	if allComments == nil {
		allComments = []domain.Comment{}
	}
	// Build tree: cha -> con
	parentMap := map[primitive.ObjectID]*domain.Comment{}
	var roots []domain.Comment
	for i := range allComments {
		allComments[i].Replies = []domain.Comment{}
		if allComments[i].ParentID == nil {
			roots = append(roots, allComments[i])
			parentMap[allComments[i].ID] = &roots[len(roots)-1]
		}
	}
	for _, cm := range allComments {
		if cm.ParentID != nil {
			if parent, ok := parentMap[*cm.ParentID]; ok {
				parent.Replies = append(parent.Replies, cm)
			}
		}
	}
	if roots == nil {
		roots = []domain.Comment{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: roots})
}

// CreateComment tạo bình luận mới (hoặc reply)
func (h *PublicHandler) CreateComment(c *fiber.Ctx) error {
	pid, err := primitive.ObjectIDFromHex(c.Params("product_id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID sản phẩm không hợp lệ"})
	}
	var body struct {
		AuthorName string `json:"author_name"`
		AuthorID   string `json:"author_id"`
		Text       string `json:"text"`
		ParentID   string `json:"parent_id"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if body.AuthorName == "" || body.Text == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập tên và nội dung"})
	}
	comment := domain.Comment{
		ID:         primitive.NewObjectID(),
		ProductID:  pid,
		AuthorName: body.AuthorName,
		AuthorID:   body.AuthorID,
		Text:       body.Text,
		Likes:      0,
		CreatedAt:  time.Now(),
	}
	if body.ParentID != "" {
		parentOID, err := primitive.ObjectIDFromHex(body.ParentID)
		if err == nil {
			comment.ParentID = &parentOID
		}
	}
	if _, err := h.Comments.Create(context.Background(), comment); err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Không thể tạo bình luận"})
	}
	return c.JSON(domain.APIResponse{Success: true, Data: comment})
}

// LikeComment tăng like count cho bình luận
func (h *PublicHandler) LikeComment(c *fiber.Ctx) error {
	cid, err := primitive.ObjectIDFromHex(c.Params("id"))
	if err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "ID không hợp lệ"})
	}
	var comment domain.Comment
	if err := h.Comments.FindByID(context.Background(), cid, &comment); err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy bình luận"})
	}
	h.Comments.Update(context.Background(), cid, bson.M{"likes": comment.Likes + 1})
	return c.JSON(domain.APIResponse{Success: true, Data: map[string]int{"likes": comment.Likes + 1}})
}

// GetCustomerOrders lấy đơn hàng của khách theo phone
func (h *PublicHandler) GetCustomerOrders(c *fiber.Ctx) error {
	phone := c.Query("phone")
	if phone == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng cung cấp số điện thoại"})
	}
	pq := &domain.PaginationQuery{Page: 1, Limit: 20, Sort: "created_at", Order: "desc"}
	var orders []domain.Order
	total, err := h.Orders.List(context.Background(), bson.M{"customer_phone": phone}, pq, &orders)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lấy đơn hàng"})
	}
	if orders == nil {
		orders = []domain.Order{}
	}
	return c.JSON(domain.APIResponse{Success: true, Data: domain.PaginatedResult{
		Data: orders, Total: total, Page: pq.Page, Limit: pq.Limit,
	}})
}
