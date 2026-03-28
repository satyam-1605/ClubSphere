import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useSubmitFeedback } from '../../hooks/useEvents';

const FeedbackForm = ({ registrationId, existingFeedback, onSubmitted }) => {
  const { submitFeedback, isLoading } = useSubmitFeedback();
  const [rating, setRating] = useState(existingFeedback?.rating || 0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState(existingFeedback?.comment || '');
  const [submitted, setSubmitted] = useState(!!existingFeedback);

  const handleSubmit = async () => {
    if (rating === 0 || !registrationId) return;
    const result = await submitFeedback(registrationId, { rating, comment });
    if (result.success) {
      setSubmitted(true);
      onSubmitted?.();
    }
  };

  if (submitted) {
    return (
      <div className="p-5 rounded-xl bg-blue-500/[0.05] border border-blue-500/20">
        <h4 className="text-sm font-semibold text-blue-400 mb-3">Your Feedback</h4>
        <div className="flex items-center gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={18}
              className={star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}
            />
          ))}
          <span className="ml-2 text-sm text-gray-400">{rating}/5</span>
        </div>
        {comment && <p className="text-sm text-gray-400">{comment}</p>}
      </div>
    );
  }

  return (
    <div className="p-5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
      <h4 className="text-sm font-semibold text-white mb-3">Rate this Event</h4>

      {/* Star rating */}
      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star
              size={24}
              className={`transition-colors ${
                star <= (hoveredRating || rating)
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-600 hover:text-gray-500'
              }`}
            />
          </button>
        ))}
        {rating > 0 && (
          <span className="ml-2 text-sm text-gray-400">{rating}/5</span>
        )}
      </div>

      {/* Comment */}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value.slice(0, 500))}
        placeholder="Share your experience... (optional)"
        rows={3}
        className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-white
          placeholder-gray-500 outline-none resize-none
          focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-all"
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-[11px] text-gray-600">{comment.length}/500</span>
        <button
          onClick={handleSubmit}
          disabled={rating === 0 || isLoading}
          className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 text-white
            hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </div>
    </div>
  );
};

export default FeedbackForm;
