import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Footer } from "@/components/Footer";
import { ShoppingCart, Heart, ChevronLeft, Minus, Plus, Loader2, ChevronRight } from "lucide-react";
import { calculateDiscountedPrice, hasDiscount } from "@/lib/priceUtils";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useProducts } from "@/hooks/useProducts";
import { toast } from "sonner";
import logo from "@/assets/logo.png";
import guideTaille from "@/assets/guide taille.png";
import tshirtBlack from "@/assets/product-tshirt-black.jpg";
import tshirtWhite from "@/assets/product-tshirt-white.jpg";
import hoodieGray from "@/assets/product-hoodie-gray.jpg";
import pulloverNavy from "@/assets/product-pullover-navy.jpg";
import jacketDenim from "@/assets/product-jacket-denim.jpg";
import shirtBeige from "@/assets/product-shirt-beige.jpg";

// Local image mapping for fallback
const imageMap: Record<number, string> = {
  1: tshirtBlack,
  2: tshirtWhite,
  3: hoodieGray,
  4: pulloverNavy,
  5: jacketDenim,
  6: shirtBeige,
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite, favoritesCount } = useFavorites();
  const { products, loading, getProductById } = useProducts();
  
  const product = getProductById(Number(id));
  
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product not found</h2>
          <Link to="/shop">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isProductFavorite = isFavorite(product.id);

  // Get product images: use images array if available, fallback to image_url
  const productImages = (product.images && product.images.length > 0) 
    ? product.images 
    : product.image_url ? [product.image_url] : [];
  
  const productImage = productImages[0] || product.image_url || '';

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    
    for (let i = 0; i < quantity; i++) {
      addToCart({ 
        id: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        image: productImage,
        selectedSize,
        discount: product.discount
      });
    }
    toast.success(`Added ${quantity} item(s) to cart`);
  };

  const handleToggleFavorite = () => {
    if (isProductFavorite) {
      removeFromFavorites(product.id);
      toast.success("Retiré des favoris");
    } else {
      addToFavorites({
        id: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        image: productImage,
      });
      toast.success("Ajouté aux favoris");
    }
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => prev > 1 ? prev - 1 : 1);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-primary">
        <div className="container mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/10"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Link to="/shop" className="absolute left-1/2 transform -translate-x-1/2">
            <img src={logo} alt="TAWAKUL" className="h-8 sm:h-10 md:h-12 w-auto cursor-pointer" />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/favorites">
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10 relative" aria-label="Favoris">
                <Heart className="h-5 w-5" />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {favoritesCount}
                  </span>
                )}
              </Button>
            </Link>
            <Link to="/cart">
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10 relative" aria-label="Panier">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Product Detail Section */}
      <div className="container mx-auto px-3 sm:px-4 pt-8 sm:pt-6 pb-8 sm:pb-12 max-w-5xl">
        {/* Mobile: Product Name & Price at Top */}
        <div className="lg:hidden mb-4 space-y-2">
          <h1 className="text-lg font-semibold text-foreground">
            {product.name}
          </h1>
          <div className="flex items-center gap-3">
            {hasDiscount(product.discount) ? (
              <>
                <span className="text-2xl font-bold text-accent">
                  {calculateDiscountedPrice(product.price, product.discount).toFixed(3)}
                </span>
                <span className="text-lg text-muted-foreground line-through">{product.price} DT</span>
                <span className="inline-block px-2 py-1 text-xs font-bold bg-accent text-accent-foreground rounded">
                  -{product.discount}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-foreground">{product.price} DT</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8">
          {/* Left Side - Product Images */}
          <div className="space-y-3 max-w-full sm:max-w-[280px] mx-auto lg:mx-0">
            {/* Main Image */}
            <Card className="overflow-hidden bg-gray-100 relative group border-0">
              <div className="aspect-square sm:aspect-[3/4]">
                <img
                  src={productImages[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Navigation Arrows */}
              {productImages.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity text-black hover:text-black active:text-black"
                    onClick={() => setSelectedImage((prev) => (prev === 0 ? productImages.length - 1 : prev - 1))}
                  >
                    <ChevronLeft className="h-5 w-5 text-black" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity text-black hover:text-black active:text-black"
                    onClick={() => setSelectedImage((prev) => (prev === productImages.length - 1 ? 0 : prev + 1))}
                  >
                    <ChevronRight className="h-5 w-5 text-black" />
                  </Button>
                </>
              )}
            </Card>
            
            {/* Thumbnail Images */}
            <div className="grid grid-cols-2 gap-2">
              {productImages.map((img, index) => (
                <Card
                  key={index}
                  className={`overflow-hidden cursor-pointer transition-all ${
                    selectedImage === index ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                  }`}
                  onClick={() => setSelectedImage(index)}
                >
                  <div className="aspect-square sm:aspect-[3/4] bg-gray-100">
                    <img
                      src={img}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Right Side - Product Info (Desktop Only for Name/Price) */}
          <div className="space-y-3">
            {/* Desktop: Product Name & Price */}
            <div className="hidden lg:block">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                  {product.name}
                </h1>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {product.category}
                </p>
              </div>

              <div className="flex items-center gap-3 mt-3">
                {hasDiscount(product.discount) ? (
                  <>
                    <div className="flex flex-col">
                      <span className="text-lg text-muted-foreground line-through">{product.price} DT</span>
                      <span className="text-2xl sm:text-3xl font-bold text-accent">
                        {calculateDiscountedPrice(product.price, product.discount).toFixed(2)} DT
                      </span>
                    </div>
                    <span className="inline-block px-3 py-1.5 text-sm font-bold bg-accent text-accent-foreground rounded-lg">
                      -{product.discount}%
                    </span>
                  </>
                ) : (
                  <span className="text-2xl sm:text-3xl font-bold text-foreground">{product.price} DT</span>
                )}
              </div>
            </div>

            {/* Product Description */}
            <div className="space-y-1">
              <h3 className="font-semibold text-base">Détails du produit</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Dropdowns Section (Placeholder) */}
            <div className="space-y-2">
              <details className="border border-border rounded-lg">
                <summary className="cursor-pointer p-3 text-sm font-medium hover:bg-muted/50 transition-colors">
                  Tailles
                </summary>
                <div className="px-3 pb-3">
                  {/* Size Guide Diagram */}
                  <div className="mb-4 text-center py-4">
                    <img 
                      src={guideTaille} 
                      alt="Guide des tailles" 
                      className="mx-auto w-40 h-auto"
                    />
                  </div>
                  
                  {/* Size Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-200">
                          <th className="border border-gray-300 p-2 text-left font-semibold">MESURES (EN CM)</th>
                          <th className="border border-gray-300 p-2 text-center">S</th>
                          <th className="border border-gray-300 p-2 text-center">M</th>
                          <th className="border border-gray-300 p-2 text-center">L</th>
                          <th className="border border-gray-300 p-2 text-center">XL</th>
                          <th className="border border-gray-300 p-2 text-center">XXL</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-2">
                            <span className="font-semibold">A</span> Longueur corps
                          </td>
                          <td className="border border-gray-300 p-2 text-center">65</td>
                          <td className="border border-gray-300 p-2 text-center">67</td>
                          <td className="border border-gray-300 p-2 text-center">69</td>
                          <td className="border border-gray-300 p-2 text-center">71</td>
                          <td className="border border-gray-300 p-2 text-center">73</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">
                            <span className="font-semibold">B</span> Largeur poitrine
                          </td>
                          <td className="border border-gray-300 p-2 text-center">51</td>
                          <td className="border border-gray-300 p-2 text-center">53</td>
                          <td className="border border-gray-300 p-2 text-center">55</td>
                          <td className="border border-gray-300 p-2 text-center">57</td>
                          <td className="border border-gray-300 p-2 text-center">59</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">
                            <span className="font-semibold">D</span> Longueur manches
                          </td>
                          <td className="border border-gray-300 p-2 text-center">64,5</td>
                          <td className="border border-gray-300 p-2 text-center">65,5</td>
                          <td className="border border-gray-300 p-2 text-center">66,5</td>
                          <td className="border border-gray-300 p-2 text-center">67,5</td>
                          <td className="border border-gray-300 p-2 text-center">68,5</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-2">
                            <span className="font-semibold">C</span> Largeur épaule à épaule
                          </td>
                          <td className="border border-gray-300 p-2 text-center">43</td>
                          <td className="border border-gray-300 p-2 text-center">44,5</td>
                          <td className="border border-gray-300 p-2 text-center">46</td>
                          <td className="border border-gray-300 p-2 text-center">47,5</td>
                          <td className="border border-gray-300 p-2 text-center">49</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
              
              <details className="border border-border rounded-lg">
                <summary className="cursor-pointer p-3 text-sm font-medium hover:bg-muted/50 transition-colors">
                  Livraison et Retours
                </summary>
                <div className="px-3 pb-3 text-xs text-muted-foreground">
                  <p>Livraison gratuite pour les commandes de plus de 200 DT. Retours acceptés dans les 3 jours.</p>
                </div>
              </details>
            </div>

            {/* Out of Stock Warning */}
            {product.stock === 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 font-semibold text-center">Rupture de stock</p>
                <p className="text-red-500 text-sm text-center mt-1">Ce produit n'est pas disponible actuellement</p>
              </div>
            )}

            {/* Size Selection */}
            <div className="space-y-2">
              <h3 className="font-semibold text-base">Taille</h3>
              <div className="grid grid-cols-5 gap-2">
                {['S', 'M', 'L', 'XL', 'XXL'].map((size) => {
                  const isAvailable = product.sizes.includes(size) && product.stock > 0;
                  return (
                    <Button
                      key={size}
                      variant={selectedSize === size ? "default" : "outline"}
                      className={`h-10 text-sm ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable || product.stock === 0}
                    >
                      <span className={!isAvailable ? 'line-through' : ''}>{size}</span>
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selection */}
            <div className="space-y-2">
              <h3 className="font-semibold text-base">Quantité</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={decrementQuantity}
                  className="h-10 w-10"
                  disabled={product.stock === 0}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="flex-1 text-center">
                  <span className="text-xl font-semibold">{quantity}</span>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={incrementQuantity}
                  className="h-10 w-10"
                  disabled={product.stock === 0}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <Button
                className="w-full h-11 text-base font-semibold"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {product.stock === 0 ? 'Rupture de stock' : 'Ajouter au panier'}
              </Button>
              
              <Button
                variant="outline"
                className="w-full h-11 text-base font-semibold"
                onClick={handleToggleFavorite}
              >
                <Heart
                  className={`mr-2 h-4 w-4 ${
                    isProductFavorite ? "fill-accent text-accent" : ""
                  }`}
                />
                {isProductFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;
