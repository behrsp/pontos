/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Music, 
  Edit3, 
  FolderOpen, 
  Compass, 
  Flame, 
  Heart,
  Volume2
} from 'lucide-react';

import PointForm from '@/components/PointForm';
import PointModal from '@/components/PointModal';
import CategoryCoverModal from '@/components/CategoryCoverModal';

const CATEGORIES = [
  "Pretos Velhos",
  "Erês",
  "Oxossi",
  "Caboclos",
  "Oxum",
  "Ogum",
  "Yemanjá",
  "Oxalá",
  "Obaluaê",
  "Xangô",
  "Exú e PomboGira",
  "Malandros",
  "Boiadeiros",
  "Iansâ",
  "Nanã",
  "Ciganos",
  "Defumação"
];

// Beautiful thematic gradients for each Umbanda line if no custom cover is uploaded
const DEFAULT_GRADIENTS = {
  "Pretos Velhos": "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
  "Erês": "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
  "Oxossi": "linear-gradient(135deg, #15803d 0%, #166534 100%)",
  "Caboclos": "linear-gradient(135deg, #047857 0%, #064e3b 100%)",
  "Oxum": "linear-gradient(135deg, #eab308 0%, #a16207 100%)",
  "Ogum": "linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%)",
  "Yemanjá": "linear-gradient(135deg, #0ea5e9 0%, #1d4ed8 100%)",
  "Oxalá": "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)", // Grayish silver for readability
  "Obaluaê": "linear-gradient(135deg, #451a03 0%, #1c0c05 100%)",
  "Xangô": "linear-gradient(135deg, #7c2d12 0%, #451a03 100%)",
  "Exú e PomboGira": "linear-gradient(135deg, #7f1d1d 0%, #000000 100%)",
  "Malandros": "linear-gradient(135deg, #b91c1c 0%, #cbd5e1 100%)",
  "Boiadeiros": "linear-gradient(135deg, #78350f 0%, #451a03 100%)",
  "Iansâ": "linear-gradient(135deg, #ea580c 0%, #9a3412 100%)",
  "Nanã": "linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)",
  "Ciganos": "linear-gradient(135deg, #db2777 0%, #4f46e5 100%)",
  "Defumação": "linear-gradient(135deg, #4b5563 0%, #1f2937 100%)"
};

