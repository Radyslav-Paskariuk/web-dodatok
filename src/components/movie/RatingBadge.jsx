import { Star } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
  lg: 'text-base px-3 py-1.5',
};

export default function RatingBadge({ rating, size = 'md' }) {
  const value = parseFloat(rating) || 0;
  const color =
    value >= 8 ? 'text-green-400' : value >= 6 ? 'text-yellow-400' : 'text-orange-400';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold glass ${color} ${SIZE_CLASSES[size]}`}
    >
      <Star className="h-3 w-3 fill-current" />
      {value.toFixed(1)}
    </span>
  );
}
