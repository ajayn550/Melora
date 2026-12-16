import { useState } from 'react';
import { ImagePlus, Save, Upload } from 'lucide-react';
import FormField from './FormField';
import Button from '../common/Button';
import SmartImage from '../common/SmartImage';

const PRESET_GALLERY = [
  { label: 'Jewellery', url: '/images/cat-jewellery.jpg' },
  { label: 'Crochet', url: '/images/cat-crochet.jpg' },
  { label: 'Art Print', url: '/images/cat-art.jpg' },
  { label: 'Gift Box', url: '/images/cat-gifts.jpg' },
  { label: 'Apparel', url: '/images/cat-clothing.jpg' },
  { label: 'Home Decor', url: '/images/cat-decor.jpg' },
  { label: 'Crafts', url: '/images/cat-crafts.jpg' },
  { label: 'Bakery', url: '/images/cat-food.jpg' },
];

/**
 * Reusable Add/Edit Product form with validation and live image preview.
 */
export default function ProductForm({
  categories,
  initialProduct = null,
  onSubmit,
  onCancel = null,
}) {
  const [formData, setFormData] = useState({
    name: initialProduct?.name || '',
    description: initialProduct?.description || initialProduct?.shortDescription || '',
    categorySlug: initialProduct?.categorySlug || categories[0]?.slug || 'handmade-jewellery',
    price: initialProduct ? String(initialProduct.price) : '',
    stock: initialProduct ? String(initialProduct.stock) : '5',
    image: initialProduct?.image || '/images/cat-jewellery.jpg',
    isCustomizable: initialProduct ? Boolean(initialProduct.isCustomizable) : true,
    isAvailable: initialProduct ? initialProduct.isAvailable !== false : true,
    materials: initialProduct?.materials || '',
    turnaroundDays: initialProduct?.turnaroundDays || '3–4 days',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFilePreview = (e) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setFormData((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      nextErrors.name = 'Product name must be at least 3 characters.';
    }
    if (!formData.description.trim() || formData.description.trim().length < 15) {
      nextErrors.description = 'Provide a clear product description (15+ characters).';
    }
    if (!formData.price || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid price greater than ₹0.';
    }
    if (formData.stock === '' || Number(formData.stock) < 0) {
      nextErrors.stock = 'Stock quantity cannot be negative.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-8 shadow-soft space-y-6"
      noValidate
    >
      <h2 className="text-xl font-display font-semibold text-charcoal-900">
        {initialProduct ? `Edit Product — ${initialProduct.name}` : 'Add New Product'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField
          id="product-name"
          label="Product name"
          value={formData.name}
          onChange={(e) => {
            setFormData((p) => ({ ...p, name: e.target.value }));
            if (errors.name) setErrors((p) => ({ ...p, name: '' }));
          }}
          placeholder="e.g. Hand-Painted Ceramic Planter"
          error={errors.name}
          required
        />

        <div className="space-y-1.5">
          <label htmlFor="categorySlug" className="block text-sm font-medium text-charcoal-900">
            Category <span className="text-terracotta-600">*</span>
          </label>
          <select
            id="categorySlug"
            name="categorySlug"
            value={formData.categorySlug}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white focus:outline-none focus:border-terracotta-500"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className="block text-sm font-medium text-charcoal-900">
          Description <span className="text-terracotta-600">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe craftsmanship, size, materials, and ideal occasions..."
          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white focus:outline-none ${
            errors.description
              ? 'border-red-400 focus:border-red-500'
              : 'border-cream-300 focus:border-terracotta-500'
          }`}
        />
        {errors.description && (
          <p className="text-xs font-medium text-red-600">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <FormField
          id="price"
          label="Price (₹)"
          type="number"
          value={formData.price}
          onChange={(e) => {
            setFormData((p) => ({ ...p, price: e.target.value }));
            if (errors.price) setErrors((p) => ({ ...p, price: '' }));
          }}
          placeholder="499"
          error={errors.price}
          required
        />
        <FormField
          id="stock"
          label="Stock quantity"
          type="number"
          value={formData.stock}
          onChange={(e) => {
            setFormData((p) => ({ ...p, stock: e.target.value }));
            if (errors.stock) setErrors((p) => ({ ...p, stock: '' }));
          }}
          error={errors.stock}
          required
        />
        <FormField
          id="turnaroundDays"
          label="Crafting lead time"
          value={formData.turnaroundDays}
          onChange={(e) =>
            setFormData((p) => ({ ...p, turnaroundDays: e.target.value }))
          }
          placeholder="3–4 days"
        />
      </div>

      {/* Image Preview + Selection */}
      <div className="space-y-3">
        <span className="block text-sm font-medium text-charcoal-900">
          Product image preview
        </span>
        <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-cream-50 border border-cream-200">
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-white border border-cream-200 shrink-0 flex items-center justify-center">
            {formData.image ? (
              <SmartImage
                src={formData.image}
                alt="Product preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImagePlus className="w-6 h-6 text-charcoal-400" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-2.5 flex-1">
            <div className="flex flex-wrap gap-1.5">
              {PRESET_GALLERY.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, image: preset.url }))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    formData.image === preset.url
                      ? 'bg-terracotta-500 text-white border-terracotta-500'
                      : 'bg-white text-charcoal-700 border-cream-300 hover:bg-cream-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-terracotta-500" aria-hidden="true" />
              <span>Or upload image from device</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFilePreview}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Type & Availability Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-cream-200 bg-cream-50/70 cursor-pointer">
          <input
            type="checkbox"
            name="isCustomizable"
            checked={formData.isCustomizable}
            onChange={handleChange}
            className="w-4 h-4 accent-terracotta-500"
          />
          <span className="text-sm">
            <strong className="block text-charcoal-900">Customizable Piece</strong>
            <span className="text-xs text-charcoal-600">
              Allow buyers to send custom design requests
            </span>
          </span>
        </label>

        <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-cream-200 bg-cream-50/70 cursor-pointer">
          <input
            type="checkbox"
            name="isAvailable"
            checked={formData.isAvailable}
            onChange={handleChange}
            className="w-4 h-4 accent-terracotta-500"
          />
          <span className="text-sm">
            <strong className="block text-charcoal-900">Available in Storefront</strong>
            <span className="text-xs text-charcoal-600">
              Visible to buyers browsing the Marketplace
            </span>
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" size="lg">
          <Save className="w-4 h-4" aria-hidden="true" />
          {initialProduct ? 'Save Changes' : 'Publish Product'}
        </Button>
        {onCancel && (
          <Button variant="secondary" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
