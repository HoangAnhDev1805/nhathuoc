package database

import (
	"context"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// MongoDB wrapper cho kết nối database
type MongoDB struct {
	Client   *mongo.Client
	Database *mongo.Database
}

// Connect tạo kết nối tới MongoDB
func Connect(uri, dbName string) *MongoDB {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	clientOpts := options.Client().ApplyURI(uri).
		SetMaxPoolSize(50).
		SetMinPoolSize(5).
		SetMaxConnIdleTime(30 * time.Second)

	client, err := mongo.Connect(ctx, clientOpts)
	if err != nil {
		log.Fatalf("Lỗi kết nối MongoDB: %v", err)
	}

	// Ping để xác nhận kết nối
	if err := client.Ping(ctx, nil); err != nil {
		log.Fatalf("Không thể ping MongoDB: %v", err)
	}

	db := client.Database(dbName)
	log.Printf("✅ Đã kết nối MongoDB: %s/%s", uri, dbName)

	return &MongoDB{Client: client, Database: db}
}

// Disconnect ngắt kết nối
func (m *MongoDB) Disconnect() {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := m.Client.Disconnect(ctx); err != nil {
		log.Printf("Lỗi ngắt kết nối MongoDB: %v", err)
	}
}

// Collection trả về collection theo tên
func (m *MongoDB) Collection(name string) *mongo.Collection {
	return m.Database.Collection(name)
}

// EnsureIndexes tạo các index cần thiết cho production
func (m *MongoDB) EnsureIndexes() {
	ctx := context.Background()

	// Users: username unique, email unique
	m.createIndex(ctx, "users", bson.D{{Key: "username", Value: 1}}, true)
	m.createIndex(ctx, "users", bson.D{{Key: "email", Value: 1}}, true)
	m.createIndex(ctx, "users", bson.D{{Key: "role_id", Value: 1}}, false)

	// Roles: code unique
	m.createIndex(ctx, "roles", bson.D{{Key: "code", Value: 1}}, true)

	// Products: sku unique, category index
	m.createIndex(ctx, "products", bson.D{{Key: "sku", Value: 1}}, true)
	m.createIndex(ctx, "products", bson.D{{Key: "category_id", Value: 1}}, false)
	m.createIndex(ctx, "products", bson.D{{Key: "name", Value: 1}}, false)

	// Categories: slug unique
	m.createIndex(ctx, "categories", bson.D{{Key: "slug", Value: 1}}, true)

	// Orders: order_number unique, customer index, date index
	m.createIndex(ctx, "orders", bson.D{{Key: "order_number", Value: 1}}, true)
	m.createIndex(ctx, "orders", bson.D{{Key: "customer_id", Value: 1}}, false)
	m.createIndex(ctx, "orders", bson.D{{Key: "created_at", Value: -1}}, false)
	m.createIndex(ctx, "orders", bson.D{{Key: "status", Value: 1}}, false)
	m.createIndex(ctx, "orders", bson.D{{Key: "type", Value: 1}}, false)

	// Customers: phone index, email index
	m.createIndex(ctx, "customers", bson.D{{Key: "phone", Value: 1}}, false)
	m.createIndex(ctx, "customers", bson.D{{Key: "email", Value: 1}}, false)
	m.createIndex(ctx, "customers", bson.D{{Key: "type", Value: 1}}, false)

	// Inventory: product + warehouse compound
	m.createIndex(ctx, "inventory", bson.D{
		{Key: "product_id", Value: 1},
		{Key: "warehouse", Value: 1},
	}, false)

	// Transactions: date index, type index
	m.createIndex(ctx, "transactions", bson.D{{Key: "date", Value: -1}}, false)
	m.createIndex(ctx, "transactions", bson.D{{Key: "type", Value: 1}}, false)

	// Employees: employee_code unique
	m.createIndex(ctx, "employees", bson.D{{Key: "employee_code", Value: 1}}, true)

	// Campaigns: status + dates
	m.createIndex(ctx, "campaigns", bson.D{{Key: "status", Value: 1}}, false)

	// Vouchers: code unique
	m.createIndex(ctx, "vouchers", bson.D{{Key: "code", Value: 1}}, true)

	// Invoices: invoice_number unique
	m.createIndex(ctx, "invoices", bson.D{{Key: "invoice_number", Value: 1}}, true)

	// Logs: timestamp desc
	m.createIndex(ctx, "logs", bson.D{{Key: "created_at", Value: -1}}, false)
	m.createIndex(ctx, "logs", bson.D{{Key: "user_id", Value: 1}}, false)

	log.Println("✅ Đã tạo indexes cho tất cả collections")
}

func (m *MongoDB) createIndex(ctx context.Context, collection string, keys bson.D, unique bool) {
	opts := options.Index().SetUnique(unique)
	_, err := m.Database.Collection(collection).Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys:    keys,
		Options: opts,
	})
	if err != nil {
		log.Printf("⚠️ Lỗi tạo index cho %s: %v", collection, err)
	}
}
