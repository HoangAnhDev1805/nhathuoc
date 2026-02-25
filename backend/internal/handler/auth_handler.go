package handler

import (
	"context"
	"time"

	"erp-backend/internal/config"
	"erp-backend/internal/domain"
	"erp-backend/internal/middleware"
	"erp-backend/internal/repository"
	"erp-backend/internal/utils"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// AuthHandler xử lý xác thực
type AuthHandler struct {
	userRepo *repository.UserRepository
	roleRepo *repository.GenericRepository
	cfg      *config.Config
}

func NewAuthHandler(userRepo *repository.UserRepository, roleRepo *repository.GenericRepository, cfg *config.Config) *AuthHandler {
	return &AuthHandler{userRepo: userRepo, roleRepo: roleRepo, cfg: cfg}
}

// Login đăng nhập
func (h *AuthHandler) Login(c *fiber.Ctx) error {
	var req domain.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if req.Username == "" || req.Password == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập tên đăng nhập và mật khẩu"})
	}

	ctx := context.Background()
	user, err := h.userRepo.FindByUsername(ctx, req.Username)
	if err != nil {
		return c.Status(401).JSON(domain.APIResponse{Success: false, Error: "Tài khoản hoặc mật khẩu không đúng"})
	}
	if !user.IsActive {
		return c.Status(401).JSON(domain.APIResponse{Success: false, Error: "Tài khoản đã bị khóa"})
	}
	if !utils.CheckPassword(req.Password, user.Password) {
		return c.Status(401).JSON(domain.APIResponse{Success: false, Error: "Tài khoản hoặc mật khẩu không đúng"})
	}

	// Tạo token
	claims := &domain.TokenClaims{
		UserID:   user.ID.Hex(),
		Username: user.Username,
		RoleCode: user.RoleCode,
		FullName: user.FullName,
	}
	accessToken, refreshToken, err := middleware.GenerateTokens(h.cfg, claims)
	if err != nil {
		return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi tạo token"})
	}

	// Lưu refresh token
	h.userRepo.UpdateRefreshToken(ctx, user.ID, refreshToken)

	return c.JSON(domain.APIResponse{
		Success: true,
		Data: domain.LoginResponse{
			AccessToken:  accessToken,
			RefreshToken: refreshToken,
			User:         user,
		},
	})
}

// Register đăng ký tài khoản khách hàng
func (h *AuthHandler) Register(c *fiber.Ctx) error {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
		FullName string `json:"full_name"`
		Email    string `json:"email"`
		Phone    string `json:"phone"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if req.Username == "" || req.Password == "" || req.FullName == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu"})
	}
	if len(req.Username) < 3 {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Tên đăng nhập phải có ít nhất 3 ký tự"})
	}
	if len(req.Password) < 6 {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Mật khẩu phải có ít nhất 6 ký tự"})
	}

	ctx := context.Background()

	// Kiểm tra username đã tồn tại
	existing, _ := h.userRepo.FindByUsername(ctx, req.Username)
	if existing != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Tên đăng nhập đã được sử dụng"})
	}

	// Lấy role "customer" hoặc tạo mới
	var customerRole domain.Role
	err := h.roleRepo.FindOne(ctx, bson.M{"code": "customer"}, &customerRole)
	if err != nil {
		customerRole = domain.Role{
			Code: "customer", Name: "Khách hàng", Description: "Tài khoản khách hàng",
			Permissions: []string{"orders.own", "profile.own"},
		}
		customerRole.CreatedAt = time.Now()
		customerRole.UpdatedAt = time.Now()
		id, _ := h.roleRepo.Create(ctx, customerRole)
		customerRole.ID = id
	}

	hash, _ := utils.HashPassword(req.Password)
	user := &domain.User{
		Username: req.Username,
		Email:    req.Email,
		Password: hash,
		FullName: req.FullName,
		Phone:    req.Phone,
		RoleID:   customerRole.ID,
		RoleCode: "customer",
		IsActive: true,
	}
	h.userRepo.Create(ctx, user)

	// Auto login
	claims := &domain.TokenClaims{
		UserID:   user.ID.Hex(),
		Username: user.Username,
		RoleCode: user.RoleCode,
		FullName: user.FullName,
	}
	accessToken, refreshToken, _ := middleware.GenerateTokens(h.cfg, claims)
	h.userRepo.UpdateRefreshToken(ctx, user.ID, refreshToken)

	return c.Status(201).JSON(domain.APIResponse{
		Success: true,
		Message: "Đăng ký thành công",
		Data: domain.LoginResponse{
			AccessToken:  accessToken,
			RefreshToken: refreshToken,
			User:         user,
		},
	})
}

// Me lấy thông tin user hiện tại
func (h *AuthHandler) Me(c *fiber.Ctx) error {
	userID, _ := c.Locals("user_id").(string)
	objID, err := primitive.ObjectIDFromHex(userID)
	if err != nil {
		return c.Status(401).JSON(domain.APIResponse{Success: false, Error: "Token không hợp lệ"})
	}

	user, err := h.userRepo.FindByID(context.Background(), objID)
	if err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy tài khoản"})
	}

	return c.JSON(domain.APIResponse{Success: true, Data: user})
}

// ChangePassword đổi mật khẩu
func (h *AuthHandler) ChangePassword(c *fiber.Ctx) error {
	userID, _ := c.Locals("user_id").(string)
	objID, _ := primitive.ObjectIDFromHex(userID)

	var req struct {
		OldPassword string `json:"old_password"`
		NewPassword string `json:"new_password"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	if req.OldPassword == "" || req.NewPassword == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Vui lòng nhập đầy đủ mật khẩu cũ và mới"})
	}
	if len(req.NewPassword) < 6 {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Mật khẩu mới phải có ít nhất 6 ký tự"})
	}

	ctx := context.Background()
	user, err := h.userRepo.FindByID(ctx, objID)
	if err != nil {
		return c.Status(404).JSON(domain.APIResponse{Success: false, Error: "Không tìm thấy tài khoản"})
	}
	if !utils.CheckPassword(req.OldPassword, user.Password) {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Mật khẩu cũ không đúng"})
	}

	hash, _ := utils.HashPassword(req.NewPassword)
	h.userRepo.Update(ctx, objID, bson.M{"password": hash})

	return c.JSON(domain.APIResponse{Success: true, Message: "Đổi mật khẩu thành công"})
}

