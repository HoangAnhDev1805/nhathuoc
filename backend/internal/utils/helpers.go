package utils

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"math/big"
	"strings"
	"time"
	"unicode"

	"golang.org/x/crypto/bcrypt"
)

// HashPassword mã hóa mật khẩu bằng bcrypt
func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(bytes), err
}

// CheckPassword kiểm tra mật khẩu
func CheckPassword(password, hash string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}

// GenerateCode tạo mã ngẫu nhiên (hex)
func GenerateCode(length int) string {
	b := make([]byte, length)
	rand.Read(b)
	return hex.EncodeToString(b)[:length]
}

// GenerateOrderNumber tạo mã đơn hàng: DH-20260224-XXXX
func GenerateOrderNumber(prefix string) string {
	now := time.Now()
	n, _ := rand.Int(rand.Reader, big.NewInt(9999))
	return fmt.Sprintf("%s-%s-%04d", prefix, now.Format("20060102"), n.Int64()+1)
}

// Slugify chuyển chuỗi thành slug URL-friendly
func Slugify(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	var result []rune
	for _, r := range s {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			result = append(result, r)
		} else if r == ' ' || r == '-' || r == '_' {
			result = append(result, '-')
		}
	}
	// Xóa các dấu -- liên tiếp
	slug := string(result)
	for strings.Contains(slug, "--") {
		slug = strings.ReplaceAll(slug, "--", "-")
	}
	return strings.Trim(slug, "-")
}

// FormatCurrency định dạng tiền VND
func FormatCurrency(amount float64) string {
	s := fmt.Sprintf("%.0f", amount)
	n := len(s)
	if n <= 3 {
		return s
	}
	var result []byte
	for i, c := range s {
		if i > 0 && (n-i)%3 == 0 {
			result = append(result, '.')
		}
		result = append(result, byte(c))
	}
	return string(result) + " ₫"
}

// TruncateString cắt chuỗi theo độ dài
func TruncateString(s string, maxLen int) string {
	if len(s) <= maxLen {
		return s
	}
	return s[:maxLen] + "..."
}

// NowPtr trả về con trỏ time.Time hiện tại
func NowPtr() *time.Time {
	now := time.Now()
	return &now
}
