package repository

import (
	"context"
	"time"

	"erp-backend/internal/database"
	"erp-backend/internal/domain"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo/options"
)

// UserRepository quản lý truy vấn users
type UserRepository struct {
	db *database.MongoDB
}

func NewUserRepository(db *database.MongoDB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) col() string { return "users" }

// FindByUsername tìm user theo username
func (r *UserRepository) FindByUsername(ctx context.Context, username string) (*domain.User, error) {
	var user domain.User
	err := r.db.Collection(r.col()).FindOne(ctx, bson.M{
		"username":   username,
		"deleted_at": bson.M{"$exists": false},
	}).Decode(&user)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// FindByID tìm user theo ID
func (r *UserRepository) FindByID(ctx context.Context, id primitive.ObjectID) (*domain.User, error) {
	var user domain.User
	err := r.db.Collection(r.col()).FindOne(ctx, bson.M{
		"_id":        id,
		"deleted_at": bson.M{"$exists": false},
	}).Decode(&user)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// Create tạo user mới
func (r *UserRepository) Create(ctx context.Context, user *domain.User) error {
	user.CreatedAt = time.Now()
	user.UpdatedAt = time.Now()
	result, err := r.db.Collection(r.col()).InsertOne(ctx, user)
	if err != nil {
		return err
	}
	user.ID = result.InsertedID.(primitive.ObjectID)
	return nil
}

// Update cập nhật user
func (r *UserRepository) Update(ctx context.Context, id primitive.ObjectID, update bson.M) error {
	update["updated_at"] = time.Now()
	_, err := r.db.Collection(r.col()).UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": update})
	return err
}

// Delete soft delete user
func (r *UserRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	now := time.Now()
	_, err := r.db.Collection(r.col()).UpdateOne(ctx, bson.M{"_id": id}, bson.M{
		"$set": bson.M{"deleted_at": now, "updated_at": now},
	})
	return err
}

// List lấy danh sách users có phân trang
func (r *UserRepository) List(ctx context.Context, pq *domain.PaginationQuery) ([]domain.User, int64, error) {
	filter := bson.M{"deleted_at": bson.M{"$exists": false}}
	total, err := r.db.Collection(r.col()).CountDocuments(ctx, filter)
	if err != nil {
		return nil, 0, err
	}

	sortOrder := -1
	if pq.Order == "asc" {
		sortOrder = 1
	}
	opts := options.Find().
		SetSort(bson.D{{Key: pq.Sort, Value: sortOrder}}).
		SetSkip(pq.Skip()).
		SetLimit(int64(pq.Limit))

	cursor, err := r.db.Collection(r.col()).Find(ctx, filter, opts)
	if err != nil {
		return nil, 0, err
	}
	var users []domain.User
	if err := cursor.All(ctx, &users); err != nil {
		return nil, 0, err
	}
	if users == nil {
		users = []domain.User{}
	}
	return users, total, nil
}

// UpdateRefreshToken cập nhật refresh token
func (r *UserRepository) UpdateRefreshToken(ctx context.Context, id primitive.ObjectID, token string) error {
	return r.Update(ctx, id, bson.M{"refresh_token": token, "last_login_at": time.Now().Unix()})
}

// Count đếm số user theo filter
func (r *UserRepository) Count(ctx context.Context, filter bson.M) (int64, error) {
	if filter == nil {
		filter = bson.M{}
	}
	filter["deleted_at"] = bson.M{"$exists": false}
	return r.db.Collection(r.col()).CountDocuments(ctx, filter)
}
