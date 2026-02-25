package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// SiteSettings cài đặt website
type SiteSettings struct {
	ID               primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	SiteName         string             `json:"site_name" bson:"site_name"`
	SiteDescription  string             `json:"site_description" bson:"site_description"`
	LogoURL          string             `json:"logo_url" bson:"logo_url"`
	FaviconURL       string             `json:"favicon_url" bson:"favicon_url"`
	OGImageURL       string             `json:"og_image_url" bson:"og_image_url"`
	Keywords         string             `json:"keywords" bson:"keywords"`
	Tags             []string           `json:"tags" bson:"tags"`
	ContactPhone     string             `json:"contact_phone" bson:"contact_phone"`
	ContactEmail     string             `json:"contact_email" bson:"contact_email"`
	ContactAddress   string             `json:"contact_address" bson:"contact_address"`
	FacebookURL      string             `json:"facebook_url" bson:"facebook_url"`
	ZaloURL          string             `json:"zalo_url" bson:"zalo_url"`
	GoogleAnalytics  string             `json:"google_analytics" bson:"google_analytics"`
	MetaTitle        string             `json:"meta_title" bson:"meta_title"`
	MetaDescription  string             `json:"meta_description" bson:"meta_description"`
	FooterText       string             `json:"footer_text" bson:"footer_text"`
	MaintenanceMode  bool               `json:"maintenance_mode" bson:"maintenance_mode"`
	UpdatedAt        time.Time          `json:"updated_at" bson:"updated_at"`
}
