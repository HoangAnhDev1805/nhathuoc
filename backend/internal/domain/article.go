package domain

// Article - Bài viết sức khỏe / tin tức
type Article struct {
	BaseModel   `bson:",inline"`
	Title       string   `bson:"title" json:"title"`
	Slug        string   `bson:"slug" json:"slug"`
	Excerpt     string   `bson:"excerpt,omitempty" json:"excerpt,omitempty"`       // Tóm tắt ngắn
	Content     string   `bson:"content,omitempty" json:"content,omitempty"`       // Nội dung HTML
	Thumbnail   string   `bson:"thumbnail,omitempty" json:"thumbnail,omitempty"`   // Ảnh đại diện URL
	Category    string   `bson:"category" json:"category"`                         // suc-khoe, benh-ly, dinh-duong, lam-dep, me-be
	Tags        []string `bson:"tags,omitempty" json:"tags,omitempty"`
	Author      string   `bson:"author" json:"author"`
	IsPublished bool     `bson:"is_published" json:"is_published"`
	ViewCount   int64    `bson:"view_count" json:"view_count"`
}
