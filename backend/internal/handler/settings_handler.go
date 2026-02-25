package handler

import (
	"context"
	"time"

	"erp-backend/internal/domain"
	"erp-backend/internal/repository"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
)

type SettingsHandler struct {
	Settings *repository.GenericRepository
}

// GetSettings lấy cài đặt website
func (h *SettingsHandler) GetSettings(c *fiber.Ctx) error {
	var settings domain.SiteSettings
	var allSettings []domain.SiteSettings

	pq := &domain.PaginationQuery{Page: 1, Limit: 1, Sort: "updated_at", Order: "desc"}
	_, err := h.Settings.List(context.Background(), bson.M{}, pq, &allSettings)
	if err != nil || len(allSettings) == 0 {
		// Trả về settings mặc định nếu chưa có
		settings = domain.SiteSettings{
			SiteName:        "Nhà Thuốc Hoàng Anh",
			SiteDescription: "Hệ thống nhà thuốc uy tín hàng đầu Việt Nam. Chuyên cung cấp thuốc kê đơn, thuốc không kê đơn, vitamin, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế chính hãng.",
			LogoURL:         "/favicon.svg",
			FaviconURL:      "/favicon.svg",
			ContactPhone:    "1900 1234",
			ContactEmail:    "contact@hoanganh.best",
			ContactAddress:  "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
			FacebookURL:     "https://facebook.com/nhathuochoanganh",
			ZaloURL:         "https://zalo.me/nhathuochoanganh",
			MetaTitle:       "Nhà Thuốc Hoàng Anh | Mua Thuốc Online Chính Hãng - Giao Nhanh Toàn Quốc",
			MetaDescription: "Nhà Thuốc Hoàng Anh - Hệ thống nhà thuốc uy tín #1 Việt Nam. Hơn 10.000 sản phẩm thuốc, vitamin, TPCN, dược mỹ phẩm chính hãng. Giao hàng nhanh 2h. Tư vấn dược sĩ miễn phí 24/7.",
			Keywords:        "nhà thuốc, mua thuốc online, thuốc chính hãng, nhà thuốc uy tín, nhà thuốc hoàng anh, vitamin, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế, giao thuốc tận nơi",
			Tags:            []string{"nhà thuốc", "nhà thuốc hoàng anh", "mua thuốc online", "thuốc chính hãng", "vitamin", "thực phẩm chức năng", "dược mỹ phẩm", "thiết bị y tế", "sức khỏe"},
			FooterText:      "© 2026 Nhà Thuốc Hoàng Anh. Tất cả quyền được bảo lưu. Giấy phép kinh doanh số: XXXXX. Đăng ký bởi Bộ Y tế.",
		}
		return c.JSON(domain.APIResponse{Success: true, Data: settings})
	}

	return c.JSON(domain.APIResponse{Success: true, Data: allSettings[0]})
}

// UpdateSettings cập nhật cài đặt website
func (h *SettingsHandler) UpdateSettings(c *fiber.Ctx) error {
	var settings domain.SiteSettings
	if err := c.BodyParser(&settings); err != nil {
		return c.Status(400).JSON(domain.APIResponse{Success: false, Error: "Dữ liệu không hợp lệ"})
	}
	settings.UpdatedAt = time.Now()

	// Tìm settings hiện tại
	var allSettings []domain.SiteSettings
	pq := &domain.PaginationQuery{Page: 1, Limit: 1, Sort: "updated_at", Order: "desc"}
	_, err := h.Settings.List(context.Background(), bson.M{}, pq, &allSettings)

	if err != nil || len(allSettings) == 0 {
		// Tạo mới
		id, err := h.Settings.Create(context.Background(), settings)
		if err != nil {
			return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi lưu cài đặt"})
		}
		settings.ID = id
	} else {
		// Cập nhật
		update := bson.M{
			"site_name": settings.SiteName, "site_description": settings.SiteDescription,
			"logo_url": settings.LogoURL, "favicon_url": settings.FaviconURL, "og_image_url": settings.OGImageURL,
			"keywords": settings.Keywords, "tags": settings.Tags,
			"contact_phone": settings.ContactPhone, "contact_email": settings.ContactEmail, "contact_address": settings.ContactAddress,
			"facebook_url": settings.FacebookURL, "zalo_url": settings.ZaloURL,
			"google_analytics": settings.GoogleAnalytics,
			"meta_title":       settings.MetaTitle, "meta_description": settings.MetaDescription,
			"footer_text": settings.FooterText, "maintenance_mode": settings.MaintenanceMode,
			"updated_at": settings.UpdatedAt,
		}
		if err := h.Settings.Update(context.Background(), allSettings[0].ID, update); err != nil {
			return c.Status(500).JSON(domain.APIResponse{Success: false, Error: "Lỗi cập nhật cài đặt"})
		}
		settings.ID = allSettings[0].ID
	}

	return c.JSON(domain.APIResponse{Success: true, Message: "Cập nhật cài đặt thành công", Data: settings})
}
