import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ContentCard from './ContentCard';

const ContentRow = ({ title, items, loading }) => {
  const [scrollX, setScrollX] = useState(0);
  const rowRef = useRef(null);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth : clientWidth;
      rowRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (loading) {
    return (
      <div className="py-8">
        <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
        <div className="flex space-x-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex-none w-64">
              <div className="aspect-[2/3] rounded-2xl bg-glass-blue/30 animate-pulse" />
              <div className="mt-4 h-4 bg-glass-blue/30 rounded animate-pulse" />
              <div className="mt-2 h-3 bg-glass-blue/30 rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!items?.length) return null;

  return (
    <div className="py-8 relative group/row">
      <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
      
      <div className="relative">
        <button
          onClick={() => handleScroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 p-2 glass rounded-full opacity-0 group-hover/row:opacity-100 transition-opacity disabled:opacity-0"
          disabled={scrollX === 0}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={() => handleScroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 p-2 glass rounded-full opacity-0 group-hover/row:opacity-100 transition-opacity"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div
          ref={rowRef}
          onScroll={(e) => setScrollX(e.target.scrollLeft)}
          className="flex space-x-4 overflow-x-scroll scrollbar-hide scroll-smooth pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((item, index) => (
            <div key={item._id} className="flex-none w-48 sm:w-56 md:w-64">
              <ContentCard content={item} index={index} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContentRow;