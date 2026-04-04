import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Search, Loader, MapPin } from 'lucide-react';
import { createBar } from '../services/barService';

export default function BarSearchModal({ isOpen, onClose, onBarAdded }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
    if (!isOpen) {
      setQuery('');
      setSuggestions([]);
      setError('');
      setSuccess('');
    }
  }, [isOpen]);

  // Debounced Nominatim search
  const searchNominatim = useCallback((searchQuery) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?` +
          `q=${encodeURIComponent(searchQuery)}&format=json&limit=6&addressdetails=1` +
          `&countrycodes=fr&extratags=1`,
          { headers: { 'User-Agent': 'GULP-App/1.0' } }
        );

        if (!response.ok) throw new Error('API error');
        const results = await response.json();

        const mapped = results.map((r) => ({
          displayName: r.display_name,
          name: r.name || r.address?.amenity || r.display_name.split(',')[0],
          address: [r.address?.road, r.address?.house_number].filter(Boolean).join(' ') || r.display_name.split(',')[0],
          city: r.address?.city || r.address?.town || r.address?.village || r.address?.municipality || '',
          postcode: r.address?.postcode || '',
          lat: parseFloat(r.lat),
          lng: parseFloat(r.lon),
          type: r.type,
          category: r.class,
        }));

        setSuggestions(mapped);
      } catch (err) {
        console.error('Nominatim search error:', err);
        setError('Erreur lors de la recherche');
      } finally {
        setLoading(false);
      }
    }, 300);
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    searchNominatim(value);
  };

  const handleSelectSuggestion = async (suggestion) => {
    const newBar = {
      name: suggestion.name,
      address: suggestion.address,
      city: suggestion.city,
      lat: suggestion.lat,
      lng: suggestion.lng,
      isPartner: false,
      offer: null,
    };

    try {
      setSaving(true);
      setError('');
      const savedBar = await createBar(newBar);
      setSuccess(`"${suggestion.name}" ajouté !`);
      onBarAdded(savedBar);
      setTimeout(() => {
        setQuery('');
        setSuggestions([]);
        setSuccess('');
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Error saving bar:', err);
      setError("Erreur lors de l'ajout du bar");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-16">
      <div className="bg-black border-2 border-[#CEFF00] rounded-2xl w-full max-w-md overflow-hidden shadow-[0_0_30px_rgba(206,255,0,0.15)]">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-zinc-800">
          <Search size={20} className="text-[#CEFF00] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="Rechercher un bar, une adresse, une ville..."
            className="flex-1 bg-transparent text-white placeholder-zinc-500 outline-none text-lg"
          />
          {loading && <Loader size={18} className="animate-spin text-[#CEFF00] shrink-0" />}
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition shrink-0">
            <X size={22} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {error && (
            <div className="px-4 py-3 text-red-400 text-sm border-b border-zinc-800">{error}</div>
          )}

          {success && (
            <div className="px-4 py-3 text-[#CEFF00] text-sm font-bold border-b border-zinc-800 bg-[#CEFF00]/10">
              ✓ {success}
            </div>
          )}

          {suggestions.length === 0 && query.length >= 3 && !loading && !success && (
            <div className="px-4 py-8 text-center text-zinc-500 text-sm">
              Aucun résultat pour "{query}"
            </div>
          )}

          {suggestions.length === 0 && query.length < 3 && !success && (
            <div className="px-4 py-8 text-center text-zinc-600 text-sm">
              Tapez au moins 3 caractères pour rechercher
            </div>
          )}

          {suggestions.map((s, i) => (
            <button
              key={`${s.lat}-${s.lng}-${i}`}
              onClick={() => handleSelectSuggestion(s)}
              disabled={saving}
              className="w-full text-left px-4 py-3 hover:bg-zinc-900 border-b border-zinc-800/50 transition disabled:opacity-50 group"
            >
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-[#CEFF00] mt-0.5 shrink-0 group-hover:scale-110 transition" />
                <div className="min-w-0">
                  <p className="text-white font-semibold truncate">{s.name}</p>
                  <p className="text-zinc-400 text-sm truncate">{s.address}{s.city ? `, ${s.city}` : ''}</p>
                  {s.postcode && <p className="text-zinc-600 text-xs">{s.postcode}</p>}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
