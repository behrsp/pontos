'use client';

import React, { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';

export default function PointForm({ isOpen, onClose, onSubmit, initialData, categories }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState(initialData?.category || categories[0] || '');
  const [lyrics, setLyrics] = useState(initialData?.lyrics || '');
  const [youtubeUrl, setYoutubeUrl] = useState(initialData?.youtube_url || '');
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsCompressing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Compress to JPEG with 0.7 quality to keep size small (~20KB)
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        setImageUrl(base64);
        setIsCompressing(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !category || !lyrics.trim()) {
      alert('Por favor, preencha os campos obrigatórios (Nome, Categoria e Letra).');
      return;
    }
    onSubmit({
      title: title.trim(),
      category,
      lyrics: lyrics.trim(),
      youtube_url: youtubeUrl.trim(),
      image_url: imageUrl,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-category">PONTOS DE UMBANDA</span>
            <h3 className="modal-title">
              {initialData ? 'Editar Ponto' : 'Novo Ponto de Umbanda'}
            </h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Nome do Ponto *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Ponto de Ogum Megê"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Linha / Categoria *</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Letra da Música *</label>
              <textarea
                className="form-textarea"
                placeholder="Digite ou cole a letra do ponto aqui..."
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Link do YouTube (Opcional)</label>
              <input
                type="url"
                className="form-input"
                placeholder="Ex: https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Foto / Capa (Opcional)</label>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden-input"
                accept="image/*"
                onChange={handleImageChange}
                id="point-image-upload"
              />
              
              {!imageUrl ? (
                <div 
                  className="upload-wrapper" 
                  onClick={() => fileInputRef.current.click()}
                >
                  <Upload size={24} className="upload-icon" />
                  <span className="upload-text">
                    {isCompressing ? 'Compactando foto...' : 'Clique para enviar uma foto de capa'}
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="upload-preview">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Capa" />
                    <button 
                      type="button" 
                      className="remove-upload-btn" 
                      onClick={handleRemoveImage}
                      title="Remover foto"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Capa carregada com sucesso
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={isCompressing}>
              {initialData ? 'Salvar Alterações' : 'Cadastrar Ponto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
