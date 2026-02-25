package domain

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Review - Đánh giá sản phẩm
type Review struct {
	ID         primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	ProductID  primitive.ObjectID `bson:"product_id" json:"product_id"`
	AuthorName string             `bson:"author_name" json:"author_name"`
	AuthorID   string             `bson:"author_id,omitempty" json:"author_id,omitempty"`
	Rating     int                `bson:"rating" json:"rating"` // 1-5
	Text       string             `bson:"text" json:"text"`
	Helpful    int                `bson:"helpful" json:"helpful"`
	CreatedAt  time.Time          `bson:"created_at" json:"created_at"`
	DeletedAt  *time.Time         `bson:"deleted_at,omitempty" json:"deleted_at,omitempty"`
}

// Comment - Bình luận sản phẩm (hỗ trợ reply cha-con)
type Comment struct {
	ID         primitive.ObjectID  `bson:"_id,omitempty" json:"id"`
	ProductID  primitive.ObjectID  `bson:"product_id" json:"product_id"`
	ParentID   *primitive.ObjectID `bson:"parent_id,omitempty" json:"parent_id,omitempty"`
	AuthorName string              `bson:"author_name" json:"author_name"`
	AuthorID   string              `bson:"author_id,omitempty" json:"author_id,omitempty"`
	Text       string              `bson:"text" json:"text"`
	Likes      int                 `bson:"likes" json:"likes"`
	CreatedAt  time.Time           `bson:"created_at" json:"created_at"`
	DeletedAt  *time.Time          `bson:"deleted_at,omitempty" json:"deleted_at,omitempty"`
	Replies    []Comment           `bson:"-" json:"replies,omitempty"`
}
