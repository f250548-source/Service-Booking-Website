import { useEffect, useState } from 'react';
import axios from 'axios';
import Card from './ui/Card';

const API_URL = 'http://localhost:5000';

const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function FeedbackItem({ item }) {
    return (
        <div className="rounded-md border border-noir-border bg-noir-surfaceAlt/50 p-4">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="text-sm font-semibold text-text-primary">{item.customerName}</p>
                    <p className="text-xs text-text-secondary">{item.customerEmail}</p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                            key={i}
                            className={`h-3.5 w-3.5 ${i < item.rating ? 'text-electric fill-electric' : 'text-noir-border'}`}
                            viewBox="0 0 24 24"
                        >
                            <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                        </svg>
                    ))}
                </div>
            </div>
            <p className="mt-3 text-sm text-text-primary leading-relaxed">{item.comment}</p>
            <p className="mt-2 text-xs text-text-secondary">{formatDate(item.createdAt)}</p>
        </div>
    );
}

function SentimentColumn({ title, items, borderClass, headingClass, emptyMessage }) {
    return (
        <Card className={`${borderClass} p-5`}>
            <h3 className={`text-xs font-semibold uppercase tracking-widest ${headingClass}`}>
                {title}
                <span className="ml-2 text-text-secondary">({items.length})</span>
            </h3>
            <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
                {items.length === 0 ? (
                    <p className="text-sm text-text-secondary py-6 text-center">{emptyMessage}</p>
                ) : (
                    items.map((item) => <FeedbackItem key={item._id} item={item} />)
                )}
            </div>
        </Card>
    );
}

export default function FeedbackHub() {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/feedback`, authHeaders());
                setFeedback(Array.isArray(res.data?.data) ? res.data.data : []);
            } catch {
                setFeedback([]);
            } finally {
                setLoading(false);
            }
        };
        fetchFeedback();
    }, []);

    const positive = feedback.filter((f) => f.sentiment === 'positive');
    const negative = feedback.filter((f) => f.sentiment === 'negative');
    const neutral = feedback.filter((f) => f.sentiment === 'neutral');

    if (loading) {
        return (
            <div className="mb-8 grid gap-6 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse rounded-lg border border-noir-border bg-noir-surface p-6 h-48" />
                ))}
            </div>
        );
    }

    return (
        <div className="mb-8">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-text-secondary">
                Customer Feedback Intelligence
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
                <SentimentColumn
                    title="Positive Feedback"
                    items={positive}
                    borderClass="border-emerald-500/20"
                    headingClass="text-emerald-400"
                    emptyMessage="No positive feedback yet."
                />
                <SentimentColumn
                    title="Negative Feedback"
                    items={negative}
                    borderClass="border-red-500/20"
                    headingClass="text-red-400"
                    emptyMessage="No negative feedback yet."
                />
                <SentimentColumn
                    title="Neutral Feedback"
                    items={neutral}
                    borderClass="border-zinc-800"
                    headingClass="text-zinc-400"
                    emptyMessage="No neutral feedback yet."
                />
            </div>
        </div>
    );
}
