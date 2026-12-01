import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageSquare, Pencil, Trash2, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../../hooks/useAuth";
import reviewService from "../../services/reviewService";
import { getErrorMessage } from "../../utils/errorHandler";
import {
  BREWLY_EASE,
  fadeScaleCard,
  panelFade,
  staggerContainer,
} from "../../utils/motionVariants";
import StarRating from "../common/StarRating";
import MagneticButton from "../common/MagneticButton";
import ShimmerSkeleton from "../common/ShimmerSkeleton";

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ReviewSection({
  placeId,
  reviews,
  loading,
  error,
  onReviewsChange,
}) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const currentUserId = user?.id || user?._id || null;
  const userReview = reviews.find(
    (rev) => (rev.userId?._id || rev.userId) === currentUserId
  );

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function handleCreateSubmit(event) {
    event.preventDefault();
    const trimmed = comment.trim();

    if (!trimmed) {
      setFormError("Please write a brief comment about your experience.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      await reviewService.addReview({
        placeId,
        rating,
        comment: trimmed,
      });
      setComment("");
      setRating(5);
      await onReviewsChange?.();
    } catch (err) {
      setFormError(getErrorMessage(err, "Unable to submit your review."));
    } finally {
      setSubmitting(false);
    }
  }

  function startEditing(review) {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setFormError("");
  }

  function cancelEditing() {
    setEditingId(null);
    setFormError("");
  }

  async function handleUpdateSubmit(reviewId) {
    const trimmed = editComment.trim();
    if (!trimmed) {
      setFormError("Review comment cannot be empty.");
      return;
    }

    try {
      setSavingEdit(true);
      setFormError("");
      await reviewService.updateReview(reviewId, {
        rating: editRating,
        comment: trimmed,
      });
      setEditingId(null);
      await onReviewsChange?.();
    } catch (err) {
      setFormError(getErrorMessage(err, "Unable to update your review."));
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(reviewId) {
    try {
      setDeletingId(reviewId);
      setFormError("");
      await reviewService.deleteReview(reviewId);
      await onReviewsChange?.();
    } catch (err) {
      setFormError(getErrorMessage(err, "Unable to delete your review."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Write Review Box */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.35, ease: BREWLY_EASE }}
        className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-5 sm:p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] m-0">
            Community Reviews
          </h3>
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#6d4282] dark:text-[#e4c6f2]">
            {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
          </span>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-xl bg-[#fff8f5] dark:bg-[#1a110d] border border-[#efe2dc] dark:border-[#34221b] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#5e4438] dark:text-[#c7afa3] m-0">
              Sign in to share your own review and rating for this cafe.
            </p>
            <Link
              to="/login"
              state={{ from: location }}
              className="px-4 py-2 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Login to Review
            </Link>
          </div>
        ) : userReview ? (
          <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] m-0">
            You have already shared a review for this cafe. You can edit or delete it
            below.
          </p>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-[#492515] dark:text-[#f2dfd6]">
                Your Rating:
              </span>
              <StarRating value={rating} onChange={setRating} size={22} />
            </div>

            <div>
              <label htmlFor="review-comment" className="sr-only">
                Write your review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what you loved about the coffee, ambiance, or seating..."
                className="w-full rounded-xl bg-[#fffaf8] dark:bg-[#2a1c17] border border-[#e7dad4] dark:border-[#493229] px-3.5 py-2.5 text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468] outline-none focus:border-[#a66bc0] focus:ring-2 focus:ring-[#ead8f0] dark:focus:ring-[#4c3059] transition-all"
              />
            </div>

            {formError && (
              <p className="text-xs sm:text-sm text-[#9e3328] dark:text-[#f09589] m-0">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#8b7368] dark:text-[#9c8276]">
                {comment.length}/1000 characters
              </span>
              <MagneticButton
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {submitting ? "Posting..." : "Post Review"}
              </MagneticButton>
            </div>
          </form>
        )}

        {userReview && formError && (
          <p className="mt-2 text-xs sm:text-sm text-[#9e3328] dark:text-[#f09589] m-0">
            {formError}
          </p>
        )}
      </motion.div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-5 space-y-2.5"
            >
              <ShimmerSkeleton className="h-4 w-36 rounded" />
              <ShimmerSkeleton className="h-3.5 w-full rounded" />
              <ShimmerSkeleton className="h-3.5 w-2/3 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-5 text-sm text-[#8d3326] dark:text-[#f09589]">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: BREWLY_EASE }}
          className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-8 text-center"
        >
          <MessageSquare
            size={28}
            className="mx-auto text-[#a66bc0] dark:text-[#d2a3e8] mb-2"
            strokeWidth={1.6}
          />
          <p className="font-display text-lg font-bold text-[#492515] dark:text-[#f7ece6] mb-1">
            No reviews yet
          </p>
          <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] m-0">
            Be the first BREWLY member to review this spot.
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={staggerContainer(0.07, 0.02)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="space-y-3.5"
        >
          <AnimatePresence mode="popLayout">
            {reviews.map((review) => {
              const authorName = review.userId?.name || "BREWLY Member";
              const authorId = review.userId?._id || review.userId;
              const isOwner = Boolean(currentUserId && authorId === currentUserId);
              const isEditing = editingId === review._id;

              return (
                <motion.article
                  layout
                  variants={fadeScaleCard}
                  exit="exit"
                  key={review._id}
                  className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-5 shadow-[0_4px_14px_rgba(73,37,21,0.04)] hover:shadow-[0_8px_22px_rgba(73,37,21,0.08)] transition-shadow"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#ead8f0] dark:bg-[#3a2644] text-[#492515] dark:text-[#f2e4f7] flex items-center justify-center shrink-0">
                        <UserRound size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#492515] dark:text-[#f7ece6] m-0">
                          {authorName}
                          {isOwner && (
                            <span className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#6d4282] dark:text-[#e4c6f2]">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#8b7368] dark:text-[#9c8276] m-0">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {!isEditing && (
                        <StarRating value={review.rating} readOnly size={15} />
                      )}

                      {isOwner && !isEditing && (
                        <div className="flex items-center gap-1.5">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => startEditing(review)}
                            aria-label="Edit your review"
                            className="p-1.5 rounded-full text-[#743d23] dark:text-[#e2aa8e] hover:bg-[#f5eae4] dark:hover:bg-[#31201a] transition-colors"
                          >
                            <Pencil size={15} />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleDelete(review._id)}
                            disabled={deletingId === review._id}
                            aria-label="Delete your review"
                            className="p-1.5 rounded-full text-[#9e3328] dark:text-[#f09589] hover:bg-[#fdf0ee] dark:hover:bg-[#3a1f1c] transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {isEditing ? (
                      <motion.div
                        key="edit-mode"
                        variants={panelFade}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="mt-3.5 space-y-3"
                      >
                        <StarRating
                          value={editRating}
                          onChange={setEditRating}
                          size={20}
                        />
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          className="w-full rounded-xl bg-[#fffaf8] dark:bg-[#2a1c17] border border-[#e7dad4] dark:border-[#493229] px-3.5 py-2.5 text-sm text-[#3b2116] dark:text-[#f7ece6] outline-none focus:border-[#a66bc0]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="px-4 py-1.5 rounded-full border border-[#e7dad4] dark:border-[#493229] text-xs font-semibold text-[#5a443b] dark:text-[#d7c2b7] hover:bg-[#f7eee9] dark:hover:bg-[#31201a]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateSubmit(review._id)}
                            disabled={savingEdit}
                            className="px-4 py-1.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] text-white text-xs font-semibold disabled:opacity-60"
                          >
                            {savingEdit ? "Saving..." : "Save Changes"}
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.p
                        key="read-mode"
                        variants={panelFade}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="mt-3 text-sm leading-relaxed text-[#4a3730] dark:text-[#dfc9be] m-0 whitespace-pre-line"
                      >
                        {review.comment}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
