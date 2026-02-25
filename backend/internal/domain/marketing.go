package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Campaign - Chiến dịch marketing
type Campaign struct {
	BaseModel   `bson:",inline"`
	Name        string    `bson:"name" json:"name"`
	Description string    `bson:"description,omitempty" json:"description,omitempty"`
	Type        string    `bson:"type" json:"type"`             // discount, voucher, flash_sale, loyalty
	StartDate   time.Time `bson:"start_date" json:"start_date"`
	EndDate     time.Time `bson:"end_date" json:"end_date"`
	Budget      float64   `bson:"budget" json:"budget"`
	Spent       float64   `bson:"spent" json:"spent"`
	Status      string    `bson:"status" json:"status"`         // draft, active, paused, ended
	Segments    []string  `bson:"segments,omitempty" json:"segments,omitempty"` // Phân khúc KH
	CreatedBy   string    `bson:"created_by" json:"created_by"`
}

// Voucher - Mã giảm giá
type Voucher struct {
	BaseModel      `bson:",inline"`
	Code           string              `bson:"code" json:"code"`
	Name           string              `bson:"name" json:"name"`
	Description    string              `bson:"description,omitempty" json:"description,omitempty"`
	CampaignID     *primitive.ObjectID  `bson:"campaign_id,omitempty" json:"campaign_id,omitempty"`
	Type           string              `bson:"type" json:"type"`               // percentage, fixed_amount, free_shipping
	Value          float64             `bson:"value" json:"value"`             // Giá trị giảm
	MinOrderAmount float64             `bson:"min_order_amount" json:"min_order_amount"`
	MaxDiscount    float64             `bson:"max_discount" json:"max_discount"` // Giảm tối đa
	UsageLimit     int                 `bson:"usage_limit" json:"usage_limit"` // Số lần sử dụng tối đa
	UsedCount      int                 `bson:"used_count" json:"used_count"`
	StartDate      time.Time           `bson:"start_date" json:"start_date"`
	EndDate        time.Time           `bson:"end_date" json:"end_date"`
	IsActive       bool                `bson:"is_active" json:"is_active"`
	ApplicableTo   []string            `bson:"applicable_to,omitempty" json:"applicable_to,omitempty"` // category IDs
}

// MedicalRecord - Hồ sơ khám bệnh
type MedicalRecord struct {
	BaseModel     `bson:",inline"`
	PatientID     primitive.ObjectID `bson:"patient_id" json:"patient_id"`
	PatientName   string             `bson:"patient_name" json:"patient_name"`
	PatientPhone  string             `bson:"patient_phone" json:"patient_phone"`
	RecordNo      string             `bson:"record_no" json:"record_no"`
	VisitDate     time.Time          `bson:"visit_date" json:"visit_date"`
	DoctorID      *primitive.ObjectID `bson:"doctor_id,omitempty" json:"doctor_id,omitempty"`
	DoctorName    string             `bson:"doctor_name" json:"doctor_name"`
	Symptoms      string             `bson:"symptoms,omitempty" json:"symptoms,omitempty"`
	Diagnosis     string             `bson:"diagnosis,omitempty" json:"diagnosis,omitempty"`
	Treatment     string             `bson:"treatment,omitempty" json:"treatment,omitempty"`
	Prescription  []PrescriptionItem `bson:"prescription,omitempty" json:"prescription,omitempty"`
	LabTests      []LabTest          `bson:"lab_tests,omitempty" json:"lab_tests,omitempty"`
	Vaccinations  []Vaccination      `bson:"vaccinations,omitempty" json:"vaccinations,omitempty"`
	Note          string             `bson:"note,omitempty" json:"note,omitempty"`
	Status        string             `bson:"status" json:"status"` // waiting, in_progress, completed
	CreatedBy     string             `bson:"created_by" json:"created_by"`
}

// PrescriptionItem - Đơn thuốc
type PrescriptionItem struct {
	ProductID   primitive.ObjectID `bson:"product_id" json:"product_id"`
	ProductName string             `bson:"product_name" json:"product_name"`
	Dosage      string             `bson:"dosage" json:"dosage"`
	Frequency   string             `bson:"frequency" json:"frequency"`
	Duration    string             `bson:"duration" json:"duration"`
	Quantity    int                `bson:"quantity" json:"quantity"`
	Note        string             `bson:"note,omitempty" json:"note,omitempty"`
}

// LabTest - Xét nghiệm
type LabTest struct {
	TestName    string     `bson:"test_name" json:"test_name"`
	Result      string     `bson:"result,omitempty" json:"result,omitempty"`
	NormalRange string     `bson:"normal_range,omitempty" json:"normal_range,omitempty"`
	Unit        string     `bson:"unit,omitempty" json:"unit,omitempty"`
	Status      string     `bson:"status" json:"status"` // pending, completed
	TestedAt    *time.Time `bson:"tested_at,omitempty" json:"tested_at,omitempty"`
}

// Vaccination - Tiêm chủng
type Vaccination struct {
	VaccineName string    `bson:"vaccine_name" json:"vaccine_name"`
	DoseNumber  int       `bson:"dose_number" json:"dose_number"`
	BatchNumber string    `bson:"batch_number,omitempty" json:"batch_number,omitempty"`
	VaccinatedAt time.Time `bson:"vaccinated_at" json:"vaccinated_at"`
	NextDoseDate *time.Time `bson:"next_dose_date,omitempty" json:"next_dose_date,omitempty"`
	Note        string    `bson:"note,omitempty" json:"note,omitempty"`
}

// AuditLog - Nhật ký hệ thống
type AuditLog struct {
	BaseModel  `bson:",inline"`
	UserID     string `bson:"user_id" json:"user_id"`
	Username   string `bson:"username" json:"username"`
	Action     string `bson:"action" json:"action"`         // create, update, delete, login, logout
	Module     string `bson:"module" json:"module"`         // users, orders, products...
	ResourceID string `bson:"resource_id,omitempty" json:"resource_id,omitempty"`
	Detail     string `bson:"detail,omitempty" json:"detail,omitempty"`
	IP         string `bson:"ip" json:"ip"`
	UserAgent  string `bson:"user_agent,omitempty" json:"user_agent,omitempty"`
}
