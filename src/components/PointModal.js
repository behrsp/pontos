'use client';

import React from 'react';
import { X, Edit2, Trash2, Play } from 'lucide-react';

function getYouTubeId(url) {
  if (!url) return null;
  // Regex to match various YouTube URL formats (standard, short, share link, mobile, shorts)
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export default function PointModal({ isOpen, onClose, point, onEdit, onDelete }) {
  if (!isOpen || !point) return null;

  const youtubeId = getYouTubeId(point.youtube_url);

  const handleDeleteClick = () => {
    if (confirm(`Tem certeza que deseja excluir o ponto "${point.title}"?`)) {
      onDelete(point.id);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-category">{point.category}</span>
            <h3 className="modal-title">{point.title}</h3>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="point-detail-layout">
            <div className="lyrics-container">
              {point.lyrics}
            </div>

            {youtubeId && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Play size={16} color="var(--accent)" /> Vídeo / Áudio de Apoio
                </h4>
                <div className="video-container">
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId}`}
                    title={point.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button className="btn btn-danger" onClick={handleDeleteClick}>
            <Trash2 size={16} /> Excluir Ponto
          </button>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => onEdit(point)}>
              <Edit2 size={16} /> Editar
            </button>
            <button className="btn btn-primary" onClick={onClose}>
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
