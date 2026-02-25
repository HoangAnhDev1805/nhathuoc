package domain

import (
	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Customer - Khách hàng (B2C lẻ + B2B sỉ)
type Customer struct {
	BaseModel      `bson:",inline"`
	Type           string             `bson:"type" json:"type"`                     // b2c, b2b
	Code           string             `bson:"code,omitempty" json:"code,omitempty"` // Mã KH
	FullName       string             `bson:"full_name" json:"full_name"`
	Phone          string             `bson:"phone" json:"phone"`
	Email          string             `bson:"email,omitempty" json:"email,omitempty"`
	Address        string             `bson:"address,omitempty" json:"address,omitempty"`
	Province       string             `bson:"province,omitempty" json:"province,omitempty"`
	District       string             `bson:"district,omitempty" json:"district,omitempty"`
	Ward           string             `bson:"ward,omitempty" json:"ward,omitempty"`
	Gender         string             `bson:"gender,omitempty" json:"gender,omitempty"`       // male, female, other
	DateOfBirth    string             `bson:"date_of_birth,omitempty" json:"date_of_birth,omitempty"`
	LoyaltyPoints  int                `bson:"loyalty_points" json:"loyalty_points"`
	TotalSpent     float64            `bson:"total_spent" json:"total_spent"`
	OrderCount     int                `bson:"order_count" json:"order_count"`
	Tags           []string           `bson:"tags,omitempty" json:"tags,omitempty"`
	Note           string             `bson:"note,omitempty" json:"note,omitempty"`
	// Thông tin B2B
	CompanyName    string             `bson:"company_name,omitempty" json:"company_name,omitempty"`
	TaxCode        string             `bson:"tax_code,omitempty" json:"tax_code,omitempty"`
	ContactPerson  string             `bson:"contact_person,omitempty" json:"contact_person,omitempty"`
	PriceGroupID   *primitive.ObjectID `bson:"price_group_id,omitempty" json:"price_group_id,omitempty"`
	CreditLimit    float64            `bson:"credit_limit,omitempty" json:"credit_limit,omitempty"`
	DebtBalance    float64            `bson:"debt_balance" json:"debt_balance"`
}

// Loại khách hàng
const (
	CustomerTypeB2C = "b2c"
	CustomerTypeB2B = "b2b"
)
