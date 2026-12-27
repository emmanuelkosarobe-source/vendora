import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Star, MessageSquare, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../features/auth/AuthContext';

interface Review {
  id: string;
  business_id: string;
  user_id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

interface BusinessReviewsProps {
  businessId: string;
}

export function BusinessReviews({ businessId }: BusinessReviewsProps) {
  const { user, profile } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const myReview = user ? reviews.find((r) => r.user_id === user.id) : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-Findora-blue" />
          <h2 className="text-xl font-bold text-Findora-navy">Customer Reviews</h2>
        </div>

        {avgRating && (
          <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-full text-sm font-bold">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{avgRating}</span>
            <span className="font-medium text-amber-700">
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      {/* Review Form */}
      {user ? (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
        >
          <p className="text-sm font-semibold text-Findora-navy">
            {myReview ? 'Update your review' : 'Leave a review'}
          </p>

          <div className="flex items-center gap-1">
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
                  className={`w-6 h-6 transition-colors ${
                    star <= (hoverRating || rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-medium text-slate-600">
              {rating} / 5
            </span>
          </div>

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this business (optional)..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-Findora-blue"
          />

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
          {success && <p className="text-xs text-emerald-700 font-medium">{success}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-Findora-blue hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : myReview
                ? 'Update Review'
                : 'Post Review'}
          </button>
        </form>
      ) : (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Have you bought from this business? Sign in to leave a rating.
          </p>
          <Link
            to="/auth"
            className="text-sm font-semibold text-Findora-blue hover:underline"
          >
            Sign in →
          </Link>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
      ) : reviews.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {reviews.map((rev) => (
            <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-Findora-navy">{rev.reviewer_name}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-slate-400 ml-1.5">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {user?.id === rev.user_id && (
                  <button
                    onClick={() => handleDelete(rev.id)}
                    title="Delete review"
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {rev.comment && (
                <p className="text-sm text-slate-600 mt-2">{rev.comment}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          No reviews yet. Be the first to rate this business!
        </p>
      )}
    </div>
  );
}
