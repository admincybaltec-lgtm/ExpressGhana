import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { type Product } from '../api/api';
import { ChevronLeft, ChevronRight, X, Minus, Plus, Package, Truck, Shield, Wrench, Zap, Droplets, Box, RotateCcw, CheckCircle, AlertCircle, Factory, Handshake, Ship, MapPin, Clock, BadgeCheck } from 'lucide-react';
import { supplierTypeLabel, countryName } from '../lib/trade';
import { formatCurrency } from '../lib/utils';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';

const CATEGORY_ICONS: Record<string, typeof Package> = {
  aviation_parts: Package,
  ground_equipment: Truck,
  safety_gear: Shield,
  tools: Wrench,
  electronics: Zap,
  fuel_oil: Droplets,
  consumables: Box,
  other: Package,
};

const CATEGORY_LABELS: Record<string, string> = {
  aviation_parts: 'Aviation Parts',
  ground_equipment: 'Ground Equipment',
  safety_gear: 'Safety Gear',
  tools: 'Tools',
  electronics: 'Electronics',
  fuel_oil: 'Fuel & Oil',
  consumables: 'Consumables',
  other: 'Other',
};

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [images, setImages] = useState<string[]>([]);

  const fetchProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data.product);
      if (res.data.product.images) {
        setImages(res.data.product.images.split(',').map(img => img.trim()).filter(Boolean));
      }
      setError('');
    } catch (err) {
      console.error('Failed to load product:', err);
      setError('Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleQuantityChange = (delta: number) => {
    if (!product) return;
    const newQty = quantity + delta;
    if (newQty >= product.min_order_quantity && newQty <= product.stock_quantity) {
      setQuantity(newQty);
    }
  };

  const handleImageChange = (index: number) => {
    setImageIndex(index);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Product not found</h2>
          <p className="text-gray-500 mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <Link to="/b2b-shop" className="btn-primary inline-block">Back to B2B Shop</Link>
        </div>
      </div>
    );
  }

  const Icon = CATEGORY_ICONS[product.category] || Package;
  const isOutOfStock = product.stock_quantity === 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 10;

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        title={product.name}
        subtitle={`${CATEGORY_LABELS[product.category] || product.category} • ${formatCurrency(product.price, product.currency)} / ${product.unit}`}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'B2B Shop', href: '/b2b-shop' },
          { label: product.name, href: '' },
        ]}
      />

      <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl pb-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="p-0 overflow-hidden">
            <div className="relative aspect-square bg-gray-100">
              {images.length > 0 ? (
                <>
                  <img
                    src={encodeURI(images[imageIndex])}
                    alt={`${product.name} - Image ${imageIndex + 1}`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setImageIndex((imageIndex - 1 + images.length) % images.length)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg hover:bg-white transition-colors"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-5 w-5 text-gray-700" />
                      </button>
                      <button
                        onClick={() => setImageIndex((imageIndex + 1) % images.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg hover:bg-white transition-colors"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-5 w-5 text-gray-700" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => handleImageChange(index)}
                            className={`h-2 w-2 rounded-full transition-all ${
                              index === imageIndex ? 'w-6 bg-white' : 'bg-white/50 hover:bg-white/80'
                            }`}
                            aria-label={`View image ${index + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Icon className="h-32 w-32 text-gray-300" />
                </div>
              )}
              <div className="absolute top-3 left-3">
                <Badge variant="secondary" className="text-sm">
                  <Icon className="h-4 w-4 mr-1" />
                  {CATEGORY_LABELS[product.category] || product.category}
                </Badge>
              </div>
              {isOutOfStock && (
                <div className="absolute top-3 right-3">
                  <Badge variant="danger" className="text-sm">
                    <X className="h-3 w-3 mr-1" />
                    Out of Stock
                  </Badge>
                </div>
              )}
              {isLowStock && !isOutOfStock && (
                <div className="absolute top-3 right-3">
                  <Badge variant="warning" className="text-sm">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Low Stock ({product.stock_quantity} left)
                  </Badge>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
                <p className="mt-1 text-sm text-gray-500">{CATEGORY_LABELS[product.category] || product.category}</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">{formatCurrency(product.price, product.currency)}</div>
                <div className="text-sm text-gray-500">/ {product.unit}</div>
              </div>
            </div>

            {product.description && (
              <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-6">{product.description}</p>
              </div>
            )}

            {product.specifications && (
              <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                <h3 className="font-semibold text-gray-900 mb-2">Specifications</h3>
                <p className="text-gray-600 leading-6 whitespace-pre-wrap">{product.specifications}</p>
              </div>
            )}

            <div className="mb-6 grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="text-2xl font-bold text-gray-900">{product.stock_quantity}</div>
                <div className="text-xs text-gray-500">Available Stock</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="text-2xl font-bold text-gray-900">{product.min_order_quantity}</div>
                <div className="text-xs text-gray-500">Min Order Qty</div>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <CheckCircle className={`h-6 w-6 mx-auto mb-1 ${product.status === 'active' ? 'text-emerald-500' : 'text-gray-400'}`} />
                <div className="text-xs text-gray-500 capitalize">{product.status}</div>
              </div>
            </div>

            <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Factory className="h-5 w-5 text-blue-700 shrink-0" />
                    {product.supplier_name || (product.country === 'CN' ? 'Verified Chinese supplier' : 'Verified supplier')}
                    {product.verified ? <BadgeCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-label="Verified supplier" /> : null}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>{supplierTypeLabel(product.supplier_type)}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{product.city ? `${product.city}, ` : ''}{countryName(product.country) || 'China'}</span>
                    {product.lead_time_days ? <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Lead time {product.lead_time_days} days</span> : null}
                  </p>
                </div>
                <Link
                  to={product.supplier_name ? `/b2b-shop/rfq?type=factory_meeting&supplierName=${encodeURIComponent(product.supplier_name)}&origin=${product.country || 'CN'}` : '/b2b-shop/suppliers'}
                  className="text-sm font-semibold text-blue-700 hover:underline shrink-0"
                >
                  Meet supplier
                </Link>
              </div>
            </div>

            <div className="mb-6">
              <label className="label">Quantity</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= product.min_order_quantity || isOutOfStock}
                    className="p-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-5 w-5" />
                  </button>
                  <input
                    type="number"
                    min={product.min_order_quantity}
                    max={product.stock_quantity}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || product.min_order_quantity;
                      if (val >= product.min_order_quantity && val <= product.stock_quantity) {
                        setQuantity(val);
                      }
                    }}
                    className="w-20 text-center border-x border-gray-300 bg-white focus:outline-none"
                    disabled={isOutOfStock}
                  />
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock_quantity || isOutOfStock}
                    className="p-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  Min: {product.min_order_quantity} {product.unit} • Available: {product.stock_quantity} {product.unit}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-gray-100 space-y-3">
              <div className="flex gap-3">
                <Link
                  to={`/b2b-shop/rfq?type=rfq&productId=${product.id}&productName=${encodeURIComponent(product.name)}&category=${encodeURIComponent(product.category)}&origin=${product.country || 'CN'}&quantity=${quantity}`}
                  className={`flex-1 inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 ${isOutOfStock ? 'pointer-events-none opacity-50' : ''}`}
                  aria-disabled={isOutOfStock}
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Request Quote ({quantity} {product.unit})
                </Link>
                <Link
                  to={`/b2b-shop/rfq?type=factory_meeting&productId=${product.id}&productName=${encodeURIComponent(product.name)}&supplierName=${encodeURIComponent(product.supplier_name || '')}&origin=${product.country || 'CN'}`}
                  className="flex-1 inline-flex items-center justify-center rounded-xl bg-white text-brand-700 border border-brand-600 px-6 py-3.5 text-sm font-semibold transition hover:bg-brand-50"
                >
                  <Handshake className="w-5 h-5 mr-2" />
                  Meet the {supplierTypeLabel(product.supplier_type).toLowerCase()}
                </Link>
              </div>
              <div className="flex gap-3">
                <Link
                  to={`/b2b-shop/rfq?type=logistics_quote&productId=${product.id}&productName=${encodeURIComponent(product.name)}&origin=${product.country || 'CN'}`}
                  className="flex-1 inline-flex items-center justify-center rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-brand-800"
                >
                  <Ship className="w-5 h-5 mr-2" />
                  Ship this to me
                </Link>
                <Link to="/contact" className="flex-1 inline-flex items-center justify-center rounded-xl bg-white text-gray-700 border border-gray-200 px-6 py-3.5 text-sm font-semibold transition hover:bg-gray-50">
                  <Truck className="w-5 h-5 mr-2" />
                  Contact Sales
                </Link>
              </div>
            </div>
          </Card>
        </div>

        <Card className="mt-8 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Related Products</h3>
          <RelatedProducts category={product.category} excludeId={product.id} />
        </Card>
      </div>
    </div>
  );
}

function RelatedProducts({ category, excludeId }: { category: string; excludeId: number }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products', { params: { category, limit: 4 } })
      .then(res => setProducts(res.data.products.filter((p: Product) => p.id !== excludeId)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, excludeId]);

  if (loading || products.length === 0) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {products.map((product) => {
        const Icon = CATEGORY_ICONS[product.category] || Package;
        return (
          <Link key={product.id} to={`/b2b-shop/${product.id}`} className="card-hover p-4 flex flex-col h-full">
            <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden mb-3">
              {product.images ? (
                <img src={product.images.split(',')[0]} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex h-full w-full items-center justify-center"><Icon className="h-12 w-12 text-gray-300" /></div>
              )}
            </div>
            <h4 className="font-semibold text-gray-900 line-clamp-1 mb-1">{product.name}</h4>
            <div className="flex items-baseline gap-1 text-sm">
              <span className="font-bold text-gray-900">{formatCurrency(product.price, product.currency)}</span>
              <span className="text-gray-500">/ {product.unit}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}