import { useState } from 'react';
import { getInitialGuestName } from '../utils/guestName';
import './BlessingsWall.css';

interface BlessingItem {
  id: string;
  author: string;
  relation: string;
  message: string;
  likes: number;
  liked?: boolean;
  isSample?: boolean;
}

const SAMPLE_BLESSINGS: BlessingItem[] = [
  {
    id: 'sample-1',
    author: 'Chacha & Chachi',
    relation: 'Family',
    message: 'Wishing you both a lifetime of happiness and togetherness.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-2',
    author: 'Mama & Mami',
    relation: 'Family',
    message: 'May your journey be filled with endless love and laughter.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-3',
    author: 'Bua & Fufaji',
    relation: 'Family',
    message: 'Wishing you a beautiful beginning and a lifetime of cherished memories.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-4',
    author: 'Mausa & Mausi',
    relation: 'Family',
    message: 'May your love grow stronger with every passing day.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-5',
    author: 'Dada & Dadi',
    relation: 'Grandparents',
    message: 'Our blessings are always with you both.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-6',
    author: 'Nana & Nani',
    relation: 'Grandparents',
    message: 'May your home always be filled with love and happiness.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-7',
    author: 'Uncle & Aunty',
    relation: 'Family',
    message: 'Wishing you a wonderful married life.',
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-8',
    author: 'Cousins',
    relation: 'Family',
    message: "Here's to endless adventures, laughter and beautiful memories together.",
    likes: 0,
    isSample: true,
  },
  {
    id: 'sample-9',
    author: 'Friends',
    relation: 'Friends',
    message: 'Cheers to your forever!',
    likes: 0,
    isSample: true,
  },
];

const STORAGE_KEY = 'wedding_blessings_wall_v1';
const MAX_CHARS = 160;

export function BlessingsWall() {
  const [blessings, setBlessings] = useState<BlessingItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BlessingItem[]) : [];
    } catch {
      return [];
    }
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showAllModal, setShowAllModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState<BlessingItem | null>(null);
  const [author, setAuthor] = useState(() => getInitialGuestName());
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');

  const persist = (next: BlessingItem[]) => {
    setBlessings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    persist(
      blessings.map((b) =>
        b.id === id
          ? {
              ...b,
              liked: !b.liked,
              likes: b.liked ? b.likes - 1 : b.likes + 1,
            }
          : b,
      ),
    );
  };

  const handleAddBlessing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    const newItem: BlessingItem = {
      id: `b-${Date.now()}`,
      author: author.trim(),
      relation: relation.trim() || 'Well-wisher',
      message: message.trim().slice(0, MAX_CHARS),
      likes: 1,
      liked: true,
    };

    persist([newItem, ...blessings]);
    setAuthor('');
    setRelation('');
    setMessage('');
    setIsFormOpen(false);
      setToast(
        'Your blessings are now part of our forever. धन्यवाद्।',
      );
    window.setTimeout(() => setToast(''), 5000);
  };

  const featured = [...blessings, ...SAMPLE_BLESSINGS].slice(0, 10);

  return (
    <section
      id="blessings-wall"
      aria-label="The Tree of Blessings"
      className="blessings-section"
    >
        <header className="blessings-header">
          <h2 className="blessings-heading">The Tree of Blessings</h2>
          <p className="blessings-subheading">
            Rooted in love. Growing with your blessings.
          </p>
        </header>

      <div className="wishing-tree-stage">
        <img
          src="/assets/blessings/banyan-tree.webp"
          alt="Maharashtrian Banyan Tree of Blessings"
          loading="lazy"
          decoding="async"
          className="wishing-tree-img"
        />

        <div className="blessings-mobile-grid">
          {featured.map((item, idx) => (
            <article
              key={item.id}
              className={`blessing-card blessing-card--${idx}`}
              onClick={() => setSelectedNote(item)}
            >
              <p className="blessing-quote">“{item.message}”</p>
              <div className="blessing-footer">
                <p className="blessing-author">{item.author}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="blessing-cta-wrap">
        <div className="blessing-cta-row">
          <button
            type="button"
            className="blessing-open-btn"
            onClick={() => setIsFormOpen((o) => !o)}
            aria-expanded={isFormOpen}
          >
            {isFormOpen ? 'Close' : 'Leave Your Blessings'}
          </button>
          {blessings.length > 4 && (
            <button
              type="button"
              className="blessing-secondary-btn"
              onClick={() => setShowAllModal(true)}
            >
              Read All Blessings ({blessings.length})
            </button>
          )}
        </div>

        {toast && (
          <p className="blessing-toast" role="status">
            {toast}
          </p>
        )}

        {isFormOpen && (
          <form className="blessing-form-card" onSubmit={handleAddBlessing}>
            <div className="blessing-form-row">
              <input
                type="text"
                className="blessing-input"
                placeholder="Your Name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
              <input
                type="text"
                className="blessing-input"
                placeholder="Relationship (Optional)"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
              />
            </div>
            <textarea
              rows={3}
              maxLength={MAX_CHARS}
              className="blessing-textarea"
              placeholder="Write a personal blessing for Shivya & Pranav..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <p className="blessing-char-count">
              {MAX_CHARS - message.length} characters remaining
            </p>
            <button type="submit" className="blessing-submit-btn">
              Add My Blessing
            </button>
          </form>
        )}
      </div>

      {/* Expanded Blessing Reader Modal */}
      {selectedNote && (
        <div
          className="blessing-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedNote(null)}
        >
          <div className="blessing-modal-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="blessing-modal-close"
              onClick={() => setSelectedNote(null)}
              aria-label="Close blessing"
            >
              ×
            </button>
            <p className="blessing-quote" style={{ fontSize: '1.35rem', marginTop: '0.5rem' }}>
              “{selectedNote.message}”
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <div>
                <p className="blessing-author">{selectedNote.author}</p>
                <p className="blessing-relation">{selectedNote.relation}</p>
              </div>
              <button
                type="button"
                className={`blessing-heart-btn ${selectedNote.liked ? 'is-liked' : ''}`}
                onClick={(e) => {
                  toggleLike(e, selectedNote.id);
                  setSelectedNote((prev) =>
                    prev ? { ...prev, liked: !prev.liked, likes: prev.liked ? prev.likes - 1 : prev.likes + 1 } : null,
                  );
                }}
              >
                ♥ {selectedNote.likes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Read All Blessings Gallery Modal */}
      {showAllModal && (
        <div
          className="blessing-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAllModal(false)}
        >
          <div className="blessing-modal-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="blessing-modal-close"
              onClick={() => setShowAllModal(false)}
              aria-label="Close all blessings"
            >
              ×
            </button>
            <h3 style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.8rem', marginBottom: '1.25rem' }}>
              All Blessings ({blessings.length})
            </h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {blessings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    borderBottom: '1px solid rgba(195, 160, 100, 0.35)',
                    paddingBottom: '0.85rem',
                  }}
                >
                  <p className="blessing-quote" style={{ marginBottom: '0.4rem' }}>
                    “{b.message}”
                  </p>
                  <p className="blessing-author">
                    {b.author} · <span className="blessing-relation">{b.relation}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
