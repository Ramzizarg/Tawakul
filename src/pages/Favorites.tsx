import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { Heart, ArrowLeft, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useCart } from "@/contexts/CartContext";
import { ProductCard } from "@/components/ProductCard";
import logo from "@/assets/logo.png";

const Favorites = () => {
  const { favoriteItems, favoritesCount } = useFavorites();
  const { cartCount } = useCart();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-primary">
        <div className="container mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex-1 flex items-center">
            <Link to="/shop">
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10" aria-label="Retour à la boutique">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          <Link to="/shop">
            <img src={logo} alt="TAWAKUL" className="h-8 sm:h-10 md:h-12 w-auto cursor-pointer" />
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

      {/* Content */}
      <section className="container mx-auto px-3 sm:px-4 py-8 sm:py-12 md:py-16">
        {favoriteItems.length === 0 ? (
          <div className="text-center space-y-6 sm:space-y-8">
            <div className="space-y-3 sm:space-y-4">
              <Heart className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-accent" />
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Vos Favoris</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Enregistrez vos articles préférés ici pour garder une trace de ce que vous aimez
              </p>
            </div>
            
            <div className="py-12">
              <p className="text-muted-foreground mb-6">Aucun favori pour le moment</p>
              <Link to="/shop">
                <Button variant="default">
                  Commencer vos achats
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            <div className="space-y-2 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Vos Favoris</h2>
              <p className="text-muted-foreground">
                {favoritesCount} {favoritesCount === 1 ? 'article' : 'articles'} dans vos favoris
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
              {favoriteItems.map((item) => (
                <ProductCard
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  price={item.price}
                  category={item.category}
                  image={item.image}
                />
              ))}
            </div>
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
};

export default Favorites;
