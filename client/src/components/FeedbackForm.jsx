import { useState } from 'react';
import axios from 'axios';
import Button from './ui/Button';
import Card from './ui/Card';
import { Label, Textarea } from './ui/Input';

const API_URL = 'http://localhost:5000';

const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

function StarRating({ value, onChange }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => onChange(star)}
                    className="p-1 transition-transform hover:scale-110 focus:outline-none"
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                    <svg
                        className={`h-8 w-8 transition-colors ${
                            star <= value
                                ? 'text-electric fill-electric'
                                : 'text-noir-border fill-noir-surfaceAlt'
                        }`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                        />
                    </svg>
                </button>
            ))}
        </div>
    );
}

export default function FeedbackForm() {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (rating < 1) {
            setError('Please select a star rating.');
            return;
        }

        if (!comment.trim()) {
            setError('Please share your feedback in the comment field.');
            return;
        }

        setLoading(true);
        try {
            await axios.post(
                `${API_URL}/api/feedback`,
                { rating, comment: comment.trim() },
                authHeaders()
            );
            setSuccess('Thank you! Your feedback has been submitted.');
            setRating(0);
            setComment('');
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            const message = err?.response?.data?.message || 'Failed to submit feedback. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="border-gold/20">
            <h2 className="text-sm font-heading font-semibold uppercase tracking-widest text-gold-light">
                Share Your Experience
            </h2>
            <p className="mt-2 text-sm text-text-secondary">
                Tell us how your booking experience went. Your feedback helps us improve.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                    <Label>Your Rating</Label>
                    <StarRating value={rating} onChange={setRating} />
                </div>

                <div>
                    <Label htmlFor="feedback-comment">Your Feedback</Label>
                    <Textarea
                        id="feedback-comment"
                        rows={4}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you enjoy? What could we do better?"
                        className="focus:border-electric focus:ring-electric/50"
                    />
                </div>

                {error && (
                    <div className="rounded-lg border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-sm text-status-cancelled">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-medium text-gold-light">
                        {success}
                    </div>
                )}

                <Button type="submit" variant="electric" size="lg" disabled={loading}>
                    {loading ? 'Submitting...' : 'Submit Feedback'}
                </Button>
            </form>
        </Card>
    );
}
