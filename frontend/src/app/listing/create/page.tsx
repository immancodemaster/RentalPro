'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { listingsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function CreateListingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authReady, setAuthReady] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    address: '',
    phone: '',
    listingType: 'RENT',
    propertyType: 'RESIDENTIAL',
    lat: '',
    lng: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      setAuthReady(true);
    }
  }, [isAuthenticated, router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        lat: formData.lat ? parseFloat(formData.lat) : undefined,
        lng: formData.lng ? parseFloat(formData.lng) : undefined,
      };

      await listingsApi.create(payload);
      router.push('/lister');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="section pt-8">
          <h1 className="text-4xl font-bold text-[#111827] mb-2">Add Listing</h1>
          <p className="text-[#6B7280]">Create a new rental or sale listing</p>
        </div>
      </div>

      <div className="section max-w-2xl">
        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
          {error && (
            <div className="alert-error">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="label">Property Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. 2 BHK Apartment in Koramangala"
              className="input-field"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your property in detail..."
              rows={4}
              className="textarea-field"
              required
            />
          </div>

          {/* Price */}
          <div>
            <label className="label">Price (₹/month)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="18000"
              className="input-field"
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className="label">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Koramangala, Bangalore"
              className="input-field"
              required
            />
          </div>

          {/* Address */}
          <div>
            <label className="label">Full Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Full address (shown after unlock)"
              rows={2}
              className="textarea-field"
            />
          </div>

          {/* Contact Info */}
          <div>
            <label className="label">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="98765 43210 (shown after unlock)"
              className="input-field"
            />
          </div>

          {/* Type Selects */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Listing Type</label>
              <select
                name="listingType"
                value={formData.listingType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="RENT">Rent</option>
                <option value="SALE">Sale</option>
              </select>
            </div>

            <div>
              <label className="label">Property Type</label>
              <select
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="RESIDENTIAL">Residential</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </div>
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Latitude (optional)</label>
              <input
                type="number"
                name="lat"
                value={formData.lat}
                onChange={handleChange}
                placeholder="12.9352"
                step="0.0001"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">Longitude (optional)</label>
              <input
                type="number"
                name="lng"
                value={formData.lng}
                onChange={handleChange}
                placeholder="77.6245"
                step="0.0001"
                className="input-field"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn btn-outline flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex-1"
            >
              {loading ? 'Creating...' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
