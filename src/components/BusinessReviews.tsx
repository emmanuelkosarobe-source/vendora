import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Star, MessageSquare, Trash2, Reply, CornerDownRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../features/auth/AuthContext';

interface Review {
  id: string;
  business_id: string;
  user_id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  owner_reply: string | null;
  owner_reply_at: string | null;
  created_at: string;
}

interface BusinessReviewsProps {
  businessId: string;
  ownerId?: string | null;
}

export function BusinessReviews({ businessId, ownerId }: BusinessReviewsProps) {
  const { user, profile } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Reply state
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const canReply = Boolean(
    user && (user.id === ownerId || profile?.role === 'admin')
  );

  const loadReviews = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });

    if (data) {
      const list = data as Review[];
      setReviews(list);
      if (user) {
        const mine = list.find((r) => r.user_id === user.id);
        if (mine) {
          setRating(mine.rating);
          setComment(mine.comment || '');
        }
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, [businessId, user?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    const reviewerName =
      profile?.full_name?.trim() ||
      user.email?.split('@')[0] ||
      'UniPort Student';

    const { error: upsertErr } = await supabase.from('reviews').upsert(
      {
        business_id: businessId,
        user_id: user.id,
        reviewer_name: reviewerName,
        rating,
        comment: comment.trim() || null,
      },
      { onConflict: 'business_id,user_id' }
    );

    if (upsertErr) {
      setError(upsertErr.message);
    } else {
      setSuccess('Your review has been saved!');
      await loadReviews();
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('reviews').delete().eq('id', id);
    setRating(5);
    setComment('');
    await loadReviews();
  };

  const handleSaveReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    setSavingReply(true);
    const { error: updErr } = await supabase
      .from('reviews')
      .update({
        owner_reply: replyText.trim(),
        owner_reply_at: new Date().toISOString(),
      })
      .eq('id', reviewId);

    setSavingReply(false);
    if (!updErr) {
      setReplyingTo(null);
      setReplyText('');
      await loadReviews();
    }
  };

  const handleDeleteReply = async (reviewId: string) => {
    await supabase
      .from('reviews')
      .update({ owner_reply: null, owner_reply_at: null })
      .eq('id', reviewId);
    await loadReviews();
  };

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const myReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-[#1D64EC]" />
          <h2 className="text-sm font-extrabold text-[#0A2540]">Customer Reviews</h2>
        </div>

        {avgRating && (
          <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{avgRating}</span>
            <span className="font-medium text-amber-700">
              ({reviews.length})
            </span>
          </div>
        )}
      </div>

      {/* Review Form */}
      {user ? (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5"
        >
          <p className="text-xs font-bold text-[#0A2540]">
            {myReview ? 'Update your review' : 'Leave a review'}
          </p>

          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0.5 cursor-pointer"
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <Star
                  className={`w-5 h-5 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-[11px] font-medium text-slate-600">
              {rating} / 5
            </span>
          </div>

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this business (optional)..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
          />

          {error && <p className="text-[11px] text-red-600 font-medium">{error}</p>}
          {success && <p className="text-[11px] text-emerald-700 font-medium">{success}</p>}

          <button
            type="submit"
            disabled={submitting}
            style={{ backgroundColor: '#1D64EC' }}
            className="hover:opacity-90 disabled:opacity-60 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs transition-opacity cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : myReview
                ? 'Update Review'
                : 'Post Review'}
          </button>
        </form>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-600">
            Have you bought from this business? Sign in to leave a rating.
          </p>
          <Link
            to="/auth"
            className="text-xs font-semibold text-[#1D64EC] hover:underline"
          >
            Sign in →
          </Link>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
      ) : reviews.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {reviews.map((rev) => {
            const isReplying = replyingTo === rev.id;
            return (
              <div key={rev.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#0A2540]">{rev.reviewer_name}</p>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3 h-3 ${
                            star <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="text-[10px] text-slate-400 ml-1.5">
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {canReply && !rev.owner_reply && !isReplying && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTo(rev.id);
                          setReplyText('');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D64EC] hover:bg-blue-50 px-2 py-1 rounded-lg cursor-pointer"
                      >
                        <Reply className="w-3 h-3" />
                        Reply
                      </button>
                    )}
                    {user?.id === rev.user_id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        title="Delete review"
                        className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                )}

                {/* Owner Reply Display */}
                {rev.owner_reply && !isReplying && (
                  <div className="ml-3 pl-3 border-l-2 border-[#1D64EC]/40 bg-blue-50/50 rounded-r-lg py-2 pr-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1D64EC] uppercase tracking-wide">
                        <CornerDownRight className="w-3 h-3" />
                        Business Reply
                      </span>
                      {canReply && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingTo(rev.id);
                              setReplyText(rev.owner_reply || '');
                            }}
                            className="text-[10px] font-semibold text-[#1D64EC] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReply(rev.id)}
                            className="text-[10px] font-semibold text-red-600 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{rev.owner_reply}</p>
                  </div>
                )}

                {/* Reply Input Box */}
                {isReplying && (
                  <div className="ml-3 space-y-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply to this customer..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1D64EC]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingReply}
                        onClick={() => handleSaveReply(rev.id)}
                        style={{ backgroundColor: '#1D64EC' }}
                        className="text-white text-[11px] font-semibold px-3 py-1 rounded-lg hover:opacity-90 cursor-pointer disabled:opacity-60"
                      >
                        {savingReply ? 'Saving...' : 'Save Reply'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyText('');
                        }}
                        className="text-[11px] font-semibold text-slate-500 hover:text-[#0A2540] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          No reviews yet. Be the first to rate this business!
        </p>
      )}
    </div>
  );
}
