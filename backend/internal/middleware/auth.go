package middleware

import (
	"strings"
	"time"

	"erp-backend/internal/config"
	"erp-backend/internal/domain"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

// GenerateTokens tạo cặp access + refresh token
func GenerateTokens(cfg *config.Config, claims *domain.TokenClaims) (string, string, error) {
	// Access Token
	accessClaims := jwt.MapClaims{
		"user_id":   claims.UserID,
		"username":  claims.Username,
		"role_code": claims.RoleCode,
		"full_name": claims.FullName,
		"exp":       time.Now().Add(cfg.JWTExpiry).Unix(),
		"iat":       time.Now().Unix(),
		"type":      "access",
	}
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessStr, err := accessToken.SignedString([]byte(cfg.JWTSecret))
	if err != nil {
		return "", "", err
	}

	// Refresh Token
	refreshClaims := jwt.MapClaims{
		"user_id":  claims.UserID,
		"username": claims.Username,
		"exp":      time.Now().Add(cfg.JWTRefreshExpiry).Unix(),
		"iat":      time.Now().Unix(),
		"type":     "refresh",
	}
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	refreshStr, err := refreshToken.SignedString([]byte(cfg.JWTRefreshSecret))
	if err != nil {
		return "", "", err
	}

	return accessStr, refreshStr, nil
}

// AuthRequired middleware xác thực JWT
func AuthRequired(cfg *config.Config) fiber.Handler {
	return func(c *fiber.Ctx) error {
		authHeader := c.Get("Authorization")
		if authHeader == "" {
			return c.Status(401).JSON(domain.APIResponse{
				Success: false, Error: "Chưa đăng nhập",
			})
		}

		tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
		if tokenStr == authHeader {
			return c.Status(401).JSON(domain.APIResponse{
				Success: false, Error: "Token không hợp lệ",
			})
		}

		token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
			if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, jwt.ErrSignatureInvalid
			}
			return []byte(cfg.JWTSecret), nil
		})

		if err != nil || !token.Valid {
			return c.Status(401).JSON(domain.APIResponse{
				Success: false, Error: "Token hết hạn hoặc không hợp lệ",
			})
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			return c.Status(401).JSON(domain.APIResponse{
				Success: false, Error: "Không thể đọc token",
			})
		}

		// Kiểm tra loại token
		if tokenType, _ := claims["type"].(string); tokenType != "access" {
			return c.Status(401).JSON(domain.APIResponse{
				Success: false, Error: "Loại token không hợp lệ",
			})
		}

		// Lưu thông tin user vào context
		c.Locals("user_id", claims["user_id"])
		c.Locals("username", claims["username"])
		c.Locals("role_code", claims["role_code"])
		c.Locals("full_name", claims["full_name"])

		return c.Next()
	}
}

// RoleRequired middleware kiểm tra quyền theo role
func RoleRequired(roles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		roleCode, _ := c.Locals("role_code").(string)
		if roleCode == "" {
			return c.Status(403).JSON(domain.APIResponse{
				Success: false, Error: "Không có quyền truy cập",
			})
		}

		// Super Admin có toàn quyền
		if roleCode == domain.RoleSuperAdmin {
			return c.Next()
		}

		for _, r := range roles {
			if roleCode == r {
				return c.Next()
			}
		}

		return c.Status(403).JSON(domain.APIResponse{
			Success: false, Error: "Bạn không có quyền thực hiện hành động này",
		})
	}
}

// PermissionRequired middleware kiểm tra quyền chi tiết (placeholder cho RBAC nâng cao)
func PermissionRequired(permission string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		roleCode, _ := c.Locals("role_code").(string)
		// Super Admin có toàn quyền
		if roleCode == domain.RoleSuperAdmin || roleCode == domain.RoleAdmin {
			return c.Next()
		}
		// TODO: kiểm tra permission chi tiết từ DB
		return c.Next()
	}
}
