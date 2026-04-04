import React, { useState } from 'react';
import { X, Loader } from 'lucide-react';
import { createBar } from '../services/barService';

export default function AddBarModal({ isOpen, onClose, onBarAdded }) {
  const [formData, setFormData] = useState({ name: '', address: '', city: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const geocodeAddress = async (address, city) => {
    try {
      setLoading(true);
      setError('');
      
      // Using Nominatim (OpenStreetMap) free geocoding API
      const query = `${address}, ${city}, France`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'GULP-App'
          }
        }
      );

      if (!response.ok) throw new Error('Geocoding API error');
      
      const results = await response.json();

      if (!results || results.length === 0) {
        setError('Adresse introuvable, soyez plus précis');
        return null;
      }

      return {
        lat: parseFloat(results[0].lat),
        lng: parseFloat(results[0].lon)
      };
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Erreur lors de la vérification de l\'adresse');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.address || !formData.city) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    const coords = await geocodeAddress(formData.address, formData.city);
    
    if (!coords) return;

    // Create new bar object
    const newBar = {
      name: formData.name,
      address: formData.address,
      city: formData.city,
      lat: coords.lat,
      lng: coords.lng,
      isPartner: false,
      offer: null
    };

    try {
      setLoading(true);
      const savedBar = await createBar(newBar);
      setSuccess('Bar ajouté avec succès !');
      onBarAdded(savedBar);
      setTimeout(() => {
        setFormData({ name: '', address: '', city: '' });
        setSuccess('');
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Error saving bar:', err);
      setError('Erreur lors de l\'ajout du bar');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-black border-2 border-[#CEFF00] rounded-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#CEFF00]">Ajouter un Bar</h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-[#CEFF00] transition"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Nom du Bar
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Le Ninkasi..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#CEFF00] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Adresse
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="267 Rue Marcel Mérieux"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#CEFF00] transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Ville
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="Lyon"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-[#CEFF00] transition"
            />
          </div>

          {error && (
            <div className="bg-red-900 bg-opacity-50 border border-red-600 rounded-lg px-4 py-3 text-red-200 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-900 bg-opacity-50 border border-green-600 rounded-lg px-4 py-3 text-green-200 text-sm">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#CEFF00] text-black font-bold py-3 rounded-lg hover:bg-[#BFEB00] transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin" />
                Vérification...
              </>
            ) : (
              'Ajouter le Bar'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
