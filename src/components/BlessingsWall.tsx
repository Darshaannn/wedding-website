import { useState } from 'react';
import './BlessingsWall.css';

interface BlessingItem {
  id: string;
  author: string;
  relation: string;
  message: string;
  likes: number;
  liked?: boolean;
}

const INITIAL_BLESSINGS: BlessingItem[] = [
  {
    id: 'b1',
    author: 'Aaji & Ajoba',
    relation: 'Grandparents (Demo)',
    message:
      'May your home always be filled with warmth, laughter, and the timeless grace of togetherness. शुभम भवतु।',
    likes: 12,
  },
  {
    id: 'b2',
    author: 'Kaka & Kaku',
    relation: 'Family (Demo)',
    message:
      'Watching you both walk this winding road together is our greatest joy. Wishing you a lifetime of love.',
    likes: 9,
  },
  {
    id: 'b3',
    author: 'Rohan & Meera',
    relation: 'Close Friends (Demo)',
    message:
      'From college coffee dates to the mandap at Menavali—cannot wait to dance at your Sangeet!',
    likes: 15,
  },
  {
    id: 'b4',
    author: 'Mavshi & Kaka',
    relation: 'Family (Demo)',
    message:
      'May every step you take together be blessed with peace, prosperity, and endless smiles.',
    likes: 7,
  },
];

const STORAGE_KEY = 'wedding_blessings_wall_v1';
const MAX_CHARS = 160;

export function BlessingsWall() {
  const [blessings, setBlessings] = useState<BlessingItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BlessingItem[]) : INITIAL_BLESSINGS;
    } catch {
      return INITIAL_BLESSINGS;
    }
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showAllModal, setShowAllModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState<BlessingItem | null>(null);
  const [author, setAuthor] = useState('');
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
      'Your blessings are now part of our forever. तुमच्या शुभाशीर्वादांसाठी मनःपूर्वक धन्यवाद.',
    );
    window.setTimeout(() => setToast(''), 5000);
  };

  const featured = blessings.slice(0, 4);

  return (
    <section
      id="blessings-wall"
      aria-label="The Tree of Blessings"
      className="blessings-section"
    >
      <header className="blessings-header">
        <p className="blessings-marathi" lang="mr">
          आशीर्वादाचे वटवृक्ष
        </p>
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
            {isFormOpen ? 'Close' : 'Leave Your Blessings · तुमचे शुभाशीर्वाद'}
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
              placeholder="Write a personal blessing for Aarohi & Siddharth..."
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
