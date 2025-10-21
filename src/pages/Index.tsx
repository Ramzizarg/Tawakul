import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { CategoryNav } from "@/components/CategoryNav";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Heart, Loader2, ChevronRight } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useProducts } from "@/hooks/useProducts";
import logo from "@/assets/logo.png";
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

const Index = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();
  const { products, loading, error } = useProducts();

  const sizes = ["All", "S", "M", "L", "XL", "XXL"];

  // Memoize filtered products to avoid recalculating on every render
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const categoryMatch = activeCategory === "All" || product.category === activeCategory;
      const sizeMatch = selectedSize === "All" || product.sizes.includes(selectedSize);
      return categoryMatch && sizeMatch;
    });
  }, [products, activeCategory, selectedSize]);

  // Memoize sorted products to avoid recalculating on every render
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price-high":
          return parseFloat(b.price) - parseFloat(a.price);
        case "name-az":
          return a.name.localeCompare(b.name);
        case "name-za":
          return b.name.localeCompare(a.name);
        case "newest":
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        case "discount":
          return (b.discount || 0) - (a.discount || 0);
        default:
          return 0;
      }
    });
  }, [filteredProducts, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-primary">
        <div className="container mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex-1"></div>
          <Link to="/shop">
            <img 
              src={logo} 
              alt="TAWAKUL" 
              className="h-8 sm:h-10 md:h-12 w-auto cursor-pointer"
              {...({ fetchpriority: "high" } as any)}
            />
          </Link>
          <div className="flex-1 flex items-center justify-end gap-1 sm:gap-2">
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

      {/* Breadcrumb Navigation */}
      <div className="bg-gray-100 border-b border-gray-200">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <nav className="flex items-center gap-2 text-xs sm:text-sm tracking-wide" aria-label="Breadcrumb">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-gray-900 transition-colors uppercase font-light"
            >
              Home
            </Link>
            <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
            <span className="text-gray-900 font-normal uppercase">TAWAKUL COLLECTION</span>
          </nav>
        </div>
      </div>

      {/* Products Section */}
      <section className="container mx-auto px-1 sm:px-2 pt-8 sm:pt-10 md:pt-12 pb-1 sm:pb-2">
        {/* Mobile: Horizontal Category Nav */}
        <div className="lg:hidden space-y-4 sm:space-y-5 mb-6 sm:mb-8">
          <div className="text-center">
            <CategoryNav 
              activeCategory={activeCategory} 
              onCategoryChange={setActiveCategory}
            />
          </div>
          
          {/* Size Filter */}
          <div className="flex overflow-x-auto items-center justify-center gap-1 sm:gap-2 scrollbar-hide">
            <span className="text-sm font-medium text-muted-foreground"></span>
            {sizes.map((size) => (
              <Button
                key={size}
                variant={selectedSize === size ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSize(size)}
                className="min-w-[50px] text-xs px-2 py-1 h-7 whitespace-nowrap"
              >
                {size}
              </Button>
            ))}
          </div>

          {/* Sort By */}
          <div className="flex items-center justify-end gap-2">
            <span className="text-xs sm:text-sm font-medium text-foreground">Trier par:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px] sm:w-[200px] h-7 sm:h-9 text-xs sm:text-sm" aria-label="Trier les produits">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Par défaut</SelectItem>
                <SelectItem value="price-low">Prix: Croissant</SelectItem>
                <SelectItem value="price-high">Prix: Décroissant</SelectItem>
                <SelectItem value="name-az">Nom: A-Z</SelectItem>
                <SelectItem value="name-za">Nom: Z-A</SelectItem>
                <SelectItem value="newest">Plus récent</SelectItem>
                <SelectItem value="discount">Remise</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Desktop: Flex Layout with Sidebar */}
        <div className="flex gap-10">
          {/* Left Sidebar - Desktop Only */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="space-y-6">
              {/* Categories */}
              <div>
                <h3 className="text-sm font-bold text-foreground mb-3 uppercase tracking-wider">Catégories Tawakul</h3>
                <div className="space-y-2">
                  {["All", "T-Shirts", "Hoodies", "Pullovers", "Jackets", "Shirts"].map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
                        activeCategory === category
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      {category}
                      {category !== "All" && (
                        <span className="float-right text-xs">
                          {filteredProducts.filter(p => p.category === category).length}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Filter */}
              <div>
                <h3 className="text-sm font-bold text-foreground mb-3 uppercase tracking-wider">Taille</h3>
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map((size) => (
                    <Button
                      key={size}
                      variant={selectedSize === size ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSize(size)}
                      className="text-xs h-8"
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 space-y-3 sm:space-y-4">
            {/* Sort By - Desktop Only */}
            <div className="hidden lg:flex items-center justify-end gap-2">
              <span className="text-xs sm:text-sm font-medium text-foreground">Trier par:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[200px] h-9 text-sm" aria-label="Trier les produits">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Par défaut</SelectItem>
                  <SelectItem value="price-low">Prix: Croissant</SelectItem>
                  <SelectItem value="price-high">Prix: Décroissant</SelectItem>
                  <SelectItem value="name-az">Nom: A-Z</SelectItem>
                  <SelectItem value="name-za">Nom: Z-A</SelectItem>
                  <SelectItem value="newest">Plus récent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
                {[...Array(10)].map((_, i) => (
                  <Card key={i} className="overflow-hidden animate-pulse">
                    <div className="aspect-square bg-muted"></div>
                    <div className="p-2 sm:p-2.5 space-y-2">
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-4 bg-muted rounded w-1/3"></div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-red-500 mb-4">Error loading products: {error}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground">No products found matching your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
                {sortedProducts.map((product, index) => {
                  // Get image: use images[0] if available, fallback to image_url, then imageMap
                  const productImage = (product.images && product.images.length > 0) 
                    ? product.images[0] 
                    : product.image_url || imageMap[product.id];
                  
                  return (
                    <div
                      key={product.id}
                      className="animate-fade-in-up"
                      style={{
                        animationDelay: `${index * 80}ms`
                      }}
                    >
                      <ProductCard 
                        id={product.id}
                        name={product.name}
                        price={product.price}
                        category={product.category}
                        image={productImage}
                        discount={product.discount}
                        stock={product.stock}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mt-8 sm:mt-12 md:mt-16">
        <Footer />
      </div>
    </div>
  );
};

export default Index;
