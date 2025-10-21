import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Footer } from "@/components/Footer";
import { ShoppingCart, ArrowLeft, Trash2, Plus, Minus, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useState } from "react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";
import { supabase } from "@/lib/supabase";
import { calculateDiscountedPrice, hasDiscount } from "@/lib/priceUtils";

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, cartCount, clearCart } = useCart();
  const { favoritesCount } = useFavorites();
  const { addOrder } = useOrders();

  const subtotal = cartItems.reduce(
    (total, item) => {
      // Use discounted price if discount exists, otherwise use original price
      const itemPrice = hasDiscount(item.discount) 
        ? calculateDiscountedPrice(item.price, item.discount!)
        : parseFloat(item.price);
      return total + itemPrice * item.quantity;
    },
    0
  );
  // Free shipping for orders over 200 DT, otherwise 7 DT
  const shippingCost = subtotal >= 200 ? 0 : 7;
  const totalPrice = subtotal + shippingCost;

  // Form state
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    telephone: "",
    gouvernorat: "",
    ville: "",
    rue: "",
    codePostal: ""
  });

  // 24 Tunisian Governorates
  const gouvernorats = [
    "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa",
    "Jendouba", "Kairouan", "Kasserine", "Kébili", "Kef", "Mahdia",
    "Manouba", "Médenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid",
    "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan"
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGouvernoratChange = (value: string) => {
    setFormData({ ...formData, gouvernorat: value });
  };

  const handleConfirm = async () => {
    // Validate form
    if (!formData.nom || !formData.prenom || !formData.telephone || !formData.gouvernorat || !formData.ville || !formData.rue || !formData.codePostal) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    // Validate cart has items
    if (cartItems.length === 0) {
      toast.error("Votre panier est vide");
      return;
    }

    try {
      // Decrease stock for each product in cart
      for (const item of cartItems) {
        const { data: product, error: fetchError } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.id)
          .single();

        if (fetchError) {
          console.error('Error fetching product stock:', fetchError);
          continue;
        }

        if (product && product.stock >= item.quantity) {
          const newStock = product.stock - item.quantity;
          const { error: updateError } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', item.id);

          if (updateError) {
            console.error('Error updating stock:', updateError);
          }
        } else {
          toast.error(`Stock insuffisant pour ${item.name}`);
          return;
        }
      }

      // Create order
      addOrder({
        customerInfo: formData,
        items: cartItems,
        subtotal,
        shipping: shippingCost,
        total: totalPrice,
      });

      // Clear cart and form
      clearCart();
      setFormData({
        nom: "",
        prenom: "",
        telephone: "",
        gouvernorat: "",
        ville: "",
        rue: "",
        codePostal: ""
      });
    } catch (error) {
      console.error('Error confirming order:', error);
      toast.error('Erreur lors de la confirmation de la commande');
    }
  };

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
        {cartItems.length === 0 ? (
          <div className="text-center space-y-6 sm:space-y-8">
            <div className="space-y-3 sm:space-y-4">
              <ShoppingCart className="h-12 sm:h-16 w-12 sm:w-16 mx-auto text-accent" />
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Votre Panier</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Votre panier est vide
              </p>
            </div>
            
            <div className="py-12">
              <p className="text-muted-foreground mb-6">Ajoutez des articles à votre panier pour commencer</p>
              <Link to="/shop">
                <Button variant="default">
                  Continuer vos achats
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
            <div className="space-y-2 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Your Cart</h2>
              <p className="text-muted-foreground">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {/* Left Column - Delivery Form */}
              <div className="order-2 lg:order-1">
                <Card className="p-4 sm:p-6">
                  <h3 className="text-xl font-bold text-foreground mb-4">Informations de livraison</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nom">Nom *</Label>
                        <Input
                          id="nom"
                          name="nom"
                          placeholder="Votre nom"
                          value={formData.nom}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="prenom">Prénom *</Label>
                        <Input
                          id="prenom"
                          name="prenom"
                          placeholder="Votre prénom"
                          value={formData.prenom}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="telephone">Téléphone *</Label>
                      <Input
                        id="telephone"
                        name="telephone"
                        type="tel"
                        placeholder="+216 XX XXX XXX"
                        value={formData.telephone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gouvernorat">Gouvernorat *</Label>
                      <Select onValueChange={handleGouvernoratChange} value={formData.gouvernorat}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un gouvernorat" />
                        </SelectTrigger>
                        <SelectContent>
                          {gouvernorats.map((gov) => (
                            <SelectItem key={gov} value={gov}>
                              {gov}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ville">Ville *</Label>
                      <Input
                        id="ville"
                        name="ville"
                        placeholder="Votre ville"
                        value={formData.ville}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rue">Rue *</Label>
                      <Input
                        id="rue"
                        name="rue"
                        placeholder="Votre adresse complète"
                        value={formData.rue}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="codePostal">Code Postal *</Label>
                      <Input
                        id="codePostal"
                        name="codePostal"
                        placeholder="XXXX"
                        value={formData.codePostal}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    {/* Price Summary */}
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="font-semibold">{subtotal.toFixed(2)} DT</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Livraison:</span>
                        <span className="font-semibold">{shippingCost.toFixed(2)} DT</span>
                      </div>
                      <div className="flex justify-between items-center text-base font-bold border-t pt-2">
                        <span>Total:</span>
                        <span className="text-accent">{totalPrice.toFixed(2)} DT</span>
                      </div>
                    </div>

                    <Button onClick={handleConfirm} className="w-full" size="lg">
                      Confirmer la commande
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Right Column - Cart Items and Summary */}
              <div className="order-1 lg:order-2 space-y-4">
                <div className="space-y-3 sm:space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id} className="p-3 sm:p-4">
                  <div className="flex gap-3 sm:gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{item.name}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground">{item.category}</p>
                          {item.selectedSize && (
                            <p className="text-xs sm:text-sm text-muted-foreground">
                              <span className="font-medium">Taille:</span> {item.selectedSize}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          className="text-destructive hover:text-destructive h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 sm:h-8 sm:w-8"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 sm:w-8 text-center font-medium text-sm sm:text-base">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 sm:h-8 sm:w-8"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          {hasDiscount(item.discount) ? (
                            <div className="space-y-1">
                              <p className="text-xs sm:text-sm text-muted-foreground line-through">
                                {(parseFloat(item.price) * item.quantity).toFixed(3)} DT
                              </p>
                              <p className="text-base sm:text-lg font-bold text-accent">
                                {(calculateDiscountedPrice(item.price, item.discount!) * item.quantity).toFixed(3)} DT
                              </p>
                            </div>
                          ) : (
                            <p className="text-base sm:text-lg font-bold text-foreground">
                              {(parseFloat(item.price) * item.quantity).toFixed(3)} DT
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
                </div>

                <Card className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <div className="flex justify-between items-center text-base sm:text-lg">
                    <span className="font-semibold">Subtotal:</span>
                    <span className="font-bold">{subtotal.toFixed(2)} DT</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-base sm:text-lg">
                      <span className="font-semibold">Livraison:</span>
                      <span className="font-bold">{shippingCost.toFixed(2)} DT</span>
                    </div>
                    {shippingCost === 0 ? (
                      <p className="text-xs sm:text-sm text-green-600 font-medium">
                        ✓ Livraison gratuite!
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Ajoutez {(200 - subtotal).toFixed(2)} DT pour la livraison gratuite
                      </p>
                    )}
                  </div>
                  <div className="border-t pt-3 sm:pt-4 flex justify-between items-center text-lg sm:text-xl">
                    <span className="font-bold">Total:</span>
                    <span className="font-bold text-accent">{totalPrice.toFixed(2)} DT</span>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
};

export default Cart;
