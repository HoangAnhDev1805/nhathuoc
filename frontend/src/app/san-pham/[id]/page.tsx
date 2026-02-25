'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { ShoppingCart, ArrowLeft, Package, Shield, Truck, Phone, Heart, Share2, Star, ThumbsUp, MessageCircle, ChevronDown, Send, User } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

function timeAgo(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return 'Vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
  return `${Math.floor(diff / 604800)} tuần trước`;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'reviews' | 'comments'>('desc');
  // Reviews from API
  const [reviews, setReviews] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, text: '', author_name: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  // Comments from API
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentName, setCommentName] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const getUser = () => {
    try {
      const cu = localStorage.getItem('customer_user');
      if (cu) return JSON.parse(cu);
    } catch {}
    return null;
  };

  const loadReviews = () => {
    if (!id) return;
    publicAPI.reviews(id as string).then(res => {
      setReviews(res.data?.reviews || []);
      setAvgRating(res.data?.avg_rating || 0);
      setReviewTotal(res.data?.total || 0);
    }).catch(() => {});
  };

  const loadComments = () => {
    if (!id) return;
    publicAPI.comments(id as string).then(res => {
      setComments(res.data || []);
    }).catch(() => {});
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setLiked(false);
    setLikeCount(Math.floor(Math.random() * 50 + 10));
    const user = getUser();
    if (user) {
      setNewReview(r => ({ ...r, author_name: user.full_name || user.username || '' }));
      setCommentName(user.full_name || user.username || '');
    }
    publicAPI.product(id as string).then(res => {
      setProduct(res.data);
      if (res.data?.category_id) {
        publicAPI.products(`category_id=${res.data.category_id}&limit=8`).then(r => {
          setRelatedProducts((r.data?.data || []).filter((p: any) => p.id !== id));
        }).catch(() => {});
      }
    }).catch(() => {}).finally(() => setLoading(false));
    loadReviews();
    loadComments();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    const cart = JSON.parse(localStorage.getItem('ha_cart') || '[]');
    const existing = cart.find((c: any) => c.id === product.id);
    if (existing) existing.quantity += quantity;
    else cart.push({ id: product.id, name: product.name, unit: product.unit, price: product.retail_price, quantity, image: product.images?.[0], category_name: product.category_name });
    localStorage.setItem('ha_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: product?.name, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Đã sao chép link sản phẩm!');
    }
  };

  const handleSubmitReview = async () => {
    if (!newReview.author_name.trim() || !newReview.text.trim()) return;
    setSubmittingReview(true);
    try {
      const user = getUser();
      await publicAPI.createReview(id as string, {
        author_name: newReview.author_name,
        author_id: user?.id || '',
        rating: newReview.rating,
        text: newReview.text,
      });
      setNewReview({ rating: 5, text: '', author_name: newReview.author_name });
      loadReviews();
    } catch (e: any) { alert(e.message || 'Có lỗi xảy ra'); }
    setSubmittingReview(false);
  };

  const handleLikeReview = async (rid: string) => {
    try {
      const res = await publicAPI.likeReview(rid);
      setReviews(reviews.map(r => r.id === rid ? { ...r, helpful: res.data?.helpful ?? r.helpful + 1 } : r));
    } catch {}
  };

  const handleSubmitComment = async () => {
    if (!commentName.trim() || !newComment.trim()) return;
    setSubmittingComment(true);
    try {
      const user = getUser();
      await publicAPI.createComment(id as string, {
        author_name: commentName,
        author_id: user?.id || '',
        text: newComment,
      });
      setNewComment('');
      loadComments();
    } catch (e: any) { alert(e.message || 'Có lỗi xảy ra'); }
    setSubmittingComment(false);
  };

  const handleReply = async (parentId: string) => {
    if (!replyText.trim()) return;
    setSubmittingComment(true);
    try {
      const user = getUser();
      await publicAPI.createComment(id as string, {
        author_name: commentName || user?.full_name || 'Khách hàng',
        author_id: user?.id || '',
        text: replyText,
        parent_id: parentId,
      });
      setReplyTo(null);
      setReplyText('');
      loadComments();
    } catch (e: any) { alert(e.message || 'Có lỗi xảy ra'); }
    setSubmittingComment(false);
  };

  const handleLikeComment = async (cid: string) => {
    try {
      const res = await publicAPI.likeComment(cid);
      const updateLikes = (list: any[]): any[] => list.map((c: any) => ({
        ...c,
        likes: c.id === cid ? (res.data?.likes ?? c.likes + 1) : c.likes,
        replies: c.replies ? updateLikes(c.replies) : [],
      }));
      setComments(updateLikes(comments));
    } catch {}
  };

  if (loading) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
      <Footer />
    </>
  );

  if (!product) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <Package className="w-16 h-16 text-gray-300" />
        <p className="text-gray-500 text-lg">Không tìm thấy sản phẩm</p>
        <Link href="/" className="text-blue-600 hover:underline flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Về trang chủ</Link>
      </div>
      <Footer />
    </>
  );

  const displayRating = avgRating > 0 ? avgRating.toFixed(1) : '0';

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <Link href="/" className="hover:text-blue-600">Trang chủ</Link>
            <span>/</span>
            {product.category_name && (
              <>
                <span className="text-gray-600">{product.category_name}</span>
                <span>/</span>
              </>
            )}
            <span className="text-gray-800 font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-12">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid md:grid-cols-2 gap-6 p-5 md:p-8">
              <div>
                <div className="aspect-square bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden">
                  {product.images?.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <Package className="w-32 h-32 text-gray-200" />
                  )}
                </div>
              </div>
              <div className="flex flex-col">
                {product.category_name && (
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full self-start mb-2">{product.category_name}</span>
                )}
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">{product.name}</h1>
                <div className="flex items-center gap-4 mb-4 flex-wrap">
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                    ))}
                    <span className="text-sm text-gray-500 ml-1">{displayRating} ({reviewTotal} đánh giá)</span>
                  </div>
                  <span className="text-gray-200">|</span>
                  <button onClick={() => { setLiked(!liked); setLikeCount(liked ? likeCount - 1 : likeCount + 1); }}
                    className={`flex items-center gap-1 text-sm transition-colors ${liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}>
                    <Heart className={`w-4 h-4 ${liked ? 'fill-red-500' : ''}`} /> {likeCount}
                  </button>
                  <button onClick={handleShare} className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 transition-colors">
                    <Share2 className="w-4 h-4" /> Chia sẻ
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">SKU: {product.sku} · Đơn vị: {product.unit}</p>
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 mb-4">
                  <div className="text-2xl font-bold text-blue-600">{fmt(product.retail_price)}</div>
                  {product.wholesale_price > 0 && product.wholesale_price !== product.retail_price && (
                    <p className="text-sm text-gray-500 mt-0.5">Giá sỉ: <span className="font-medium">{fmt(product.wholesale_price)}</span></p>
                  )}
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-gray-600">Số lượng:</span>
                  <div className="flex items-center border border-gray-200 rounded-lg">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50">-</button>
                    <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50">+</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5"><Shield className="w-4 h-4 text-green-500 flex-shrink-0" /> Chính hãng 100%</div>
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5"><Truck className="w-4 h-4 text-blue-500 flex-shrink-0" /> Giao hàng nhanh 2h</div>
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5"><Package className="w-4 h-4 text-purple-500 flex-shrink-0" /> Đổi trả trong 30 ngày</div>
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5"><Phone className="w-4 h-4 text-orange-500 flex-shrink-0" /> Tư vấn dược sĩ 24/7</div>
                </div>
                <button onClick={handleAddToCart} className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                  <ShoppingCart className="w-5 h-5" /> Thêm vào giỏ hàng
                </button>
                <a href="tel:19001234" className="mt-2 w-full py-2.5 border-2 border-blue-600 text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-sm">
                  <Phone className="w-4 h-4" /> Gọi tư vấn: 1900 1234
                </a>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-100">
              {[
                { key: 'desc', label: 'Mô tả sản phẩm' },
                { key: 'reviews', label: `Đánh giá (${reviewTotal})` },
                { key: 'comments', label: `Bình luận (${comments.length})` },
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
                  className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeTab === 'desc' && (
                <div>
                  {product.description ? (
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
                  ) : (
                    <p className="text-sm text-gray-400 italic">Chưa có mô tả chi tiết cho sản phẩm này.</p>
                  )}
                  {product.attributes && Object.keys(product.attributes).length > 0 && (
                    <div className="mt-4 border-t border-gray-100 pt-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Thông tin chi tiết</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(product.attributes).map(([k, v]) => (
                          <div key={k} className="flex text-sm">
                            <span className="text-gray-500 w-32 flex-shrink-0">{k}:</span>
                            <span className="text-gray-700 font-medium">{v as string}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  {/* Summary */}
                  <div className="flex items-center gap-6 mb-5 pb-5 border-b border-gray-100">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-900">{displayRating}</div>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`w-4 h-4 ${s <= Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{reviewTotal} đánh giá</p>
                    </div>
                    <div className="flex-1 space-y-1">
                      {[5,4,3,2,1].map(star => {
                        const count = reviews.filter((r: any) => r.rating === star).length;
                        const pct = reviewTotal > 0 ? (count / reviewTotal) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 text-xs">
                            <span className="w-3 text-gray-500">{star}</span>
                            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-4 text-gray-400">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Write review form */}
                  <div className="mb-5 pb-5 border-b border-gray-100">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Viết đánh giá của bạn</h4>
                    <div className="flex items-center gap-1 mb-2">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setNewReview({ ...newReview, rating: s })}>
                          <Star className={`w-6 h-6 cursor-pointer ${s <= newReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                        </button>
                      ))}
                    </div>
                    <input type="text" placeholder="Tên của bạn" value={newReview.author_name}
                      onChange={e => setNewReview({ ...newReview, author_name: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 mb-2" />
                    <textarea placeholder="Nhận xét của bạn về sản phẩm..." value={newReview.text}
                      onChange={e => setNewReview({ ...newReview, text: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 resize-none" rows={3} />
                    <button onClick={handleSubmitReview} disabled={submittingReview || !newReview.text.trim() || !newReview.author_name.trim()}
                      className="mt-2 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                      <Send className="w-3.5 h-3.5" /> {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                    </button>
                  </div>

                  {/* Reviews list */}
                  {reviews.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
                  ) : (
                    <>
                      {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review: any) => (
                        <div key={review.id} className="py-3 border-b border-gray-50 last:border-0">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-xs font-bold text-blue-600">{(review.author_name || 'K')[0]}</span>
                            </div>
                            <span className="text-sm font-medium text-gray-800">{review.author_name}</span>
                            <span className="text-xs text-gray-400">{timeAgo(review.created_at)}</span>
                          </div>
                          <div className="flex items-center gap-0.5 mb-1 ml-9">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                            ))}
                          </div>
                          <p className="text-sm text-gray-600 ml-9">{review.text}</p>
                          <button onClick={() => handleLikeReview(review.id)} className="ml-9 mt-1 text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3" /> Hữu ích ({review.helpful || 0})
                          </button>
                        </div>
                      ))}
                      {reviews.length > 3 && !showAllReviews && (
                        <button onClick={() => setShowAllReviews(true)} className="mt-3 text-sm text-blue-600 hover:underline flex items-center gap-1">
                          Xem tất cả đánh giá <ChevronDown className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              {activeTab === 'comments' && (
                <div>
                  {/* Add comment */}
                  <div className="flex gap-3 mb-5 pb-5 border-b border-gray-100">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      {!getUser() && (
                        <input type="text" placeholder="Tên của bạn" value={commentName}
                          onChange={e => setCommentName(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 mb-2" />
                      )}
                      <textarea value={newComment} onChange={e => setNewComment(e.target.value)}
                        placeholder="Viết bình luận..."
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 resize-none" rows={2} />
                      <button onClick={handleSubmitComment} disabled={submittingComment || !newComment.trim() || !commentName.trim()}
                        className="mt-1.5 px-4 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                        <Send className="w-3 h-3" /> {submittingComment ? 'Đang gửi...' : 'Gửi'}
                      </button>
                    </div>
                  </div>

                  {/* Comments list */}
                  {comments.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">Chưa có bình luận nào.</p>
                  ) : (
                    <div className="space-y-4">
                      {comments.map((comment: any) => (
                        <div key={comment.id}>
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-blue-600">{(comment.author_name || 'K')[0]}</span>
                            </div>
                            <div className="flex-1">
                              <div className="bg-gray-50 rounded-lg px-3 py-2">
                                <span className="text-sm font-medium text-gray-800">{comment.author_name}</span>
                                <p className="text-sm text-gray-600 mt-0.5">{comment.text}</p>
                              </div>
                              <div className="flex items-center gap-3 mt-1 ml-1">
                                <span className="text-xs text-gray-400">{timeAgo(comment.created_at)}</span>
                                <button onClick={() => handleLikeComment(comment.id)} className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-0.5">
                                  <ThumbsUp className="w-3 h-3" /> {comment.likes > 0 && comment.likes}
                                </button>
                                <button onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)} className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-0.5">
                                  <MessageCircle className="w-3 h-3" /> Trả lời
                                </button>
                              </div>

                              {replyTo === comment.id && (
                                <div className="flex gap-2 mt-2 ml-2">
                                  <textarea value={replyText} onChange={e => setReplyText(e.target.value)}
                                    placeholder="Viết trả lời..." autoFocus
                                    className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-400 resize-none" rows={1} />
                                  <button onClick={() => handleReply(comment.id)} disabled={submittingComment || !replyText.trim()}
                                    className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:opacity-50">
                                    Gửi
                                  </button>
                                </div>
                              )}

                              {comment.replies && comment.replies.length > 0 && (
                                <div className="mt-2 ml-2 pl-3 border-l-2 border-gray-100 space-y-2">
                                  {comment.replies.map((reply: any) => (
                                    <div key={reply.id} className="flex gap-2">
                                      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <span className="text-[10px] font-bold text-green-600">{(reply.author_name || 'K')[0]}</span>
                                      </div>
                                      <div className="flex-1">
                                        <div className="bg-gray-50 rounded-lg px-2.5 py-1.5">
                                          <span className="text-xs font-medium text-gray-800">{reply.author_name}</span>
                                          <p className="text-xs text-gray-600 mt-0.5">{reply.text}</p>
                                        </div>
                                        <div className="flex items-center gap-3 mt-0.5 ml-1">
                                          <span className="text-[10px] text-gray-400">{timeAgo(reply.created_at)}</span>
                                          <button onClick={() => handleLikeComment(reply.id)} className="text-[10px] text-gray-400 hover:text-blue-600 flex items-center gap-0.5">
                                            <ThumbsUp className="w-2.5 h-2.5" /> {reply.likes > 0 && reply.likes}
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Related products */}
          {relatedProducts.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Sản phẩm liên quan</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {relatedProducts.slice(0, 6).map((p: any) => (
                  <Link key={p.id} href={`/san-pham/${p.id}`} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all group flex flex-col">
                    <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                      {p.images?.length > 0 ? (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <Package className="w-10 h-10 text-gray-200" />
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col flex-1">
                      <p className="text-[12px] text-gray-800 line-clamp-2 min-h-[2rem] font-medium group-hover:text-blue-600 transition-colors">{p.name}</p>
                      <p className="text-sm font-bold text-blue-600 mt-1">{fmt(p.retail_price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
