package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Employee - Nhân viên
type Employee struct {
	BaseModel      `bson:",inline"`
	EmployeeCode   string             `bson:"employee_code" json:"employee_code"`
	FullName       string             `bson:"full_name" json:"full_name"`
	Phone          string             `bson:"phone" json:"phone"`
	Email          string             `bson:"email,omitempty" json:"email,omitempty"`
	Gender         string             `bson:"gender" json:"gender"`
	DateOfBirth    string             `bson:"date_of_birth,omitempty" json:"date_of_birth,omitempty"`
	IDNumber       string             `bson:"id_number,omitempty" json:"id_number,omitempty"`
	Address        string             `bson:"address,omitempty" json:"address,omitempty"`
	Department     string             `bson:"department" json:"department"`
	Position       string             `bson:"position" json:"position"`
	UserID         *primitive.ObjectID `bson:"user_id,omitempty" json:"user_id,omitempty"`
	JoinDate       time.Time          `bson:"join_date" json:"join_date"`
	ContractType   string             `bson:"contract_type" json:"contract_type"`     // probation, fixed, permanent
	ContractEnd    *time.Time         `bson:"contract_end,omitempty" json:"contract_end,omitempty"`
	BaseSalary     float64            `bson:"base_salary" json:"base_salary"`
	BankAccount    string             `bson:"bank_account,omitempty" json:"bank_account,omitempty"`
	BankName       string             `bson:"bank_name,omitempty" json:"bank_name,omitempty"`
	Status         string             `bson:"status" json:"status"`                   // active, inactive, resigned
	Avatar         string             `bson:"avatar,omitempty" json:"avatar,omitempty"`
}

// Payroll - Bảng lương
type Payroll struct {
	BaseModel      `bson:",inline"`
	EmployeeID     primitive.ObjectID `bson:"employee_id" json:"employee_id"`
	EmployeeCode   string             `bson:"employee_code" json:"employee_code"`
	EmployeeName   string             `bson:"employee_name" json:"employee_name"`
	Period         string             `bson:"period" json:"period"`               // YYYY-MM
	WorkDays       float64            `bson:"work_days" json:"work_days"`
	BaseSalary     float64            `bson:"base_salary" json:"base_salary"`
	Allowance      float64            `bson:"allowance" json:"allowance"`
	Bonus          float64            `bson:"bonus" json:"bonus"`
	Deduction      float64            `bson:"deduction" json:"deduction"`
	Insurance      float64            `bson:"insurance" json:"insurance"`
	Tax            float64            `bson:"tax" json:"tax"`
	NetSalary      float64            `bson:"net_salary" json:"net_salary"`
	Status         string             `bson:"status" json:"status"`               // draft, approved, paid
	Note           string             `bson:"note,omitempty" json:"note,omitempty"`
	ApprovedBy     string             `bson:"approved_by,omitempty" json:"approved_by,omitempty"`
	PaidAt         *time.Time         `bson:"paid_at,omitempty" json:"paid_at,omitempty"`
}
