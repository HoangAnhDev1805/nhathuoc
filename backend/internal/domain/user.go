package domain

import (
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// User - Tài khoản người dùng hệ thống
type User struct {
	BaseModel    `bson:",inline"`
	Username     string             `bson:"username" json:"username"`
	Email        string             `bson:"email" json:"email"`
	Password     string             `bson:"password" json:"-"`
	FullName     string             `bson:"full_name" json:"full_name"`
	Phone        string             `bson:"phone,omitempty" json:"phone,omitempty"`
	Avatar       string             `bson:"avatar,omitempty" json:"avatar,omitempty"`
	RoleID       primitive.ObjectID `bson:"role_id" json:"role_id"`
	RoleCode     string             `bson:"role_code" json:"role_code"`
	IsActive     bool               `bson:"is_active" json:"is_active"`
	LastLoginAt  *int64             `bson:"last_login_at,omitempty" json:"last_login_at,omitempty"`
	RefreshToken string             `bson:"refresh_token,omitempty" json:"-"`
}

// Role - Vai trò trong hệ thống
type Role struct {
	BaseModel   `bson:",inline"`
	Code        string   `bson:"code" json:"code"`                 // super_admin, admin, accountant, warehouse, sales, marketing, doctor
	Name        string   `bson:"name" json:"name"`                 // Tên hiển thị
	Description string   `bson:"description" json:"description"`
	Permissions []string `bson:"permissions" json:"permissions"`   // Danh sách permission codes
	IsSystem    bool     `bson:"is_system" json:"is_system"`       // Role hệ thống không được xóa
}

// Permission - Quyền chi tiết
type Permission struct {
	BaseModel   `bson:",inline"`
	Code        string `bson:"code" json:"code"`               // VD: users.create, orders.view
	Name        string `bson:"name" json:"name"`
	Module      string `bson:"module" json:"module"`           // VD: users, orders, products
	Action      string `bson:"action" json:"action"`           // VD: create, read, update, delete
	Description string `bson:"description" json:"description"`
}

// LoginRequest - Yêu cầu đăng nhập
type LoginRequest struct {
	Username string `json:"username" validate:"required"`
	Password string `json:"password" validate:"required"`
}

// LoginResponse - Phản hồi đăng nhập
type LoginResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	User         *User  `json:"user"`
}

// TokenClaims - JWT claims
type TokenClaims struct {
	UserID   string `json:"user_id"`
	Username string `json:"username"`
	RoleCode string `json:"role_code"`
	FullName string `json:"full_name"`
}

// Các role code chuẩn trong hệ thống
const (
	RoleSuperAdmin = "super_admin"
	RoleAdmin      = "admin"
	RoleAccountant = "accountant"
	RoleWarehouse  = "warehouse"
	RoleSales      = "sales"
	RoleMarketing  = "marketing"
	RoleDoctor     = "doctor"
)