export default function Home() {
  const [points, setPoints] = useState([]);
  const [categoryCovers, setCategoryCovers] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  
  const [editingPoint, setEditingPoint] = useState(null);
  const [readingPoint, setReadingPoint] = useState(null);
  const [selectedCategoryCover, setSelectedCategoryCover] = useState(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Fetch points and category covers
  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch points
      const pointsRes = await fetch('/api/pontos');
      const pointsData = await pointsRes.json();
      setPoints(Array.isArray(pointsData) ? pointsData : []);

      // Fetch category covers
      const coversRes = await fetch('/api/categories');
      const coversData = await coversRes.json();
      const coversMap = {};
      if (Array.isArray(coversData)) {
        coversData.forEach(c => {
          coversMap[c.category] = c.image_url;
        });
      }
      setCategoryCovers(coversMap);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (isFormOpen || isReaderOpen || isCoverModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFormOpen, isReaderOpen, isCoverModalOpen]);

  // Handle Point Form submit (Add or Edit)
  const handleFormSubmit = async (formData) => {
    try {
      if (editingPoint) {
        // Edit existing point
        const res = await fetch(`/api/pontos/${editingPoint.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const updated = await res.json();
        
        // Update states
        setPoints(points.map(p => p.id === updated.id ? updated : p));
        if (readingPoint && readingPoint.id === updated.id) {
          setReadingPoint(updated);
        }
      } else {
        // Create new point
        const res = await fetch('/api/pontos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const created = await res.json();
        setPoints([created, ...points]);
      }
      
      setIsFormOpen(false);
      setEditingPoint(null);
    } catch (error) {
      console.error('Error saving point:', error);
      alert('Erro ao salvar o ponto. Tente novamente.');
    }
  };

  // Handle delete point
  const handleDeletePoint = async (id) => {
    try {
      await fetch(`/api/pontos/${id}`, { method: 'DELETE' });
      setPoints(points.filter(p => p.id !== id));
      setIsReaderOpen(false);
      setReadingPoint(null);
    } catch (error) {
      console.error('Error deleting point:', error);
      alert('Erro ao excluir o ponto.');
    }
  };

  // Handle Category Cover update
  const handleSaveCategoryCover = async (category, image_url) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, image_url }),
      });
      const data = await res.json();
      
      setCategoryCovers({
        ...categoryCovers,
        [category]: data.image_url
      });
      
      setIsCoverModalOpen(false);
      setSelectedCategoryCover(null);
    } catch (error) {
      console.error('Error saving category cover:', error);
      alert('Erro ao salvar a capa da categoria.');
    }
  };

  const handleEditPointTrigger = (point) => {
    setEditingPoint(point);
    setIsReaderOpen(false); // Close reader
    setIsFormOpen(true);   // Open form
  };

  const handleCategoryClick = (category) => {
    if (activeCategory === category) {
      setActiveCategory(null); // Clear filter
    } else {
      setActiveCategory(category);
    }
  };

  const handleOpenCoverModal = (e, category) => {
    e.stopPropagation(); // Avoid triggering category selection
    setSelectedCategoryCover(category);
    setIsCoverModalOpen(true);
  };

  // Client-side quick filter
  const filteredPoints = points.filter(point => {
    const matchesCategory = activeCategory ? point.category === activeCategory : true;
    
    const query = searchTerm.toLowerCase().trim();
    if (!query) return matchesCategory;

    // Word coincidence search in title and lyrics
    const matchesSearch = 
      point.title.toLowerCase().includes(query) || 
      point.lyrics.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="app-container">
      {/* Header section with brand and search */}
      <header className="app-header">
        <div className="brand-section">
          <Music className="brand-icon" size={32} />
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Tenda de Pontos
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Estudos e Cantos de Umbanda
            </p>
          </div>
        </div>

        <div className="search-section">
          <div className="search-icon-wrapper">
            <Search size={18} />
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Pesquisar ponto ou letra..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button 
          className="btn btn-primary" 
          onClick={() => { setEditingPoint(null); setIsFormOpen(true); }}
          style={{ paddingLeft: '1.5rem', paddingRight: '1.5rem' }}
        >
          <Plus size={18} /> Novo Ponto
        </button>
      </header>

      {/* Horizontal Scrollable Categories (Linhas) */}
      <section className="categories-container">
        <h2 className="section-title">
          <Compass size={18} /> Linhas de Trabalho
        </h2>
        
        <div className="categories-scroll">
          {/* Card to show all */}
          <div 
            className={`category-card ${activeCategory === null ? 'active' : ''}`}
            onClick={() => setActiveCategory(null)}
          >
            <div className="cd-case" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
              <div className="cd-cover-placeholder">
                <FolderOpen size={36} />
                <span>Todas</span>
              </div>
            </div>
            <span className="category-name">Todas as Linhas</span>
          </div>

          {/* Dynamic categories */}
          {CATEGORIES.map((cat) => {
            const customCover = categoryCovers[cat];
            const bgGradient = DEFAULT_GRADIENTS[cat] || 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
            const isActive = activeCategory === cat;

            return (
              <div 
                key={cat} 
                className={`category-card ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                <div 
                  className="cd-case" 
                  style={{ background: customCover ? 'none' : bgGradient }}
                >
                  {customCover ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={customCover} alt={cat} className="cd-cover-img" />
                  ) : (
                    <div className="cd-cover-placeholder">
                      <Music size={28} />
                      <span style={{ fontSize: '0.65rem', color: cat === 'Oxalá' ? '#0f172a' : 'inherit' }}>
                        {cat}
                      </span>
                    </div>
                  )}
                  {/* CD Cover Action Button */}
                  <div 
                    className="cover-edit-overlay"
                    onClick={(e) => handleOpenCoverModal(e, cat)}
                    title="Alterar capa da linha"
                  >
                    <Edit3 size={18} />
                  </div>
                </div>
                <span className="category-name">{cat}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Points List Section */}
      <section className="points-section">
        <div className="section-header">
          <h2 className="section-title">
            <Flame size={18} /> 
            {activeCategory ? `Pontos de ${activeCategory}` : 'Todos os Pontos Cadastrados'} 
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'none', marginLeft: '0.5rem', fontWeight: 500 }}>
              ({filteredPoints.length})
            </span>
          </h2>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }} />
            <p>Carregando pontos de Umbanda...</p>
            <style jsx>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : filteredPoints.length > 0 ? (
          <div className="points-grid">
            {filteredPoints.map((point) => {
              // Priority for point image, fallback to category image, then default category icon
              const pointImage = point.image_url || categoryCovers[point.category];

              return (
                <div 
                  key={point.id} 
                  className="point-card glass"
                  onClick={() => { setReadingPoint(point); setIsReaderOpen(true); }}
                >
                  {pointImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={pointImage} alt={point.title} className="point-card-img" />
                  ) : (
                    <div className="point-card-placeholder">
                      <Music size={20} />
                    </div>
                  )}
                  <div className="point-card-info">
                    <span className="point-card-category">{point.category}</span>
                    <h3 className="point-card-title">{point.title}</h3>
                    <p className="point-card-snippet">{point.lyrics}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <Volume2 size={40} className="empty-state-icon" />
            <h3>Nenhum ponto encontrado</h3>
            <p style={{ maxWidth: '400px' }}>
              {searchTerm 
                ? `Nenhum ponto corresponde à pesquisa "${searchTerm}". Tente pesquisar por outras palavras.`
                : activeCategory 
                  ? `Ainda não existem pontos cadastrados na linha ${activeCategory}.`
                  : 'Seja o primeiro a cadastrar um ponto de Umbanda!'
              }
            </p>
            <button 
              className="btn btn-secondary" 
              onClick={() => { setEditingPoint(null); setIsFormOpen(true); }}
              style={{ marginTop: '0.5rem' }}
            >
              <Plus size={16} /> Cadastrar Ponto
            </button>
          </div>
        )}
      </section>

      {/* Floating button on mobile for quick access */}
      <button 
        className="btn btn-primary mobile-fab"
        onClick={() => { setEditingPoint(null); setIsFormOpen(true); }}
        style={{ borderRadius: '50%', width: '56px', height: '56px', padding: 0 }}
        aria-label="Novo Ponto"
      >
        <Plus size={24} />
      </button>

      {/* Point form Modal (Create & Edit) */}
      <PointForm
        key={editingPoint ? `edit-${editingPoint.id}` : (isFormOpen ? 'new-open' : 'closed')}
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingPoint(null); }}
        onSubmit={handleFormSubmit}
        initialData={editingPoint}
        categories={CATEGORIES}
      />

      {/* Reading Modal */}
      <PointModal
        isOpen={isReaderOpen}
        onClose={() => { setIsReaderOpen(false); setReadingPoint(null); }}
        point={readingPoint}
        onEdit={handleEditPointTrigger}
        onDelete={handleDeletePoint}
      />

      {/* Category Custom Cover Upload Modal */}
      <CategoryCoverModal
        key={selectedCategoryCover ? `cover-${selectedCategoryCover}` : 'cover-none'}
        isOpen={isCoverModalOpen}
        onClose={() => { setIsCoverModalOpen(false); setSelectedCategoryCover(null); }}
        category={selectedCategoryCover}
        currentCover={selectedCategoryCover ? categoryCovers[selectedCategoryCover] : ''}
        onSave={handleSaveCategoryCover}
      />
    </main>
  );
}
