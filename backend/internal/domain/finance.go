package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Transaction - Giao dịch thu chi
type Transaction struct {
	BaseModel     `bson:",inline"`
	Code          string             `bson:"code" json:"code"`
	Type          string             `bson:"type" json:"type"`                     // income, expense
	Category      string             `bson:"category" json:"category"`             // sale, purchase, salary, rent, other
	Amount        float64            `bson:"amount" json:"amount"`
	Description   string             `bson:"description" json:"description"`
	Date          time.Time          `bson:"date" json:"date"`
	PaymentMethod string             `bson:"payment_method" json:"payment_method"` // cash, transfer, card
	ReferenceType string             `bson:"reference_type,omitempty" json:"reference_type,omitempty"` // order, invoice, payroll
	ReferenceID   *primitive.ObjectID `bson:"reference_id,omitempty" json:"reference_id,omitempty"`
	AccountCode   string             `bson:"account_code,omitempty" json:"account_code,omitempty"`
	CreatedBy     string             `bson:"created_by" json:"created_by"`
	ApprovedBy    string             `bson:"approved_by,omitempty" json:"approved_by,omitempty"`
	Status        string             `bson:"status" json:"status"`                 // pending, approved, rejected
}

// Invoice - Hóa đơn VAT
type Invoice struct {
	BaseModel      `bson:",inline"`
	InvoiceNumber  string             `bson:"invoice_number" json:"invoice_number"`
	Type           string             `bson:"type" json:"type"`             // sales, purchase
	CustomerID     *primitive.ObjectID `bson:"customer_id,omitempty" json:"customer_id,omitempty"`
	CustomerName   string             `bson:"customer_name" json:"customer_name"`
	TaxCode        string             `bson:"tax_code,omitempty" json:"tax_code,omitempty"`
	Address        string             `bson:"address,omitempty" json:"address,omitempty"`
	Items          []InvoiceItem      `bson:"items" json:"items"`
	SubTotal       float64            `bson:"sub_total" json:"sub_total"`
	VATAmount      float64            `bson:"vat_amount" json:"vat_amount"`
	TotalAmount    float64            `bson:"total_amount" json:"total_amount"`
	Status         string             `bson:"status" json:"status"`         // draft, issued, cancelled
	OrderID        *primitive.ObjectID `bson:"order_id,omitempty" json:"order_id,omitempty"`
	IssuedDate     *time.Time         `bson:"issued_date,omitempty" json:"issued_date,omitempty"`
	CreatedBy      string             `bson:"created_by" json:"created_by"`
}

// InvoiceItem - Chi tiết hóa đơn
type InvoiceItem struct {
	ProductName string  `bson:"product_name" json:"product_name"`
	Unit        string  `bson:"unit" json:"unit"`
	Quantity    int     `bson:"quantity" json:"quantity"`
	UnitPrice   float64 `bson:"unit_price" json:"unit_price"`
	VATRate     float64 `bson:"vat_rate" json:"vat_rate"`
	Total       float64 `bson:"total" json:"total"`
}

// Loại giao dịch
const (
	TransactionIncome  = "income"
	TransactionExpense = "expense"
)
