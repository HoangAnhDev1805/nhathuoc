package middleware

import (
	"log"
	"time"

	"github.com/gofiber/fiber/v2"
)

// RequestLogger middleware ghi log cho mỗi request
func RequestLogger() fiber.Handler {
	return func(c *fiber.Ctx) error {
		start := time.Now()

		// Xử lý request
		err := c.Next()

		// Ghi log sau khi xử lý xong
		duration := time.Since(start)
		status := c.Response().StatusCode()

		logLevel := "INFO"
		if status >= 400 {
			logLevel = "WARN"
		}
		if status >= 500 {
			logLevel = "ERROR"
		}

		log.Printf("[%s] %s %s %d %s - %s",
			logLevel,
			c.Method(),
			c.Path(),
			status,
			duration.String(),
			c.IP(),
		)

		return err
	}
}

// SecurityHeaders middleware thêm các header bảo mật
func SecurityHeaders() fiber.Handler {
	return func(c *fiber.Ctx) error {
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("X-Frame-Options", "SAMEORIGIN")
		c.Set("X-XSS-Protection", "1; mode=block")
		c.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Set("Content-Security-Policy", "default-src 'self'")
		return c.Next()
	}
}
