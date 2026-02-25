package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Product - Sản phẩm / Hàng hóa
type Product struct {
	BaseModel    `bson:",inline"`
	SKU          string             `bson:"sku" json:"sku"`
	Name         string             `bson:"name" json:"name"`
	Slug         string             `bson:"slug" json:"slug"`
	Description  string             `bson:"description,omitempty" json:"description,omitempty"`
	CategoryID   primitive.ObjectID `bson:"category_id" json:"category_id"`
	CategoryName string             `bson:"category_name" json:"category_name"`
	Unit         string             `bson:"unit" json:"unit"`                     // Đơn vị: hộp, viên, lọ, chai...
	Barcode      string             `bson:"barcode,omitempty" json:"barcode,omitempty"`
	Images       []string           `bson:"images,omitempty" json:"images,omitempty"`
	CostPrice    float64            `bson:"cost_price" json:"cost_price"`         // Giá vốn
	RetailPrice  float64            `bson:"retail_price" json:"retail_price"`     // Giá bán lẻ
	WholesalePrice float64          `bson:"wholesale_price" json:"wholesale_price"` // Giá bán sỉ
	VATRate      float64            `bson:"vat_rate" json:"vat_rate"`             // % thuế VAT
	ExpiryDays   int                `bson:"expiry_days,omitempty" json:"expiry_days,omitempty"` // Số ngày hạn dùng
	MinStock     int                `bson:"min_stock" json:"min_stock"`           // Tồn kho tối thiểu
	IsActive     bool               `bson:"is_active" json:"is_active"`
	Attributes   map[string]string  `bson:"attributes,omitempty" json:"attributes,omitempty"` // Thuộc tính mở rộng
}

// Category - Danh mục sản phẩm
type Category struct {
	BaseModel   `bson:",inline"`
	Name        string             `bson:"name" json:"name"`
	Slug        string             `bson:"slug" json:"slug"`
	Description string             `bson:"description,omitempty" json:"description,omitempty"`
	ParentID    *primitive.ObjectID `bson:"parent_id,omitempty" json:"parent_id,omitempty"`
	Icon        string             `bson:"icon,omitempty" json:"icon,omitempty"`
	SortOrder   int                `bson:"sort_order" json:"sort_order"`
	IsActive    bool               `bson:"is_active" json:"is_active"`
}

// Inventory - Tồn kho
type Inventory struct {
	BaseModel   `bson:",inline"`
	ProductID   primitive.ObjectID `bson:"product_id" json:"product_id"`
	ProductSKU  string             `bson:"product_sku" json:"product_sku"`
	ProductName string             `bson:"product_name" json:"product_name"`
	Warehouse   string             `bson:"warehouse" json:"warehouse"`         // Kho hàng
	Quantity    int                `bson:"quantity" json:"quantity"`
	BatchNumber string             `bson:"batch_number,omitempty" json:"batch_number,omitempty"`
	ExpiryDate  *time.Time         `bson:"expiry_date,omitempty" json:"expiry_date,omitempty"`
	CostPrice   float64            `bson:"cost_price" json:"cost_price"`       // Giá vốn FIFO
}

// InventoryMovement - Phiếu nhập/xuất/chuyển kho
type InventoryMovement struct {
	BaseModel   `bson:",inline"`
	Type        string             `bson:"type" json:"type"`       // import, export, transfer, adjust
	MovementNo  string             `bson:"movement_no" json:"movement_no"`
	FromWarehouse string           `bson:"from_warehouse,omitempty" json:"from_warehouse,omitempty"`
	ToWarehouse   string           `bson:"to_warehouse,omitempty" json:"to_warehouse,omitempty"`
	Items       []MovementItem     `bson:"items" json:"items"`
	Note        string             `bson:"note,omitempty" json:"note,omitempty"`
	Status      string             `bson:"status" json:"status"`   // draft, confirmed, cancelled
	CreatedBy   string             `bson:"created_by" json:"created_by"`
	ConfirmedBy string             `bson:"confirmed_by,omitempty" json:"confirmed_by,omitempty"`
	ConfirmedAt *time.Time         `bson:"confirmed_at,omitempty" json:"confirmed_at,omitempty"`
}

// MovementItem - Chi tiết phiếu kho
type MovementItem struct {
	ProductID   primitive.ObjectID `bson:"product_id" json:"product_id"`
	ProductSKU  string             `bson:"product_sku" json:"product_sku"`
	ProductName string             `bson:"product_name" json:"product_name"`
	Quantity    int                `bson:"quantity" json:"quantity"`
	CostPrice   float64            `bson:"cost_price" json:"cost_price"`
	BatchNumber string             `bson:"batch_number,omitempty" json:"batch_number,omitempty"`
	ExpiryDate  *time.Time         `bson:"expiry_date,omitempty" json:"expiry_date,omitempty"`
}
