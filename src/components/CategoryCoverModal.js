'use client';

import React, { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';

export default function CategoryCoverModal({ isOpen, onClose, category, currentCover, onSave }) {
  const [imageUrl, setImageUrl] = useState(currentCover || '');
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

        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        setImageUrl(base64);
        setIsCompressing(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(category, imageUrl);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-category">ALTERAR CAPA DA LINHA</span>
            <h3 className="modal-title">{category}</h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Faça o upload de uma imagem para servir como &quot;capa de CD&quot; da linha {category}.
            </p>

            <div className="form-group">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden-input"
                accept="image/*"
                onChange={handleImageChange}
                id="category-image-upload"
              />
              
              {!imageUrl ? (
                <div 
                  className="upload-wrapper" 
                  onClick={() => fileInputRef.current.click()}
                >
                  <Upload size={24} className="upload-icon" />
                  <span className="upload-text">
                    {isCompressing ? 'Compactando...' : 'Clique para enviar uma foto'}
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="upload-preview" style={{ width: '150px', height: '150px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Visualização da capa da categoria" />
                    <button 
                      type="button" 
                      className="remove-upload-btn" 
                      onClick={handleRemoveImage}
                      title="Remover capa"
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
              Salvar Capa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
