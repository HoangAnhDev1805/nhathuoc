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

// GenericRepository repository chung cho các collection
type GenericRepository struct {
	db         *database.MongoDB
	collection string
}

func NewGenericRepository(db *database.MongoDB, collection string) *GenericRepository {
	return &GenericRepository{db: db, collection: collection}
}

// FindByID tìm document theo ID
func (r *GenericRepository) FindByID(ctx context.Context, id primitive.ObjectID, result interface{}) error {
	return r.db.Collection(r.collection).FindOne(ctx, bson.M{
		"_id": id, "deleted_at": bson.M{"$exists": false},
	}).Decode(result)
}

// FindOne tìm một document theo filter
func (r *GenericRepository) FindOne(ctx context.Context, filter bson.M, result interface{}) error {
	if filter == nil {
		filter = bson.M{}
	}
	filter["deleted_at"] = bson.M{"$exists": false}
	return r.db.Collection(r.collection).FindOne(ctx, filter).Decode(result)
}

// Create tạo document mới
func (r *GenericRepository) Create(ctx context.Context, doc interface{}) (primitive.ObjectID, error) {
	result, err := r.db.Collection(r.collection).InsertOne(ctx, doc)
	if err != nil {
		return primitive.NilObjectID, err
	}
	return result.InsertedID.(primitive.ObjectID), nil
}

// Update cập nhật document theo ID
func (r *GenericRepository) Update(ctx context.Context, id primitive.ObjectID, update bson.M) error {
	update["updated_at"] = time.Now()
	_, err := r.db.Collection(r.collection).UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": update})
	return err
}

// SoftDelete xóa mềm document
func (r *GenericRepository) SoftDelete(ctx context.Context, id primitive.ObjectID) error {
	now := time.Now()
	_, err := r.db.Collection(r.collection).UpdateOne(ctx, bson.M{"_id": id}, bson.M{
		"$set": bson.M{"deleted_at": now, "updated_at": now},
	})
	return err
}

// List lấy danh sách có phân trang
func (r *GenericRepository) List(ctx context.Context, filter bson.M, pq *domain.PaginationQuery, results interface{}) (int64, error) {
	if filter == nil {
		filter = bson.M{}
	}
	filter["deleted_at"] = bson.M{"$exists": false}

	total, err := r.db.Collection(r.collection).CountDocuments(ctx, filter)
	if err != nil {
		return 0, err
	}

	sortOrder := -1
	if pq.Order == "asc" {
		sortOrder = 1
	}
	opts := options.Find().
		SetSort(bson.D{{Key: pq.Sort, Value: sortOrder}}).
		SetSkip(pq.Skip()).
		SetLimit(int64(pq.Limit))

	cursor, err := r.db.Collection(r.collection).Find(ctx, filter, opts)
	if err != nil {
		return 0, err
	}
	if err := cursor.All(ctx, results); err != nil {
		return 0, err
	}
	return total, nil
}

// Count đếm documents theo filter
func (r *GenericRepository) Count(ctx context.Context, filter bson.M) (int64, error) {
	if filter == nil {
		filter = bson.M{}
	}
	filter["deleted_at"] = bson.M{"$exists": false}
	return r.db.Collection(r.collection).CountDocuments(ctx, filter)
}

// Aggregate chạy aggregation pipeline
func (r *GenericRepository) Aggregate(ctx context.Context, pipeline interface{}, results interface{}) error {
	cursor, err := r.db.Collection(r.collection).Aggregate(ctx, pipeline)
	if err != nil {
		return err
	}
	return cursor.All(ctx, results)
}
