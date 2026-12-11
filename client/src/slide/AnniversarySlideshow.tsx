import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniversary-01.jpg', title: '7 Years Connecting Ghana', text: 'Since 2017 — Trusted by Thousands' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-02.jpg', title: '7 Years of Verified Excellence', text: 'Every Provider Vetted, Every Job Protected' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-03.jpg', title: '7 Years Empowering Professionals', text: '1,000+ Providers Growing with Us' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-04.jpg', title: '7 Years of Seamless Booking', text: 'Book in Minutes, Track in Real-Time' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-05.jpg', title: '7 Years Nationwide Coverage', text: 'Accra, Kumasi, Takoradi, Tamale & Beyond' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-06.jpg', title: '7 Years of Secure Payments', text: 'MoMo, Bank Transfer, Escrow Protection' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-07.jpg', title: '7 Years of Memories', text: 'Celebrating Our Journey Together' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-08.jpg', title: '7 Years of Growth', text: 'Expanding Horizons Across Ghana' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-09.jpg', title: '7 Years of Trust', text: 'Built on Reliability and Care' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-10.jpg', title: '7 Years of Innovation', text: 'Always Improving, Always Evolving' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-11.jpg', title: '7 Years in Motion', text: 'Watch Our Journey' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-12.jpg', title: 'Happy 2nd Birthday!', text: 'January 2nd — Our Little Star Turns 2!' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-13.jpg', title: 'Birthday Memories', text: 'Celebrating Two Years of Joy' },
  { img: 'https://res.cloudinary.com/vouoy59f/image/upload/slides/anniv-14.jpg', title: '7 Years — And Just Getting Started', text: '50,000+ Bookings. Join the Journey.' },
];

export default function AnniversarySlideshow() {
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!open || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, [open, paused]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-blue-700"
      >
        Anniversary
      </button>
    );
  }

  const s = slides[index];
  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 overflow-hidden rounded-xl bg-white shadow-2xl">
      <div className="relative">
        <img src={s.img} alt={s.title} className="h-44 w-full object-cover object-top" />
        <button onClick={() => setOpen(false)} className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-black">
          <X size={16} />
        </button>
      </div>
      <div className="p-3">
        <p className="text-xs text-gray-500">7 Years of Trusted Service — Slide {index + 1} of {slides.length}</p>
        <h3 className="mt-1 text-sm font-bold text-gray-900">{s.title}</h3>
        <p className="mt-1 text-xs text-gray-600">{s.text}</p>
        <div className="mt-3 flex items-center justify-between">
          <button onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)} className="rounded p-1 hover:bg-gray-100">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setPaused((p) => !p)} className="text-xs font-medium text-blue-600 hover:underline">
            {paused ? 'Play' : 'Pause'}
          </button>
          <button onClick={() => setIndex((i) => (i + 1) % slides.length)} className="rounded p-1 hover:bg-gray-100">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
