package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Order - Đơn hàng (B2C / B2B / POS)
type Order struct {
	BaseModel      `bson:",inline"`
	OrderNumber    string             `bson:"order_number" json:"order_number"`
	Type           string             `bson:"type" json:"type"`                   // b2c, b2b, pos
	Source         string             `bson:"source" json:"source"`               // website, pos, shopee, lazada, tiktok
	CustomerID     *primitive.ObjectID `bson:"customer_id,omitempty" json:"customer_id,omitempty"`
	CustomerName   string             `bson:"customer_name" json:"customer_name"`
	CustomerPhone  string             `bson:"customer_phone,omitempty" json:"customer_phone,omitempty"`
	CustomerEmail  string             `bson:"customer_email,omitempty" json:"customer_email,omitempty"`
	Items          []OrderItem        `bson:"items" json:"items"`
	SubTotal       float64            `bson:"sub_total" json:"sub_total"`         // Tổng trước giảm giá
	DiscountAmount float64            `bson:"discount_amount" json:"discount_amount"`
	VATAmount      float64            `bson:"vat_amount" json:"vat_amount"`
	TotalAmount    float64            `bson:"total_amount" json:"total_amount"`   // Tổng sau giảm giá + VAT
	VoucherCode    string             `bson:"voucher_code,omitempty" json:"voucher_code,omitempty"`
	PaymentMethod  string             `bson:"payment_method" json:"payment_method"` // cash, transfer, card, cod
	PaymentStatus  string             `bson:"payment_status" json:"payment_status"` // pending, paid, partial, refunded
	Status         string             `bson:"status" json:"status"`               // pending, confirmed, processing, shipped, delivered, cancelled, returned
	ShippingAddr   *Address           `bson:"shipping_addr,omitempty" json:"shipping_addr,omitempty"`
	Note           string             `bson:"note,omitempty" json:"note,omitempty"`
	CreatedBy      string             `bson:"created_by" json:"created_by"`
	ConfirmedAt    *time.Time         `bson:"confirmed_at,omitempty" json:"confirmed_at,omitempty"`
	ShippedAt      *time.Time         `bson:"shipped_at,omitempty" json:"shipped_at,omitempty"`
	DeliveredAt    *time.Time         `bson:"delivered_at,omitempty" json:"delivered_at,omitempty"`
}

// OrderItem - Chi tiết đơn hàng
type OrderItem struct {
	ProductID   primitive.ObjectID `bson:"product_id" json:"product_id"`
	ProductSKU  string             `bson:"product_sku" json:"product_sku"`
	ProductName string             `bson:"product_name" json:"product_name"`
	Unit        string             `bson:"unit" json:"unit"`
	Quantity    int                `bson:"quantity" json:"quantity"`
	UnitPrice   float64            `bson:"unit_price" json:"unit_price"`
	Discount    float64            `bson:"discount" json:"discount"`
	VATRate     float64            `bson:"vat_rate" json:"vat_rate"`
	Total       float64            `bson:"total" json:"total"`
}

// Address - Địa chỉ giao hàng
type Address struct {
	FullName string `bson:"full_name" json:"full_name"`
	Phone    string `bson:"phone" json:"phone"`
	Address  string `bson:"address" json:"address"`
	Ward     string `bson:"ward,omitempty" json:"ward,omitempty"`
	District string `bson:"district,omitempty" json:"district,omitempty"`
	Province string `bson:"province,omitempty" json:"province,omitempty"`
}

// Trạng thái đơn hàng
const (
	OrderStatusPending    = "pending"
	OrderStatusConfirmed  = "confirmed"
	OrderStatusProcessing = "processing"
	OrderStatusShipped    = "shipped"
	OrderStatusDelivered  = "delivered"
	OrderStatusCancelled  = "cancelled"
	OrderStatusReturned   = "returned"
)

// Loại đơn hàng
const (
	OrderTypeB2C = "b2c"
	OrderTypeB2B = "b2b"
	OrderTypePOS = "pos"
)
