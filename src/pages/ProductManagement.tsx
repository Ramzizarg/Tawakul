import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useProducts } from "@/hooks/useProducts";
import { useState, useEffect } from "react";
import { LogOut, Package, Plus, Edit, Trash2, Home, Loader2, LayoutDashboard, Upload, X, TrendingUp } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import logo from "@/assets/logo.png";
import tshirtBlack from "@/assets/product-tshirt-black.jpg";
import tshirtWhite from "@/assets/product-tshirt-white.jpg";
import hoodieGray from "@/assets/product-hoodie-gray.jpg";
import pulloverNavy from "@/assets/product-pullover-navy.jpg";
import jacketDenim from "@/assets/product-jacket-denim.jpg";
import shirtBeige from "@/assets/product-shirt-beige.jpg";

// Category options
const CATEGORIES = [
  "T-Shirts",
  "Hoodies",
  "Jackets",
  "Pullovers",
  "Shirts",
  "Pants",
  "Accessories"
];

// Local image mapping for fallback
const imageMap: Record<number, string> = {
  1: tshirtBlack,
  2: tshirtWhite,
  3: hoodieGray,
  4: pulloverNavy,
  5: jacketDenim,
  6: shirtBeige,
};

const ProductManagement = () => {
  const { isAuthenticated, logout } = useAuth();
  const { products, loading, refetch, clearCache } = useProducts();
  const { orders } = useOrders();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'list' | 'add' | 'edit'>('list');
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image_url: '',
    images: [] as string[],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: 100,
    discount: 0
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Calculate total quantity sold for a product
  const getProductSoldQuantity = (productId: number): number => {
    let totalSold = 0;
    orders.forEach(order => {
      order.items.forEach((item: any) => {
        if (item.id === productId) {
          totalSold += item.quantity;
        }
      });
    });
    return totalSold;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // If updating image_url, also add to images array
    if (name === 'image_url' && value.trim()) {
      setFormData(prev => ({
        ...prev,
        image_url: value,
        images: prev.images.includes(value) ? prev.images : [value, ...prev.images]
      }));
      // Add to previews if it's a valid URL
      if (value.startsWith('http') || value.startsWith('data:')) {
        setImagePreviews(prev => prev.includes(value) ? prev : [value, ...prev]);
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSizeToggle = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  };

  const handleMultipleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image trop grande (max 5MB)');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreviews(prev => [...prev, base64]);
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, base64],
          image_url: prev.image_url || base64
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImageFromGallery = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      image_url: prev.images.filter((_, i) => i !== index)[0] || ''
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      category: '',
      description: '',
      image_url: '',
      images: [],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      stock: 100,
      discount: 0
    });
    setEditingProduct(null);
    setActiveTab('list');
    setImagePreview('');
    setImagePreviews([]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('L\'image est trop grande. Maximum 5MB.');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner une image.');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        // Add to images array and set as main image
        setImagePreviews(prev => [base64String, ...prev]);
        setFormData(prev => ({
          ...prev,
          image_url: base64String,
          images: [base64String, ...prev.images]
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSingleImage = () => {
    setImagePreview('');
    // Also remove from images array if it's the first one
    setImagePreviews(prev => prev.slice(1));
    setFormData(prev => ({
      ...prev,
      image_url: prev.images[1] || '',
      images: prev.images.slice(1)
    }));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { error } = await supabase
        .from('products')
        .insert([{
          name: formData.name,
          price: parseFloat(formData.price),
          category: formData.category,
          description: formData.description,
          image_url: formData.image_url,
          sizes: formData.sizes,
          stock: formData.stock,
          discount: parseInt(formData.discount.toString()) || 0,
          images: formData.images
        }]);

      if (error) {
        // Check if error is about missing discount column
        if (error.message?.includes('discount') || error.message?.includes('column')) {
          toast.error('Erreur: La colonne "discount" n\'existe pas. Veuillez exécuter le script SQL add-discount-column.sql dans Supabase.');
        } else {
          toast.error('Erreur: ' + error.message);
        }
        throw error;
      }

      toast.success('Produit ajouté avec succès!');
      resetForm();
      clearCache();
      refetch();
    } catch (error: any) {
      if (!error.message?.includes('discount')) {
        toast.error('Erreur: ' + (error.message || 'Erreur inconnue'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) {
      toast.error('Aucun produit sélectionné pour modification');
      return;
    }
    setSubmitting(true);

    try {
      console.log('Updating product:', editingProduct.id, formData);
      
      const { data, error } = await supabase
        .from('products')
        .update({
          name: formData.name,
          price: parseFloat(formData.price),
          category: formData.category,
          description: formData.description,
          image_url: formData.image_url,
          sizes: formData.sizes,
          stock: formData.stock,
          discount: parseInt(formData.discount.toString()) || 0,
          images: formData.images
        })
        .eq('id', editingProduct.id)
        .select();

      if (error) {
        console.error('Update error:', error);
        // Check if error is about missing discount column
        if (error.message?.includes('discount') || error.message?.includes('column')) {
          toast.error('Erreur: La colonne "discount" n\'existe pas. Veuillez exécuter le script SQL add-discount-column.sql dans Supabase.');
        } else {
          toast.error('Erreur: ' + error.message);
        }
        throw error;
      }

      console.log('Update successful:', data);
      toast.success('Produit modifié avec succès!');
      resetForm();
      clearCache();
      refetch();
    } catch (error: any) {
      console.error('Error updating product:', error);
      if (!error.message?.includes('discount')) {
        toast.error('Erreur: ' + (error.message || 'Erreur inconnue'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) return;

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Produit supprimé avec succès!');
      clearCache();
      refetch();
    } catch (error) {
      toast.error('Erreur: ' + (error as Error).message);
    }
  };

  const startEdit = (product: any) => {
    setEditingProduct(product);
    const productImages = product.images || (product.image_url ? [product.image_url] : []);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      category: product.category,
      description: product.description || '',
      image_url: product.image_url || '',
      images: productImages,
      sizes: product.sizes || ['S', 'M', 'L', 'XL', 'XXL'],
      stock: product.stock || 100,
      discount: product.discount || 0
    });
    setImagePreviews(productImages);
    setActiveTab('edit');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-primary">
        <div className="container mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
          <Link to="/shop">
            <img src={logo} alt="TAWAKUL" className="h-8 sm:h-10 md:h-12 w-auto cursor-pointer" />
          </Link>
          <div className="flex items-center gap-1">
            <Link to="/dashboard">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <LayoutDashboard className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
            </Link>
            <Link to="/analytics">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Analytiques</span>
              </Button>
            </Link>
            <Link to="/product-management">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Package className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Gérer produits</span>
              </Button>
            </Link>
            <Link to="/shop">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Home className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Accueil</span>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-primary-foreground hover:bg-primary-foreground/10"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Déconnexion</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-3 py-2 flex gap-2">
          <Button
            variant={activeTab === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('list')}
            className="flex-1 sm:flex-none"
          >
            <Package className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Tous les produits</span>
            <span className="sm:hidden ml-2">Produits</span>
          </Button>
          <Button
            variant={activeTab === 'add' ? 'default' : 'outline'}
            size="sm"
            onClick={() => { resetForm(); setActiveTab('add'); }}
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Ajouter un produit</span>
            <span className="sm:hidden ml-2">Ajouter</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      <section className="container mx-auto px-3 sm:px-4 py-6">
        {/* Products List */}
        {activeTab === 'list' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Gestion des produits</h1>
              <Button onClick={() => { resetForm(); setActiveTab('add'); }} size="sm" className="sm:size-default">
                <Plus className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Ajouter</span>
              </Button>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid gap-2">
                {products.map((product) => (
                  <Card key={product.id} className="p-3">
                    {/* Mobile Layout */}
                    <div className="sm:hidden space-y-3">
                      <div className="flex gap-3 items-start">
                        <div className="w-20 h-20 flex-shrink-0 bg-muted rounded overflow-hidden relative">
                          <img 
                            src={(product.images && product.images.length > 0) ? product.images[0] : (product.image_url || imageMap[product.id])} 
                            alt={product.name} 
                            className="w-full h-full object-cover" 
                          />
                          {product.discount > 0 && (
                            <span className="absolute top-1 right-1 bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                              -{product.discount}%
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2">
                            <h3 className="font-semibold text-base flex-1">{product.name}</h3>
                            {product.stock === 0 && (
                              <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded">
                                Rupture
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{product.category}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {product.discount > 0 ? (
                              <>
                                <p className="font-bold text-lg text-accent">
                                  {(parseFloat(product.price.toString()) - (parseFloat(product.price.toString()) * product.discount / 100)).toFixed(3)} DT
                                </p>
                                <span className="text-sm text-muted-foreground line-through">
                                  {product.price} DT
                                </span>
                              </>
                            ) : (
                              <p className="font-bold text-lg text-accent">{product.price} DT</p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className={product.stock === 0 ? 'text-red-600 font-semibold' : ''}>Stock: {product.stock}</span>
                        <span>Tailles: {product.sizes?.join(', ')}</span>
                      </div>
                      {getProductSoldQuantity(product.id) > 0 && (
                        <div className="text-xs text-green-600 font-semibold">
                          ✓ {getProductSoldQuantity(product.id)} vendu(s)
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => startEdit(product)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Modifier
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer
                        </Button>
                      </div>
                    </div>
                    
                    {/* Desktop Layout */}
                    <div className="hidden sm:flex gap-3 items-center">
                      <div className="w-16 h-16 flex-shrink-0 bg-muted rounded overflow-hidden relative">
                        <img 
                          src={(product.images && product.images.length > 0) ? product.images[0] : (product.image_url || imageMap[product.id])} 
                          alt={product.name} 
                          className="w-full h-full object-cover" 
                        />
                        {product.discount > 0 && (
                          <span className="absolute top-0 right-0 bg-red-600 text-white text-xs font-bold px-1 py-0.5 rounded-bl">
                            -{product.discount}%
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                          {product.stock === 0 && (
                            <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded whitespace-nowrap">
                              Rupture de stock
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end">
                          {product.discount > 0 ? (
                            <>
                              <span className="font-bold text-sm text-accent">
                                {(parseFloat(product.price.toString()) - (parseFloat(product.price.toString()) * product.discount / 100)).toFixed(3)} DT
                              </span>
                              <span className="text-xs text-muted-foreground line-through">
                                {product.price} DT
                              </span>
                            </>
                          ) : (
                            <span className="font-bold text-sm">{product.price} DT</span>
                          )}
                        </div>
                        <div className="flex flex-col items-start">
                          <span className={`text-xs ${product.stock === 0 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>Stock: {product.stock}</span>
                          {getProductSoldQuantity(product.id) > 0 && (
                            <span className="text-xs text-green-600 font-semibold">
                              ✓ {getProductSoldQuantity(product.id)} vendu(s)
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">Tailles: {product.sizes?.join(', ')}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => startEdit(product)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Product Form */}
        {(activeTab === 'add' || activeTab === 'edit') && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl sm:text-3xl font-bold">
              {activeTab === 'add' ? 'Ajouter un produit' : 'Modifier le produit'}
            </h1>
            <Card className="p-6">
              <form onSubmit={activeTab === 'add' ? handleAddProduct : handleEditProduct} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom du produit *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Prix (DT) *</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock *</Label>
                    <Input
                      id="stock"
                      name="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discount">Remise (%)</Label>
                    <Input
                      id="discount"
                      name="discount"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.discount === 0 ? '' : formData.discount}
                      onChange={(e) => {
                        const value = e.target.value === '' ? 0 : parseInt(e.target.value);
                        setFormData({ ...formData, discount: value });
                      }}
                      placeholder="0"
                      className="text-center font-bold text-lg"
                    />
                    {/* Real-time discounted price display */}
                    {formData.price && formData.discount > 0 && (
                      <div className="text-center space-y-1">
                        <span className="text-base font-bold text-green-600">
                          {(parseFloat(formData.price) - (parseFloat(formData.price) * formData.discount / 100)).toFixed(3)} DT
                        </span>
                        <p className="text-xs text-muted-foreground">
                          Économie: {(parseFloat(formData.price) * formData.discount / 100).toFixed(3)} DT
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Catégorie *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Images du produit (max 5MB par image)</Label>
                  <div className="flex flex-col gap-3">
                    {/* Multiple File Upload Button */}
                    <div className="flex gap-2">
                      <label htmlFor="images-upload" className="flex-1">
                        <div className="flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary hover:bg-accent/50 transition-colors">
                          <Upload className="h-5 w-5" />
                          <span className="text-sm font-medium">Télécharger des images (multiple)</span>
                        </div>
                        <input
                          id="images-upload"
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleMultipleImages}
                          className="hidden"
                        />
                      </label>
                    </div>
                    
                    {/* Multiple Images Preview */}
                    {imagePreviews.length > 0 && (
                      <div className="grid grid-cols-3 gap-3">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border-2 border-border"
                            />
                            <button
                              type="button"
                              onClick={() => removeImageFromGallery(index)}
                              className="absolute top-1 right-1 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            {index === 0 && (
                              <span className="absolute bottom-1 left-1 bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded">
                                Principal
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Old Single Image Preview (for backwards compatibility) */}
                    {(imagePreview || formData.image_url) && (
                      <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                        <img
                          src={imagePreview || formData.image_url}
                          alt="Aperçu"
                          className="w-full h-full object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6"
                          onClick={removeSingleImage}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    
                    {/* URL Input (Optional) */}
                    <details className="text-sm">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Ou entrer une URL</summary>
                      <Input
                        id="image_url"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleInputChange}
                        placeholder="https://example.com/image.jpg"
                        className="mt-2"
                      />
                    </details>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Tailles disponibles</Label>
                  <div className="flex gap-2">
                    {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                      <Button
                        key={size}
                        type="button"
                        variant={formData.sizes.includes(size) ? 'default' : 'outline'}
                        onClick={() => handleSizeToggle(size)}
                      >
                        {size}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {activeTab === 'add' ? 'Ajouter' : 'Modifier'}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Annuler
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductManagement;
