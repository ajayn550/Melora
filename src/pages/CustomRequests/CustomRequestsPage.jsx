import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Lock, Sparkles, Upload } from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { productService } from '../../services/productService';
import { customRequestService } from '../../services/customRequestService';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import FormField from '../../components/forms/FormField';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import SmartImage from '../../components/common/SmartImage';
import AuthAlert from '../../components/forms/AuthAlert';

export default function CustomRequestsPage() {
  const [searchParams] = useSearchParams();
  const { isAuthenticated, loginAsDemoRole } = useAuth();
  const { showToast } = useDemoStore();

  const [sellers, setSellers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [formData, setFormData] = useState({
    sellerId: searchParams.get('sellerId') || '',
    productId: searchParams.get('productId') || '',
    title: '',
    designDescription: '',
    quantity: '1',
    budget: '600',
    preferredDate: '',
    referenceImage: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([sellerService.getAllSellers(), productService.getAllProducts()])
      .then(([sellerList, productList]) => {
        if (!active) return;
        const customSellers = sellerList.filter((s) => s.customOrdersAvailable);
        setSellers(customSellers);
        setAllProducts(productList);

        const targetProd = productList.find(
          (p) => p.id === searchParams.get('productId')
        );
        const resolvedSellerId =
          searchParams.get('sellerId') ||
          targetProd?.sellerId ||
          customSellers[0]?.id ||
          '';

        setFormData((prev) => ({
          ...prev,
          sellerId: prev.sellerId || resolvedSellerId,
          productId: targetProd?.id || prev.productId,
          title:
            prev.title ||
            (targetProd ? `Custom ${targetProd.name}` : ''),
          budget: targetProd ? String(targetProd.price) : prev.budget,
          referenceImage: targetProd?.image || prev.referenceImage,
        }));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [searchParams]);

  const sellerProducts = allProducts.filter(
    (p) => p.sellerId === formData.sellerId && p.isCustomizable
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'sellerId' ? { productId: '' } : {}),
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      showToast('Please select an image smaller than 1 MB', 'info');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, referenceImage: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!isAuthenticated) {
      setApiError('Please sign in first so your custom request is saved to MongoDB.');
      return;
    }

    const nextErrors = {};
    if (!formData.sellerId) nextErrors.sellerId = 'Select a maker studio.';
    if (!formData.title.trim()) nextErrors.title = 'Enter a brief title for your custom piece.';
    if (!formData.designDescription.trim() || formData.designDescription.trim().length < 15) {
      nextErrors.designDescription =
        'Describe colors, sizing, or engraving details (at least 15 chars).';
    }
    if (!formData.quantity || Number(formData.quantity) < 1) {
      nextErrors.quantity = 'Enter a quantity of at least 1.';
    }
    if (!formData.budget || Number(formData.budget) < 50) {
      nextErrors.budget = 'Enter an approximate budget (₹50+).';
    }
    if (!formData.preferredDate) {
      nextErrors.preferredDate = 'Select a preferred delivery date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const chosenProduct = allProducts.find((p) => p.id === formData.productId);

    setSubmitting(true);
    const res = await customRequestService.createRequest({
      ...formData,
      productName: chosenProduct?.name || 'Bespoke Custom Creation',
    });
    setSubmitting(false);

    if (!res.ok) {
      setApiError(res.error);
      return;
    }

    setSubmittedRequest(res.request);
    showToast(`Custom request ${res.request.requestCode} saved!`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <div className="bg-gradient-to-r from-peach-100 via-cream-100 to-cream-50 border border-terracotta-200/70 rounded-3xl p-6 sm:p-9 space-y-4">
        <Badge tone="terracotta">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Signature MELORA Feature
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-display font-semibold text-charcoal-900">
          Customized Product Requests
        </h1>
        <p className="text-sm sm:text-base text-charcoal-700 max-w-2xl leading-relaxed">
          Want a personalized color palette, custom calligraphy, bulk club gift
          kits, or bespoke sizing? Send your brief directly to an emerging creator.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-white/90 rounded-2xl p-4 border border-cream-200">
            <p className="text-xs font-bold text-terracotta-600">1. Submit Brief</p>
            <p className="text-xs text-charcoal-600 mt-1">
              Share design notes, quantity, target date &amp; reference photo.
            </p>
          </div>
          <div className="bg-white/90 rounded-2xl p-4 border border-cream-200">
            <p className="text-xs font-bold text-terracotta-600">2. Receive Seller Quote</p>
            <p className="text-xs text-charcoal-600 mt-1">
              The maker reviews your request and proposes price &amp; timeline.
            </p>
          </div>
          <div className="bg-white/90 rounded-2xl p-4 border border-cream-200">
            <p className="text-xs font-bold text-terracotta-600">3. Confirm &amp; Craft</p>
            <p className="text-xs text-charcoal-600 mt-1">
              Review the seller&apos;s proposal in your Buyer Dashboard and confirm.
            </p>
          </div>
        </div>
      </div>

      {submittedRequest ? (
        <div className="max-w-2xl mx-auto bg-white border border-cream-200 rounded-3xl p-8 shadow-soft text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-sage-100 text-sage-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-display font-semibold text-charcoal-900">
            Custom Request Sent ({submittedRequest.requestCode})
          </h2>
          <p className="text-sm text-charcoal-600 leading-relaxed">
            Your request for <strong>{submittedRequest.title}</strong> has been
            saved to MongoDB for <strong>{submittedRequest.sellerName}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/buyer-dashboard?tab=requests"
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600"
            >
              View in Buyer Dashboard
            </Link>
            <button
              type="button"
              onClick={() => setSubmittedRequest(null)}
              className="px-5 py-2.5 rounded-xl border border-cream-300 text-sm font-semibold text-charcoal-800 hover:bg-cream-100"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-cream-200 rounded-3xl p-6 sm:p-9 shadow-soft space-y-6"
          noValidate
        >
          <h2 className="text-xl font-display font-semibold text-charcoal-900">
            Tell the Maker What You Need
          </h2>

          {!isAuthenticated && (
            <div className="p-4 rounded-2xl bg-cream-100 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-2 text-charcoal-800 font-medium">
                <Lock className="w-4 h-4 text-terracotta-600 shrink-0" aria-hidden="true" />
                Sign in to submit and track custom requests in MongoDB.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await loginAsDemoRole('buyer');
                    if (res.ok) showToast('Signed in as Demo Buyer');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-terracotta-500 text-cream-50 font-semibold"
                >
                  Quick Demo Buyer
                </button>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl border border-cream-300 bg-white font-semibold"
                >
                  Sign In
                </Link>
              </div>
            </div>
          )}

          {apiError && <AuthAlert type="error" message={apiError} />}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="sellerId" className="block text-sm font-medium text-charcoal-900">
                Select Creator / Studio <span className="text-terracotta-600">*</span>
              </label>
              <select
                id="sellerId"
                name="sellerId"
                value={formData.sellerId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white focus:outline-none focus:border-terracotta-500"
              >
                {sellers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.businessName} ({s.name})
                  </option>
                ))}
              </select>
              {errors.sellerId && (
                <p className="text-xs text-red-600 font-medium">{errors.sellerId}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="productId" className="block text-sm font-medium text-charcoal-900">
                Base Product Reference <span className="text-xs text-charcoal-400">(Optional)</span>
              </label>
              <select
                id="productId"
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 text-sm bg-white focus:outline-none focus:border-terracotta-500"
              >
                <option value="">General custom creation</option>
                {sellerProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FormField
            id="title"
            label="Customization title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Custom Sage Green Crochet Tote with Initials"
            error={errors.title}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="designDescription"
              className="block text-sm font-medium text-charcoal-900"
            >
              Preferred design &amp; customization details{' '}
              <span className="text-terracotta-600">*</span>
            </label>
            <textarea
              id="designDescription"
              name="designDescription"
              rows={4}
              value={formData.designDescription}
              onChange={handleChange}
              placeholder="Describe colors, text/names to include, dimensions, packaging preferences..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white focus:outline-none ${
                errors.designDescription
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-cream-300 focus:border-terracotta-500'
              }`}
            />
            {errors.designDescription && (
              <p className="text-xs text-red-600 font-medium">
                {errors.designDescription}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              id="quantity"
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={handleChange}
              error={errors.quantity}
              required
            />
            <FormField
              id="budget"
              label="Approximate budget (₹)"
              type="number"
              value={formData.budget}
              onChange={handleChange}
              error={errors.budget}
              required
            />
            <FormField
              id="preferredDate"
              label="Preferred delivery date"
              type="date"
              value={formData.preferredDate}
              onChange={handleChange}
              error={errors.preferredDate}
              required
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-charcoal-900">
              Reference image <span className="text-xs text-charcoal-400">(Optional)</span>
            </span>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-cream-50 border border-dashed border-cream-300">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-cream-200 flex items-center justify-center shrink-0">
                {formData.referenceImage ? (
                  <SmartImage
                    src={formData.referenceImage}
                    alt="Reference preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlus className="w-6 h-6 text-charcoal-400" aria-hidden="true" />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-terracotta-500" aria-hidden="true" />
                  <span>Upload Reference Sketch / Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                <p className="text-[11px] text-charcoal-400">
                  Max 1 MB preview image saved with your custom request.
                </p>
              </div>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'Submitting...' : 'Submit Customization Request'}
          </Button>
        </form>
      )}
    </div>
  );
}