// RefreshToken cấp lại access token từ refresh token
func (h *AuthHandler) RefreshToken(c *fiber.Ctx) error {
	var req struct {
		RefreshToken string `json:"refresh_token"`
	}
	if err := c.BodyParser(&req); err != nil || req.RefreshToken == "" {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Refresh token không hợp lệ"})
	}

	// Parse refresh token - verify riêng bằng refresh secret
	// Đây là placeholder - implement JWT parse với refresh secret
	return c.Status(501).JSON(domain.APIResponse{Success: false, Error: "Chức năng đang phát triển"})
}

// SeedDefaultData tạo dữ liệu mặc định (roles + super admin)
func (h *AuthHandler) SeedDefaultData() {
	ctx := context.Background()

	// Tạo roles mặc định
	defaultRoles := []domain.Role{
		{Code: domain.RoleSuperAdmin, Name: "Super Admin", Description: "Quản trị viên cao nhất, có toàn quyền", IsSystem: true,
			Permissions: []string{"*"}},
		{Code: domain.RoleAdmin, Name: "Quản trị viên", Description: "Quản trị hệ thống", IsSystem: true,
			Permissions: []string{"users.*", "products.*", "orders.*", "customers.*", "inventory.*", "reports.*", "settings.*"}},
		{Code: domain.RoleAccountant, Name: "Kế toán", Description: "Quản lý tài chính, hóa đơn", IsSystem: true,
			Permissions: []string{"transactions.*", "invoices.*", "reports.finance", "orders.read"}},
		{Code: domain.RoleWarehouse, Name: "Quản lý kho", Description: "Quản lý kho hàng, nhập xuất", IsSystem: true,
			Permissions: []string{"products.read", "inventory.*", "reports.inventory"}},
		{Code: domain.RoleSales, Name: "Nhân viên bán hàng", Description: "Tạo đơn hàng, quản lý khách", IsSystem: true,
			Permissions: []string{"orders.*", "customers.*", "products.read", "vouchers.read"}},
		{Code: domain.RoleMarketing, Name: "Marketing", Description: "Quản lý chiến dịch, voucher", IsSystem: true,
			Permissions: []string{"campaigns.*", "vouchers.*", "customers.read", "reports.marketing"}},
		{Code: domain.RoleDoctor, Name: "Bác sĩ / Y tế", Description: "Quản lý hồ sơ y tế, khám bệnh", IsSystem: true,
			Permissions: []string{"medical.*", "customers.read", "products.read"}},
	}

	var superAdminRoleID primitive.ObjectID
	for _, role := range defaultRoles {
		var existing domain.Role
		err := h.roleRepo.FindOne(ctx, bson.M{"code": role.Code}, &existing)
		if err != nil {
			role.CreatedAt = time.Now()
			role.UpdatedAt = time.Now()
			id, _ := h.roleRepo.Create(ctx, role)
			if role.Code == domain.RoleSuperAdmin {
				superAdminRoleID = id
			}
		} else if role.Code == domain.RoleSuperAdmin {
			superAdminRoleID = existing.ID
		}
	}

	// Tạo super admin mặc định
	_, err := h.userRepo.FindByUsername(ctx, "admin")
	if err != nil {
		hash, _ := utils.HashPassword("Admin@2026")
		admin := &domain.User{
			Username: "admin",
			Email:    "admin@hoanganh.best",
			Password: hash,
			FullName: "Super Admin",
			Phone:    "0900000000",
			RoleID:   superAdminRoleID,
			RoleCode: domain.RoleSuperAdmin,
			IsActive: true,
		}
		h.userRepo.Create(ctx, admin)
		println("✅ Đã tạo tài khoản Super Admin: admin / Admin@2026")
	}
}
