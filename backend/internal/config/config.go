package config

import (
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

// Config chứa toàn bộ cấu hình ứng dụng
type Config struct {
	Port             string
	AppEnv           string
	MongoURI         string
	MongoDB          string
	JWTSecret        string
	JWTRefreshSecret string
	JWTExpiry        time.Duration
	JWTRefreshExpiry time.Duration
	CORSOrigins      string
	RateLimitMax     int
	RateLimitWindow  int
}

// Load đọc cấu hình từ .env và biến môi trường
func Load() *Config {
	// Thử load .env, bỏ qua nếu không tìm thấy (production dùng env vars)
	godotenv.Load()

	return &Config{
		Port:             getEnv("PORT", "8080"),
		AppEnv:           getEnv("APP_ENV", "development"),
		MongoURI:         getEnv("MONGO_URI", "mongodb://localhost:27017"),
		MongoDB:          getEnv("MONGO_DB", "erp_hoanganh"),
		JWTSecret:        getEnv("JWT_SECRET", "default-jwt-secret"),
		JWTRefreshSecret: getEnv("JWT_REFRESH_SECRET", "default-refresh-secret"),
		JWTExpiry:        getDurationEnv("JWT_EXPIRY", 24*time.Hour),
		JWTRefreshExpiry: getDurationEnv("JWT_REFRESH_EXPIRY", 168*time.Hour),
		CORSOrigins:      getEnv("CORS_ORIGINS", "*"),
		RateLimitMax:     getIntEnv("RATE_LIMIT_MAX", 100),
		RateLimitWindow:  getIntEnv("RATE_LIMIT_WINDOW", 60),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

func getIntEnv(key string, fallback int) int {
	if val := os.Getenv(key); val != "" {
		if i, err := strconv.Atoi(val); err == nil {
			return i
		}
	}
	return fallback
}

func getDurationEnv(key string, fallback time.Duration) time.Duration {
	if val := os.Getenv(key); val != "" {
		if d, err := time.ParseDuration(val); err == nil {
			return d
		}
	}
	return fallback
}
