import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { type Product, type ProductCategory } from '../api/api';
import { Search, ChevronRight, Package, Truck, Shield, Wrench, Zap, Droplets, Box, Globe, Star, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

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

const ALL_CATEGORIES = [
  'Agriculture & Food','Apparel & Accessories','Arts & Crafts','Auto, Motorcycle Parts & Accessories',
  'Bags, Cases & Boxes','Chemicals','Computer Products','Construction & Decoration','Consumer Electronics',
  'Electrical & Electronics','Furniture','Health & Medicine','Industrial Equipment & Components',
  'Instruments & Meters','Light Industry & Daily Use','Lights & Lighting','Manufacturing & Processing Machinery',
  'Metallurgy, Mineral & Energy','Office Supplies','Packaging & Printing','Security & Protection','Service',
  'Sporting Goods & Recreation','Textile','Tools & Hardware','Toys','Transportation'
];

// in component, replace categories usage:
// render ALL_CATEGORIES grid

import { SEO } from '../components/SEO';

export function B2BShop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [filters, setFilters] = useState({ category: '', search: '', minPrice: '', maxPrice: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      setCategories(res.data.categories);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchProducts = async (overrides?: { category?: string; search?: string; minPrice?: string; maxPrice?: string; page?: number }) => {
    setLoading(true);
    try {
      const cat = overrides?.category ?? filters.category;
      const sch = overrides?.search ?? filters.search;
      const minP = overrides?.minPrice ?? filters.minPrice;
      const maxP = overrides?.maxPrice ?? filters.maxPrice;
      const pg = overrides?.page ?? filters.page;
      const params: Record<string, string> = {};
      if (cat) params.category = cat;
      if (sch) params.search = sch;
      if (minP) params.minPrice = minP;
      if (maxP) params.maxPrice = maxP;
      params.page = String(pg);
      params.limit = '20';
      const res = await api.get('/products', { params });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
      setError('');
    } catch (err) {
      console.error('Failed to load products:', err);
      setProducts([]);
      setError('We could not load products. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);
    fetchProducts({ category: newFilters.category, search: newFilters.search, minPrice: newFilters.minPrice, maxPrice: newFilters.maxPrice, page: 1 });
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
    fetchProducts({ page });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, search, page: 1 }));
    fetchProducts({ search, page: 1 });
  };

  return (
    <>
      <SEO title="B2B Marketplace | Express Ghana" description="Source products from verified suppliers across all industries." />
      <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url(/images/b2b.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">GO SMART SOURCING</h1>
            <p className="text-xl text-blue-100 mb-8">B2B Platform Made Easy — Find reliable suppliers and source quality products for your business.</p>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products, suppliers, categories..."
                  className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <Button type="submit" className="py-4 px-8 text-base">Search</Button>
              <Link to="/b2b-shop/rfq" className="py-4 px-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-medium text-center transition-colors">
                Post RFQ
              </Link>
            </form>
            <div className="flex flex-wrap gap-6 text-sm text-blue-100">
              <span className="flex items-center gap-2"><Globe className="h-4 w-4" /> 220+ countries & regions</span>
              <span className="flex items-center gap-2"><Package className="h-4 w-4" /> 110M+ products</span>
              <span className="flex items-center gap-2"><Star className="h-4 w-4" /> 2.5M+ suppliers</span>
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto max-w-7xl px-4 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Vast business offerings', desc: 'Grow your business with millions of products and expert suppliers.', icon: TrendingUp },
            { title: 'All-in-one trade solution', desc: 'Easy steps from finding products to starting orders online.', icon: Package },
            { title: 'Secured Trading Service', desc: 'Protected from payment until delivery, making global trade simple and safe.', icon: Shield },
          ].map((v) => (
            <Card key={v.title} className="p-6 flex gap-4 items-start shadow-lg">
              <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <v.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{v.title}</h3>
                <p className="text-sm text-gray-600">{v.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Discover a vast array of offerings</h2>
          <Link to="/b2b-shop" className="text-blue-600 font-medium flex items-center gap-1 hover:underline">View all <ChevronRight className="h-4 w-4" /></Link>
        </div>
        <div className="max-w-md">
          <label className="label">Browse by category</label>
          <select
            className="input"
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            <option value="">All categories</option>
            {ALL_CATEGORIES.map((name) => (
              <option key={name} value={name.toLowerCase().replace(/[, &]/g, '_').replace(/ /g, '_').replace(/_+/g, '_')}>{name}</option>
            ))}
          </select>
        </div>
      </section>

      {/* Filter + Products */}
      <section className="mx-auto w-[calc(100%-2rem)] max-w-7xl pb-16">
        <Card className="mb-8 p-0">
          <div className="p-6">
            <form onSubmit={(e) => { e.preventDefault(); fetchProducts(); }} className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
              <div className="space-y-2 sm:col-span-2">
                <label className="label">Search Products</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input type="text" className="input pl-10" placeholder="Search by name or description" value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="label">Category</label>
                <select className="input" value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)}>
                  <option value="">All categories</option>
                  {(categories.length ? categories : ALL_CATEGORIES.map(c => ({ value: c.toLowerCase().replace(/[, &]/g, '_').replace(/ /g, '_').replace(/_+/g, '_'), label: c, count: 0 }))).map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}{cat.count ? ` (${cat.count})` : ''}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="label">Min Price</label>
                <input type="number" className="input" placeholder="Min" value={filters.minPrice} onChange={(e) => handleFilterChange('minPrice', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="label">Max Price</label>
                <input type="number" className="input" placeholder="Max" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} />
              </div>
              <Button type="submit" className="w-full"><Search className="w-4 h-4 mr-2" /> Filter</Button>
            </form>
          </div>
        </Card>

        {error && <div role="alert" className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}

        {loading ? (
          <div className="flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div></div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 max-w-sm mb-6">Try adjusting your search criteria or browse all categories.</p>
            <Button variant="secondary" onClick={() => setFilters({ category: '', search: '', minPrice: '', maxPrice: '', page: 1 })}>Clear filters</Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => {
                const Icon = CATEGORY_ICONS[product.category] || Package;
  return (
                  <Card key={product.id} className="card-hover overflow-hidden flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      {product.images ? (
                        <img src={encodeURI(product.images.split(',')[0])} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center"><Icon className="h-16 w-16 text-gray-300" /></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3">
                        <Badge variant="secondary" className="text-xs"><Icon className="h-3 w-3 mr-1" />{CATEGORY_LABELS[product.category] || product.category}</Badge>
                      </div>
                      <div className="absolute bottom-3 right-3">
                        <Badge variant={product.stock_quantity > 0 ? 'success' : 'danger'} className="text-xs">{product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}</Badge>
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{product.description || 'No description available'}</p>
                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-2xl font-bold text-gray-900">{formatCurrency(product.price, product.currency)}</span>
                        <span className="text-sm text-gray-500">/ {product.unit}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                        <span>Min order: {product.min_order_quantity} {product.unit}</span>
                        <span>Stock: {product.stock_quantity} {product.unit}</span>
                      </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 bg-gray-50">
                      <Link to={`/b2b-shop/${product.id}`} className="w-full py-3 bg-brand-600 text-white rounded-xl font-medium text-center hover:bg-brand-700 transition-colors block active:scale-95">View Details</Link>
                    </div>
                  </Card>
                );
              })}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button variant="secondary" disabled={pagination.page === 1} onClick={() => handlePageChange(pagination.page - 1)}><ChevronRight className="w-4 h-4 rotate-180" /></Button>
                <span className="px-4 text-sm font-medium text-gray-700">Page {pagination.page} of {pagination.totalPages}</span>
                <Button variant="secondary" disabled={pagination.page === pagination.totalPages} onClick={() => handlePageChange(pagination.page + 1)}><ChevronRight className="w-4 h-4" /></Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* RFQ CTA */}
      <section className="bg-blue-50 border-y border-blue-100">
        <div className="mx-auto max-w-7xl px-4 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Post your sourcing request</h2>
            <p className="text-gray-600">Tell us what you need and get multiple quotes from verified suppliers.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/b2b-shop/rfq" className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
              <MessageSquare className="h-5 w-5" /> Post RFQ <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
