import { memo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useNavigate } from "react-router-dom";
import { calculateDiscountedPrice, hasDiscount } from "@/lib/priceUtils";
import { toast } from "sonner";

interface ProductCardProps {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  discount?: number;
  stock?: number;
}

const ProductCardComponent = ({ id, name, price, image, category, discount, stock }: ProductCardProps) => {
  const navigate = useNavigate();
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  
  const isProductFavorite = isFavorite(id);

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isProductFavorite) {
      removeFromFavorites(id);
      toast.success("Retiré des favoris");
    } else {
      addToFavorites({ id, name, price, image, category });
      toast.success("Ajouté aux favoris");
    }
  };

  const handleCardClick = () => {
    navigate(`/product/${id}`);
  };

  return (
    <Card 
      className="group overflow-hidden border-border bg-card transition-all duration-300 hover:shadow-lg cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Favorite button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-1 right-1 h-7 w-7 md:h-8 md:w-8 md:top-2 md:right-2 bg-background/80 hover:bg-background"
          onClick={handleToggleFavorite}
          aria-label={isProductFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart
            className={`h-3.5 w-3.5 md:h-4 md:w-4 transition-colors ${
              isProductFavorite ? "fill-accent text-accent" : "text-foreground"
            }`}
          />
        </Button>
        
        {/* Discount Badge on Image */}
        {hasDiscount(discount) && stock !== 0 && (
          <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
            -{discount}%
          </div>
        )}
        
        {/* Out of Stock Badge on Image */}
        {stock === 0 && (
          <div className="absolute top-2 left-2 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
            Rupture de stock
          </div>
        )}
      </div>
      
      {/* Product Info Below Image */}
      <div className="p-2 sm:p-2.5 space-y-0.5 sm:space-y-1">
        <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground">{category}</p>
        <h3 className="font-medium text-xs sm:text-sm text-foreground line-clamp-2 min-h-[2.25rem] sm:min-h-[2.5rem]">{name}</h3>
        <div className="flex items-center gap-2">
          {hasDiscount(discount) ? (
            <>
              <span className="text-sm sm:text-base font-bold text-accent">
                {calculateDiscountedPrice(price, discount).toFixed(3)} DT
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground line-through">{price} DT</span>
            </>
          ) : (
            <span className="text-sm sm:text-base font-bold text-foreground">{price} DT</span>
          )}
        </div>
      </div>
    </Card>
  );
};

// Memoize to prevent unnecessary re-renders
export const ProductCard = memo(ProductCardComponent);
