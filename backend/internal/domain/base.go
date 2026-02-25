package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// BaseModel chứa các trường chung cho tất cả model
type BaseModel struct {
	ID        primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	CreatedAt time.Time          `bson:"created_at" json:"created_at"`
	UpdatedAt time.Time          `bson:"updated_at" json:"updated_at"`
	DeletedAt *time.Time         `bson:"deleted_at,omitempty" json:"deleted_at,omitempty"` // Soft delete
}

// PaginationQuery dùng cho phân trang
type PaginationQuery struct {
	Page  int    `query:"page"`
	Limit int    `query:"limit"`
	Sort  string `query:"sort"`
	Order string `query:"order"`
}

// PaginatedResult trả về kết quả phân trang
type PaginatedResult struct {
	Data       interface{} `json:"data"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int64       `json:"total_pages"`
}

// APIResponse chuẩn response
type APIResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}

// DefaultPagination thiết lập giá trị mặc định cho phân trang
func (p *PaginationQuery) DefaultPagination() {
	if p.Page < 1 {
		p.Page = 1
	}
	if p.Limit < 1 || p.Limit > 100 {
		p.Limit = 20
	}
	if p.Sort == "" {
		p.Sort = "created_at"
	}
	if p.Order == "" {
		p.Order = "desc"
	}
}

// Skip tính offset cho MongoDB
func (p *PaginationQuery) Skip() int64 {
	return int64((p.Page - 1) * p.Limit)
}
