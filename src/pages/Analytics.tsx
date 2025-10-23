import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useProducts } from "@/hooks/useProducts";
import { useEffect, useMemo } from "react";
import { LogOut, Home, LayoutDashboard, Package, TrendingUp, ShoppingCart, DollarSign, Users, Calendar } from "lucide-react";
import logo from "@/assets/logo.png";

const Analytics = () => {
  const { isAuthenticated, logout } = useAuth();
  const { orders } = useOrders();
  const { products } = useProducts();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Calculate analytics data
  const analytics = useMemo(() => {
    // Calculate revenue without shipping costs
    const totalRevenue = orders.reduce((sum, order) => {
      const shipping = order.shipping || 0;
      return sum + (order.total - shipping);
    }, 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Orders by status
    const ordersByStatus = {
      pending: orders.filter(o => o.status === 'pending').length,
      confirme: orders.filter(o => o.status === 'confirme').length,
      return: orders.filter(o => o.status === 'return').length,
      refuse: orders.filter(o => o.status === 'refuse').length,
    };

    // Revenue by month (last 6 months)
    const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const month = date.toLocaleDateString('fr-FR', { month: 'short' });
      const monthOrders = orders.filter(order => {
        const orderDate = new Date(order.date);
        return orderDate.getMonth() === date.getMonth() && 
               orderDate.getFullYear() === date.getFullYear();
      });
      // Revenue without shipping costs
      const revenue = monthOrders.reduce((sum, order) => {
        const shipping = order.shipping || 0;
        return sum + (order.total - shipping);
      }, 0);
      return { month, revenue, orders: monthOrders.length };
    });

    // Top selling products
    const productSales = new Map<number, { name: string; quantity: number; revenue: number }>();
    orders.forEach(order => {
      order.items.forEach((item: any) => {
        const current = productSales.get(item.id) || { name: item.name, quantity: 0, revenue: 0 };
        productSales.set(item.id, {
          name: item.name,
          quantity: current.quantity + item.quantity,
          revenue: current.revenue + (parseFloat(item.price) * item.quantity)
        });
      });
    });
    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Orders by gouvernorat
    const ordersByLocation = new Map<string, number>();
    orders.forEach(order => {
      const gov = order.customerInfo.gouvernorat;
      ordersByLocation.set(gov, (ordersByLocation.get(gov) || 0) + 1);
    });
    const topLocations = Array.from(ordersByLocation.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalRevenue,
      totalOrders,
      totalProducts,
      averageOrderValue,
      ordersByStatus,
      monthlyRevenue,
      topProducts,
      topLocations
    };
  }, [orders, products]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Navbar */}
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

      {/* Analytics Content */}
      <section className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8">
        <div className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-accent" />
            Analytiques
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">Vue d'ensemble des performances de votre boutique</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 md:mb-8">
          <Card className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">Revenu Total</p>
                <p className="text-base sm:text-xl md:text-2xl font-bold text-foreground truncate">{analytics.totalRevenue.toFixed(2)} DT</p>
              </div>
              <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-green-500 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">Commandes</p>
                <p className="text-base sm:text-xl md:text-2xl font-bold text-foreground">{analytics.totalOrders}</p>
              </div>
              <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-blue-500 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">Produits</p>
                <p className="text-base sm:text-xl md:text-2xl font-bold text-foreground">{analytics.totalProducts}</p>
              </div>
              <Package className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-purple-500 flex-shrink-0" />
            </div>
          </Card>

          <Card className="p-3 sm:p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">Panier Moyen</p>
                <p className="text-base sm:text-xl md:text-2xl font-bold text-foreground truncate">{analytics.averageOrderValue.toFixed(2)} DT</p>
              </div>
              <TrendingUp className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-orange-500 flex-shrink-0" />
            </div>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-6 mb-3 sm:mb-4 md:mb-6">
          {/* Monthly Revenue Chart */}
          <Card className="p-3 sm:p-4 md:p-6">
            <h3 className="text-sm sm:text-base md:text-lg font-bold mb-3 sm:mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-accent flex-shrink-0" />
              <span className="truncate">Revenu Mensuel (6 mois)</span>
            </h3>
            <div className="space-y-3">
              {analytics.monthlyRevenue.map((data, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{data.month}</span>
                    <span className="text-muted-foreground">{data.revenue.toFixed(2)} DT ({data.orders} commandes)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-accent h-2 rounded-full transition-all"
                      style={{ width: `${(data.revenue / Math.max(...analytics.monthlyRevenue.map(m => m.revenue))) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Orders by Status */}
          <Card className="p-3 sm:p-4 md:p-6">
            <h3 className="text-sm sm:text-base md:text-lg font-bold mb-3 sm:mb-4 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-accent flex-shrink-0" />
              <span className="truncate">Commandes par Statut</span>
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">En attente</span>
                </div>
                <span className="font-bold">{analytics.ordersByStatus.pending}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Confirmée</span>
                </div>
                <span className="font-bold">{analytics.ordersByStatus.confirme}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-sm">Retour</span>
                </div>
                <span className="font-bold">{analytics.ordersByStatus.return}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm">Refusée</span>
                </div>
                <span className="font-bold">{analytics.ordersByStatus.refuse}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
          {/* Top Products */}
          <Card className="p-3 sm:p-4 md:p-6">
            <h3 className="text-sm sm:text-base md:text-lg font-bold mb-3 sm:mb-4 flex items-center gap-2">
              <Package className="h-4 w-4 sm:h-5 sm:w-5 text-accent flex-shrink-0" />
              <span className="truncate">Top 5 Produits</span>
            </h3>
            <div className="space-y-3">
              {analytics.topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.quantity} vendus • {product.revenue.toFixed(2)} DT</p>
                  </div>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent/10 text-accent font-bold text-sm">
                    {index + 1}
                  </div>
                </div>
              ))}
              {analytics.topProducts.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune vente pour le moment</p>
              )}
            </div>
          </Card>

          {/* Top Locations */}
          <Card className="p-3 sm:p-4 md:p-6">
            <h3 className="text-sm sm:text-base md:text-lg font-bold mb-3 sm:mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-accent flex-shrink-0" />
              <span className="truncate">Top 5 Gouvernorats</span>
            </h3>
            <div className="space-y-3">
              {analytics.topLocations.map((location, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{location.name}</span>
                    <span className="text-muted-foreground">{location.count} commandes</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(location.count / Math.max(...analytics.topLocations.map(l => l.count))) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              {analytics.topLocations.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune commande pour le moment</p>
              )}
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Analytics;
