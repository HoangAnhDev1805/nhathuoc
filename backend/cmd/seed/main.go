package main

import (
	"context"
	"fmt"
	"log"
	"strings"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func slug(s string) string {
	s = strings.ToLower(s)
	replacer := strings.NewReplacer(
		"ă", "a", "â", "a", "á", "a", "à", "a", "ả", "a", "ã", "a", "ạ", "a",
		"ắ", "a", "ằ", "a", "ẳ", "a", "ẵ", "a", "ặ", "a",
		"ấ", "a", "ầ", "a", "ẩ", "a", "ẫ", "a", "ậ", "a",
		"đ", "d",
		"é", "e", "è", "e", "ẻ", "e", "ẽ", "e", "ẹ", "e",
		"ê", "e", "ế", "e", "ề", "e", "ể", "e", "ễ", "e", "ệ", "e",
		"í", "i", "ì", "i", "ỉ", "i", "ĩ", "i", "ị", "i",
		"ó", "o", "ò", "o", "ỏ", "o", "õ", "o", "ọ", "o",
		"ô", "o", "ố", "o", "ồ", "o", "ổ", "o", "ỗ", "o", "ộ", "o",
		"ơ", "o", "ớ", "o", "ờ", "o", "ở", "o", "ỡ", "o", "ợ", "o",
		"ú", "u", "ù", "u", "ủ", "u", "ũ", "u", "ụ", "u",
		"ư", "u", "ứ", "u", "ừ", "u", "ử", "u", "ữ", "u", "ự", "u",
		"ý", "y", "ỳ", "y", "ỷ", "y", "ỹ", "y", "ỵ", "y",
		" ", "-", "/", "-", "&", "-",
	)
	s = replacer.Replace(s)
	// Remove double dashes
	for strings.Contains(s, "--") {
		s = strings.ReplaceAll(s, "--", "-")
	}
	return strings.Trim(s, "-")
}

type Cat struct {
	Name     string
	Slug     string
	Icon     string
	ParentID *primitive.ObjectID
	Sort     int
}

type Prod struct {
	SKU         string
	Name        string
	CatSlug     string
	Unit        string
	CostPrice   float64
	RetailPrice float64
	WholesaleP  float64
	Desc        string
	Images      []string
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI("mongodb://localhost:27017"))
	if err != nil {
		log.Fatal(err)
	}
	defer client.Disconnect(ctx)

	db := client.Database("hoanganh_erp")

	// ============ CATEGORIES ============
	log.Println("🗂️ Seeding categories...")
	db.Collection("categories").Drop(ctx)

	categories := []Cat{
		{Name: "Thuốc", Icon: "💊", Sort: 1},
		{Name: "Thuốc kê đơn", Icon: "📋", Sort: 2},
		{Name: "Thuốc không kê đơn", Icon: "💊", Sort: 3},
		{Name: "Thuốc giảm đau", Icon: "🩹", Sort: 4},
		{Name: "Thuốc ho - cảm", Icon: "🤧", Sort: 5},
		{Name: "Thuốc tiêu hóa", Icon: "🫃", Sort: 6},
		{Name: "Thuốc kháng sinh", Icon: "🧬", Sort: 7},
		{Name: "Thuốc dị ứng", Icon: "🌿", Sort: 8},
		{Name: "Thuốc mắt - tai - mũi", Icon: "👁️", Sort: 9},
		{Name: "Thực phẩm chức năng", Icon: "🥗", Sort: 10},
		{Name: "Vitamin tổng hợp", Icon: "💛", Sort: 11},
		{Name: "Bổ sung canxi", Icon: "🦴", Sort: 12},
		{Name: "Omega 3 - Dầu cá", Icon: "🐟", Sort: 13},
		{Name: "Hỗ trợ xương khớp", Icon: "🦿", Sort: 14},
		{Name: "Hỗ trợ tiêu hóa", Icon: "🫃", Sort: 15},
		{Name: "Hỗ trợ tim mạch", Icon: "❤️", Sort: 16},
		{Name: "Tăng cường miễn dịch", Icon: "🛡️", Sort: 17},
		{Name: "Hỗ trợ giảm cân", Icon: "⚖️", Sort: 18},
		{Name: "Dược mỹ phẩm", Icon: "✨", Sort: 19},
		{Name: "Chống nắng", Icon: "☀️", Sort: 20},
		{Name: "Dưỡng ẩm", Icon: "💧", Sort: 21},
		{Name: "Trị mụn", Icon: "🧴", Sort: 22},
		{Name: "Serum & Tinh chất", Icon: "💎", Sort: 23},
		{Name: "Tẩy trang", Icon: "🧹", Sort: 24},
		{Name: "Chăm sóc tóc", Icon: "💇", Sort: 25},
		{Name: "Son môi dưỡng", Icon: "💄", Sort: 26},
		{Name: "Chăm sóc cá nhân", Icon: "🧼", Sort: 27},
		{Name: "Chăm sóc răng miệng", Icon: "🦷", Sort: 28},
		{Name: "Dầu gội - Sữa tắm", Icon: "🚿", Sort: 29},
		{Name: "Chăm sóc da tay chân", Icon: "🤲", Sort: 30},
		{Name: "Vệ sinh phụ nữ", Icon: "🌸", Sort: 31},
		{Name: "Khử mùi", Icon: "🌬️", Sort: 32},
		{Name: "Thiết bị y tế", Icon: "🏥", Sort: 33},
		{Name: "Máy đo huyết áp", Icon: "🩺", Sort: 34},
		{Name: "Nhiệt kế", Icon: "🌡️", Sort: 35},
		{Name: "Máy đo đường huyết", Icon: "🩸", Sort: 36},
		{Name: "Máy xông khí dung", Icon: "💨", Sort: 37},
		{Name: "Khẩu trang y tế", Icon: "😷", Sort: 38},
		{Name: "Bông - băng - gạc", Icon: "🩹", Sort: 39},
		{Name: "Mẹ và bé", Icon: "👶", Sort: 40},
		{Name: "Sữa cho bé", Icon: "🍼", Sort: 41},
		{Name: "Sữa cho mẹ", Icon: "🤱", Sort: 42},
		{Name: "Tã - Bỉm", Icon: "👶", Sort: 43},
		{Name: "Chăm sóc bé", Icon: "🧸", Sort: 44},
		{Name: "Dinh dưỡng bà bầu", Icon: "🤰", Sort: 45},
	}

	catMap := make(map[string]primitive.ObjectID)
	for _, c := range categories {
		s := slug(c.Name)
		now := time.Now()
		doc := bson.M{
			"name": c.Name, "slug": s, "icon": c.Icon, "sort_order": c.Sort,
			"is_active": true, "created_at": now, "updated_at": now,
		}
		res, _ := db.Collection("categories").InsertOne(ctx, doc)
		catMap[s] = res.InsertedID.(primitive.ObjectID)
		catMap[c.Name] = res.InsertedID.(primitive.ObjectID)
	}
	log.Printf("✅ Đã tạo %d categories", len(categories))

	// ============ PRODUCTS WITH IMAGES ============
	log.Println("📦 Seeding products with images...")
	db.Collection("products").Drop(ctx)

	// Image URLs from nhathuoclongchau.com.vn CDN (real product images)
	products := []Prod{
		// Thuốc giảm đau
		{SKU: "PARA01", Name: "Paracetamol 500mg Hộp 100 viên", CatSlug: "thuoc-giam-dau", Unit: "Hộp", CostPrice: 18000, RetailPrice: 35000, WholesaleP: 28000, Desc: "Thuốc giảm đau, hạ sốt. Điều trị đau đầu, đau răng, đau cơ xương khớp.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00033082_paracetamol_500mg_mekophar_100v_8935_6464_large_0b1e5e5a37.jpg"}},
		{SKU: "IBUP01", Name: "Ibuprofen 400mg Hộp 100 viên", CatSlug: "thuoc-giam-dau", Unit: "Hộp", CostPrice: 25000, RetailPrice: 45000, WholesaleP: 38000, Desc: "Thuốc giảm đau, chống viêm không steroid.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00001109_ibuprofen_400mg_medipharco_10vi_x_10_vien_6070_6464_large_3e59bc4282.jpg"}},
		{SKU: "EFAL01", Name: "Efferalgan 500mg Hộp 16 viên sủi", CatSlug: "thuoc-giam-dau", Unit: "Hộp", CostPrice: 35000, RetailPrice: 68000, WholesaleP: 55000, Desc: "Viên sủi giảm đau hạ sốt nhanh chóng.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00000834_efferalgan_500mg_upsa_4vi_x_4vien_6880_6464_large_7cc2b72fce.jpg"}},

		// Thuốc ho - cảm
		{SKU: "DECOL01", Name: "Decolgen Forte Hộp 25 vỉ x 4 viên", CatSlug: "thuoc-ho---cam", Unit: "Hộp", CostPrice: 90000, RetailPrice: 150000, WholesaleP: 130000, Desc: "Trị cảm cúm, sổ mũi, nghẹt mũi, đau đầu.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00500965_decolgen_forte_25vi_x_4_vien_9685_6464_large_ddbfc58c08.jpg"}},
		{SKU: "TIFY01", Name: "Tiffy Dey Hộp 25 vỉ x 4 viên", CatSlug: "thuoc-ho---cam", Unit: "Hộp", CostPrice: 55000, RetailPrice: 95000, WholesaleP: 80000, Desc: "Trị cảm sốt, sổ mũi, nhức đầu, đau nhức cơ thể.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00003260_tiffy_dey_25vi_x_4_vien_9685_6464_large_98c07f2f51.jpg"}},

		// Vitamin tổng hợp
		{SKU: "CENT01", Name: "Centrum Advance Hộp 100 viên", CatSlug: "vitamin-tong-hop", Unit: "Hộp", CostPrice: 280000, RetailPrice: 450000, WholesaleP: 400000, Desc: "Viên uống bổ sung vitamin và khoáng chất toàn diện cho người lớn.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_09856_9f2c2a0b84.jpg"}},
		{SKU: "VITA01", Name: "Vitamin C DHC 60 ngày", CatSlug: "vitamin-tong-hop", Unit: "Gói", CostPrice: 95000, RetailPrice: 165000, WholesaleP: 140000, Desc: "Bổ sung vitamin C, tăng cường sức đề kháng.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00502015_vien_uong_bo_sung_vitamin_c_dhc_120_vien_6367_6464_large_8b9e7e118b.jpg"}},
		{SKU: "BLAC01", Name: "Blackmores Multi Vitamin 50 viên", CatSlug: "vitamin-tong-hop", Unit: "Lọ", CostPrice: 180000, RetailPrice: 320000, WholesaleP: 280000, Desc: "Vitamin tổng hợp dành cho người lớn, bổ sung đầy đủ dưỡng chất.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00502639_vien_uong_bo_sung_multivitamin_blackmores_50_vien_4178_6464_large_0bff36a3ba.jpg"}},

		// Omega 3 - Dầu cá
		{SKU: "OMEG01", Name: "Dầu cá Omega 3 Nature Made 200 viên", CatSlug: "omega-3---dau-ca", Unit: "Lọ", CostPrice: 350000, RetailPrice: 550000, WholesaleP: 490000, Desc: "Hỗ trợ sức khỏe tim mạch, não bộ và thị lực.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00500752_dau_ca_omega_3_nature_made_fish_oil_1200mg_200_vien_7651_6464_large_f3e7e6e0e0.jpg"}},
		{SKU: "OMEG02", Name: "Omega 3 Kirkland 400 viên", CatSlug: "omega-3---dau-ca", Unit: "Lọ", CostPrice: 280000, RetailPrice: 450000, WholesaleP: 400000, Desc: "Dầu cá Omega-3 1000mg hỗ trợ tim mạch khỏe mạnh.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_00029_e77a5f43cf.jpg"}},

		// Bổ sung canxi
		{SKU: "CALC01", Name: "Canxi Kirkland Calcium 600mg + D3 500 viên", CatSlug: "bo-sung-canxi", Unit: "Lọ", CostPrice: 250000, RetailPrice: 420000, WholesaleP: 380000, Desc: "Bổ sung canxi và vitamin D3 cho xương chắc khỏe.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00500753_calcium_600mg_d3_kirkland_500_vien_8920_6464_large_7b7e9f7ed5.jpg"}},

		// Chống nắng
		{SKU: "SUN01", Name: "Kem chống nắng Anessa Perfect UV SPF50+ 60ml", CatSlug: "chong-nang", Unit: "Tuýp", CostPrice: 350000, RetailPrice: 595000, WholesaleP: 520000, Desc: "Sữa chống nắng bảo vệ hoàn hảo, chống nước, chống mồ hôi.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00503648_sua_chong_nang_duong_da_kiem_dau_anessa_60ml_7946_6464_large_ea46b6b283.jpg"}},
		{SKU: "SUN02", Name: "Kem chống nắng La Roche-Posay Anthelios 50ml", CatSlug: "chong-nang", Unit: "Tuýp", CostPrice: 280000, RetailPrice: 485000, WholesaleP: 420000, Desc: "Kem chống nắng kiểm soát dầu, bảo vệ da.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00504035_kem_chong_nang_la_roche_posay_50ml_1_e31b0cb0cd.jpg"}},

		// Dưỡng ẩm
		{SKU: "MOIS01", Name: "Kem dưỡng ẩm CeraVe Moisturizing Cream 340g", CatSlug: "duong-am", Unit: "Hộp", CostPrice: 250000, RetailPrice: 420000, WholesaleP: 370000, Desc: "Kem dưỡng ẩm phục hồi da khô, chứa ceramide.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00503900_kem_duong_am_cerave_moisturizing_cream_340g_8073_6464_large_29b66fcd70.jpg"}},

		// Hỗ trợ xương khớp
		{SKU: "GLUC01", Name: "Glucosamine Kirkland 1500mg 375 viên", CatSlug: "ho-tro-xuong-khop", Unit: "Lọ", CostPrice: 350000, RetailPrice: 580000, WholesaleP: 520000, Desc: "Hỗ trợ sức khỏe xương khớp, giảm đau nhức khớp.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00500765_glucosamine_hcl_1500mg_kirkland_375_vien_8854_6464_large_c8e0f0cbf2.jpg"}},

		// Máy đo huyết áp
		{SKU: "OMRA01", Name: "Máy đo huyết áp bắp tay Omron HEM-7156", CatSlug: "may-do-huyet-ap", Unit: "Cái", CostPrice: 800000, RetailPrice: 1350000, WholesaleP: 1200000, Desc: "Máy đo huyết áp tự động, chính xác, dễ sử dụng.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00501818_may_do_huyet_ap_omron_hem_7156_3457_6464_large_1f38fd3f06.jpg"}},

		// Nhiệt kế
		{SKU: "THER01", Name: "Nhiệt kế hồng ngoại Omron MC-720", CatSlug: "nhiet-ke", Unit: "Cái", CostPrice: 450000, RetailPrice: 790000, WholesaleP: 700000, Desc: "Nhiệt kế đo trán không tiếp xúc, kết quả nhanh 1 giây.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00501453_nhiet_ke_hong_ngoai_omron_mc720_5003_6464_large_9cd63a64a8.jpg"}},

		// Thuốc tiêu hóa
		{SKU: "GAVIS01", Name: "Gaviscon Dual Action 150ml", CatSlug: "thuoc-tieu-hoa", Unit: "Chai", CostPrice: 55000, RetailPrice: 95000, WholesaleP: 80000, Desc: "Trị ợ nóng, trào ngược dạ dày thực quản.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00033768_gaviscon_dual_action_150ml_1903_6464_large_d70dfa91aa.jpg"}},
		{SKU: "SMEL01", Name: "Smecta 3g Hộp 30 gói", CatSlug: "thuoc-tieu-hoa", Unit: "Hộp", CostPrice: 80000, RetailPrice: 135000, WholesaleP: 115000, Desc: "Trị tiêu chảy cấp ở trẻ em và người lớn.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00004644_smecta_3g_ipsen_30goi_5268_6464_large_4e30a2d671.jpg"}},

		// Chăm sóc răng miệng
		{SKU: "LISO1", Name: "Nước súc miệng Listerine Cool Mint 750ml", CatSlug: "cham-soc-rang-mieng", Unit: "Chai", CostPrice: 55000, RetailPrice: 99000, WholesaleP: 85000, Desc: "Nước súc miệng diệt 99.9% vi khuẩn, thơm miệng.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00501280_nuoc_suc_mieng_listerine_cool_mint_750ml_2362_6464_large_8ca1671b14.jpg"}},

		// Sữa cho bé
		{SKU: "ENSU01", Name: "Sữa bột Ensure Gold 850g", CatSlug: "sua-cho-be", Unit: "Hộp", CostPrice: 400000, RetailPrice: 650000, WholesaleP: 590000, Desc: "Sữa bổ sung dinh dưỡng đầy đủ cho người lớn và người cao tuổi.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00503113_sua_bot_ensure_gold_850g_huong_vani_7735_6464_large_87faa0cf03.jpg"}},

		// Dầu gội
		{SKU: "HEAD01", Name: "Dầu gội Head & Shoulders 625ml", CatSlug: "dau-goi---sua-tam", Unit: "Chai", CostPrice: 85000, RetailPrice: 149000, WholesaleP: 130000, Desc: "Dầu gội trị gàu, mát lạnh, thơm mát.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_01000_e35fcf92e0.jpg"}},

		// Khẩu trang
		{SKU: "MASK01", Name: "Khẩu trang y tế 4 lớp Hộp 50 cái", CatSlug: "khau-trang-y-te", Unit: "Hộp", CostPrice: 25000, RetailPrice: 45000, WholesaleP: 35000, Desc: "Khẩu trang y tế 4 lớp kháng khuẩn, lọc bụi mịn.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00504577_hop_50_cai_khau_trang_y_te_4_lop_famapro_1295_6464_large_31b0ba8fda.jpg"}},

		// Thuốc không kê đơn
		{SKU: "DAUGIO01", Name: "Dầu gió Xanh Con Ó 12ml", CatSlug: "thuoc-khong-ke-don", Unit: "Chai 12ml", CostPrice: 15000, RetailPrice: 28000, WholesaleP: 23000, Desc: "Dầu gió giảm nhức đầu, cảm lạnh, say xe.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00000172_dau_gio_xanh_con_o_opc_12ml_5254_6464_large_d49da7f1a8.jpg"}},
		{SKU: "ROHTO01", Name: "Thuốc nhỏ mắt Rohto V 13ml", CatSlug: "thuoc-mat---tai---mui", Unit: "Chai 13ml", CostPrice: 30000, RetailPrice: 52000, WholesaleP: 45000, Desc: "Thuốc nhỏ mắt giảm mỏi, khô mắt, mát mắt.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00000489_rohto_v_13ml_5050_6464_large_d7ad3c0f5d.jpg"}},

		// Hỗ trợ tiêu hóa
		{SKU: "PROB01", Name: "Men vi sinh Bioamicus Probiotic 10ml", CatSlug: "ho-tro-tieu-hoa", Unit: "Lọ", CostPrice: 120000, RetailPrice: 210000, WholesaleP: 185000, Desc: "Men vi sinh hỗ trợ hệ tiêu hóa, tăng cường sức khỏe đường ruột.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00503476_men_vi_sinh_bioamicus_complete_10ml_9704_6464_large_2b85c4a6e2.jpg"}},

		// Hỗ trợ tim mạch
		{SKU: "COENZ01", Name: "Coenzyme Q10 Nature Made 100mg 72 viên", CatSlug: "ho-tro-tim-mach", Unit: "Lọ", CostPrice: 280000, RetailPrice: 480000, WholesaleP: 430000, Desc: "Hỗ trợ sức khỏe tim mạch, chống oxy hóa.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_00018_ec70fba2c1.jpg"}},

		// Tăng cường miễn dịch
		{SKU: "ECHI01", Name: "Viên uống Echinacea Puritan's Pride 100 viên", CatSlug: "tang-cuong-mien-dich", Unit: "Lọ", CostPrice: 180000, RetailPrice: 320000, WholesaleP: 280000, Desc: "Tăng cường hệ miễn dịch, hỗ trợ phòng bệnh.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_00084_23c9cfae19.jpg"}},

		// Trị mụn
		{SKU: "ACNE01", Name: "Gel trị mụn Benzac AC 5% 60g", CatSlug: "tri-mun", Unit: "Tuýp", CostPrice: 80000, RetailPrice: 145000, WholesaleP: 125000, Desc: "Gel trị mụn chứa Benzoyl Peroxide 5%, tiêu diệt vi khuẩn gây mụn.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00015849_benzac_ac_5_60g_5927_6464_large_c0c4c9d449.jpg"}},

		// Tã bỉm
		{SKU: "BOBI01", Name: "Tã dán Bobby size M 76 miếng", CatSlug: "ta---bim", Unit: "Gói", CostPrice: 180000, RetailPrice: 295000, WholesaleP: 260000, Desc: "Tã dán Bobby siêu thấm, mềm mại, thoáng khí cho bé.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/DSC_00164_2a5f5e4fce.jpg"}},

		// Hỗ trợ giảm cân
		{SKU: "SLIM01", Name: "Trà giảm cân Orihiro Night Diet Tea 24 gói", CatSlug: "ho-tro-giam-can", Unit: "Hộp", CostPrice: 120000, RetailPrice: 220000, WholesaleP: 190000, Desc: "Trà thảo mộc giảm cân ban đêm, hỗ trợ đốt mỡ tự nhiên.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00502052_tra_ho_tro_giam_can_orihiro_night_diet_tea_24_goi_4050_6464_large_59f5a84dd1.jpg"}},

		// Thuốc dị ứng
		{SKU: "LORA01", Name: "Loratadin 10mg Hộp 100 viên", CatSlug: "thuoc-di-ung", Unit: "Hộp", CostPrice: 22000, RetailPrice: 40000, WholesaleP: 33000, Desc: "Thuốc chống dị ứng, giảm ngứa, sổ mũi, nổi mề đay.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00001527_loratadin_10mg_domesco_10vi_x_10vien_3959_6464_large_cf209ab60b.jpg"}},

		// Serum
		{SKU: "SER01", Name: "Serum Vitamin C Klairs Freshly Juiced 35ml", CatSlug: "serum--tinh-chat", Unit: "Lọ", CostPrice: 200000, RetailPrice: 370000, WholesaleP: 330000, Desc: "Serum Vitamin C làm sáng da, mờ thâm, chống oxy hóa.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00503437_serum_vitamin_c_klairs_freshly_juiced_vitamin_drop_35ml_7734_6464_large_4d67f91e70.jpg"}},

		// Máy đo đường huyết
		{SKU: "ACCU01", Name: "Máy đo đường huyết Accu-Chek Instant", CatSlug: "may-do-duong-huyet", Unit: "Bộ", CostPrice: 450000, RetailPrice: 750000, WholesaleP: 680000, Desc: "Máy đo đường huyết tự động, chính xác, dễ sử dụng.",
			Images: []string{"https://cdn.nhathuoclongchau.com.vn/unsafe/373x0/filters:quality(90)/https://cms-prod.s3-sgn09.fptcloud.com/00504168_may_do_duong_huyet_accu_chek_instant_1_1966_6464_large_6fb3f6c11b.jpg"}},
	}

	for _, p := range products {
		catID := catMap[p.CatSlug]
		catName := ""
		for _, c := range categories {
			if slug(c.Name) == p.CatSlug {
				catName = c.Name
				break
			}
		}
		now := time.Now()
		doc := bson.M{
			"sku": p.SKU, "name": p.Name, "slug": slug(p.Name),
			"description": p.Desc, "category_id": catID, "category_name": catName,
			"unit": p.Unit, "cost_price": p.CostPrice, "retail_price": p.RetailPrice,
			"wholesale_price": p.WholesaleP, "vat_rate": 5.0, "min_stock": 20,
			"is_active": true, "images": p.Images,
			"created_at": now, "updated_at": now,
		}
		db.Collection("products").InsertOne(ctx, doc)
	}
	log.Printf("✅ Đã tạo %d products với ảnh", len(products))

	// ============ SEED SOME ORDERS WITH REVENUE ============
	log.Println("📝 Seeding orders with revenue data...")
	// Don't drop orders - just add some delivered orders for chart data
	existingOrders, _ := db.Collection("orders").CountDocuments(ctx, bson.M{})
	if existingOrders < 5 {
		months := []time.Time{
			time.Now().AddDate(0, -5, 0),
			time.Now().AddDate(0, -4, 0),
			time.Now().AddDate(0, -3, 0),
			time.Now().AddDate(0, -2, 0),
			time.Now().AddDate(0, -1, 0),
			time.Now(),
		}
		amounts := []float64{3200000, 4500000, 2800000, 5100000, 6300000, 4800000}
		for i, m := range months {
			orderNum := fmt.Sprintf("DH-SEED-%03d", i+1)
			doc := bson.M{
				"order_number": orderNum, "customer_name": "Khách hàng seed",
				"customer_phone": "0901234567", "type": "retail", "source": "pos",
				"status": "delivered", "total_amount": amounts[i],
				"items": []bson.M{{
					"product_name": "Sản phẩm mẫu", "quantity": 1, "price": amounts[i],
				}},
				"created_at": m, "updated_at": m,
			}
			db.Collection("orders").InsertOne(ctx, doc)
		}
		log.Printf("✅ Đã tạo 6 đơn hàng mẫu cho biểu đồ doanh thu")
	}

	log.Println("🎉 Seed hoàn tất!")
}
