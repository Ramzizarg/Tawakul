import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrdersContext";
import { useProducts } from "@/hooks/useProducts";
import { useEffect, useState } from "react";
import { LogOut, ShoppingCart, Package, Home, Loader2, TrendingUp, LayoutDashboard, Download } from "lucide-react";
import { toast } from "sonner";
import jsPDF from 'jspdf';
import logo from "@/assets/logo.png";
import tshirtBlack from "@/assets/product-tshirt-black.jpg";
import tshirtWhite from "@/assets/product-tshirt-white.jpg";
import hoodieGray from "@/assets/product-hoodie-gray.jpg";
import pulloverNavy from "@/assets/product-pullover-navy.jpg";
import jacketDenim from "@/assets/product-jacket-denim.jpg";
import shirtBeige from "@/assets/product-shirt-beige.jpg";

// Local image mapping
const imageMap: Record<number, string> = {
  1: tshirtBlack,
  2: tshirtWhite,
  3: hoodieGray,
  4: pulloverNavy,
  5: jacketDenim,
  6: shirtBeige,
};

const Dashboard = () => {
  const { isAuthenticated, logout } = useAuth();
  const { orders, getOrdersCount, updateOrderStatus, updatePhoneConfirmation, loading } = useOrders();
  const { products } = useProducts();
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'confirme':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'return':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      case 'refuse':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirme':
        return 'Confirmée';
      case 'return':
        return 'Retour';
      case 'refuse':
        return 'Refusée';
      default:
        return status;
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus as any);
      toast.success('Statut mis à jour avec succès!');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du statut');
    }
  };

  const handlePhoneConfirmationChange = async (orderId: string, confirmed: string) => {
    try {
      await updatePhoneConfirmation(orderId, confirmed === 'oui');
      toast.success(`Confirmation: ${confirmed === 'oui' ? 'Oui' : 'Non'}`);
    } catch (error) {
      toast.error('Erreur lors de la mise à jour de la confirmation');
    }
  };

  const generateDeliveryPDF = (order: any) => {
    // Create PDF in A4 portrait format, content in top half
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const halfHeight = pageHeight / 2; // Use only top half
    const margin = 10;
    
    // Background color for header
    doc.setFillColor(240, 240, 240);
    doc.rect(0, 0, pageWidth, 30, 'F');
    
    // Company Name - Large and Bold
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('TAWAKUL', margin, 12);
    
    // Company tagline
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text('Vêtements de qualité premium', margin, 18);
    
    // Company phone
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(80, 80, 80);
    doc.text('Tél.: 25161292', margin, 23);
    
    // Delivery Receipt Title - Right side
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('BON DE LIVRAISON', pageWidth - margin, 12, { align: 'right' });
    
    // Order Number with box
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`N° ${order.id}`, pageWidth - margin, 19, { align: 'right' });
    
    // Date - Use current date
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    const formattedDate = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    doc.text(`Date BLF: ${formattedDate}`, pageWidth - margin, 25, { align: 'right' });
    
    // Reset text color
    doc.setTextColor(0, 0, 0);
    
    // Recipient Info Box - Smaller and centered
    const boxY = 35;
    const boxHeight = 28; // Smaller height
    const boxWidth = pageWidth - 8 * margin; // Narrower width
    const boxX = (pageWidth - boxWidth) / 2; // Center horizontally
    
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.4);
    doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 2, 2, 'S');
    
    // Recipient header with background
    doc.setFillColor(50, 50, 50);
    doc.roundedRect(boxX, boxY, boxWidth, 6, 2, 2, 'F');
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('NOM DE DESTINATAIRE:', boxX + 2, boxY + 4);
    
    // Recipient details - Compact spacing
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`Nom : ${order.customerInfo.prenom} ${order.customerInfo.nom}`, boxX + 2, boxY + 11);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    
    // Build address line without undefined values
    const addressParts = [
      order.customerInfo.adresse,
      order.customerInfo.ville,
      order.customerInfo.gouvernorat,
      order.customerInfo.codePostal
    ].filter(part => part && part !== 'undefined' && part.trim() !== '');
    
    const addressLine = addressParts.join(', ');
    doc.text(`ADR: ${addressLine}`, boxX + 2, boxY + 17);
    
    // Phone
    const phoneText = `TÉL: ${order.customerInfo.telephone || ''}`;
    doc.text(phoneText, boxX + 2, boxY + 22);
    
    // CIN if available
    if (order.customerInfo.cin && order.customerInfo.cin !== 'undefined') {
      doc.text(`CIN: ${order.customerInfo.cin}`, boxX + 2, boxY + 27);
    }
    
    // Table Header with background
    const tableY = 68; // Adjusted for smaller recipient box
    doc.setFillColor(230, 230, 230);
    doc.rect(margin, tableY, pageWidth - 2 * margin, 7, 'F');
    
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.rect(margin, tableY, pageWidth - 2 * margin, 7, 'S');
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Désignation', margin + 2, tableY + 5);
    doc.text('Qté', pageWidth - 50, tableY + 5, { align: 'center' });
    doc.text('Montant', pageWidth - margin - 2, tableY + 5, { align: 'right' });
    
    // Items with alternating background
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    let yPos = tableY + 7;
    
    order.items.forEach((item: any, index: number) => {
      // Alternating row colors
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(margin, yPos, pageWidth - 2 * margin, 7, 'F');
      }
      
      const itemText = `${item.name}${item.selectedSize ? ' (T:' + item.selectedSize + ')' : ''}`;
      doc.setTextColor(0, 0, 0);
      
      // Wrap text if too long
      const maxWidth = pageWidth - 65;
      const lines = doc.splitTextToSize(itemText, maxWidth);
      doc.text(lines, margin + 2, yPos + 5);
      
      doc.text(item.quantity.toString(), pageWidth - 50, yPos + 5, { align: 'center' });
      doc.text(`${(parseFloat(item.price) * item.quantity).toFixed(3)}`, pageWidth - margin - 2, yPos + 5, { align: 'right' });
      
      yPos += 7;
    });
    
    // Total section with highlight
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    
    yPos += 8;
    doc.setFillColor(240, 255, 240);
    doc.rect(pageWidth - 55, yPos - 6, 45, 8, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(0, 100, 0);
    doc.text('Total en DT:', pageWidth - 53, yPos);
    doc.setFontSize(10);
    doc.text(`${order.total.toFixed(3)} DT`, pageWidth - margin - 2, yPos, { align: 'right' });
    
    // Delivery company note
    yPos += 8;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Société de livraison : xxx', pageWidth / 2, yPos, { align: 'center' });
    
    // Footer section - positioned at half page
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.2);
    doc.line(margin, halfHeight - 20, pageWidth - margin, halfHeight - 20);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    doc.text('Merci pour votre confiance!', pageWidth / 2, halfHeight - 14, { align: 'center' });
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(100, 100, 100);
    doc.text('TAWAKUL - Vêtements de qualité premium', pageWidth / 2, halfHeight - 10, { align: 'center' });
    doc.text('Contact: Instagram @tawakul.tn', pageWidth / 2, halfHeight - 6, { align: 'center' });
    
    // Cut line at half page with scissors symbol
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.3);
    doc.line(0, halfHeight, pageWidth, halfHeight);
    
    // Add scissors symbol
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('✂', pageWidth / 2 - 2, halfHeight + 1.5); // Scissors symbol
    
    // Save PDF
    doc.save(`bon-livraison-${order.id}.pdf`);
    toast.success('PDF téléchargé avec succès!');
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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

      {/* Dashboard Content */}
      <section className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
              Tableau de bord
            </h1>
            <p className="text-muted-foreground mt-2">
              Bienvenue dans votre espace d'administration
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Commandes</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{getOrdersCount()}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-accent" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Produits</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{products.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <Package className="h-6 w-6 text-accent" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revenus Total</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)} DT
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-accent" />
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Orders */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground">Commandes récentes</h2>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Aucune commande pour le moment</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.slice().reverse().slice(0, 5).map((order) => (
                  <Card key={order.id} className="p-4 sm:p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-3">
                      {/* Mobile: Order Header */}
                      <div className="w-full sm:hidden flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-base">#{order.id}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.date).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-accent">{order.total.toFixed(2)} DT</p>
                          <p className="text-xs text-muted-foreground">
                            {order.items.length} article{order.items.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>

                      {/* Desktop: Order ID & Date */}
                      <div className="hidden sm:block flex-shrink-0 sm:w-16">
                        <p className="font-bold text-sm">#{order.id}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.date).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </p>
                      </div>

                      {/* Mobile: Customer Info */}
                      <div className="w-full sm:hidden bg-muted/30 rounded-lg p-3 mb-2">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <p className="text-sm font-semibold">
                              {order.customerInfo.prenom} {order.customerInfo.nom}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              📞 {order.customerInfo.telephone}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              📍 {order.customerInfo.gouvernorat}, {order.customerInfo.ville}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Desktop: Customer Info */}
                      <div className="hidden sm:block flex-shrink-0 sm:w-40">
                        <p className="text-sm font-semibold truncate">
                          {order.customerInfo.prenom} {order.customerInfo.nom}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {order.customerInfo.telephone}
                        </p>
                      </div>

                      {/* Address Info */}
                      <div className="hidden sm:block flex-shrink-0 sm:w-44">
                        <p className="text-sm font-medium truncate">
                          {order.customerInfo.gouvernorat}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {order.customerInfo.ville} • {order.customerInfo.codePostal}
                        </p>
                      </div>

                      {/* Product Images */}
                      <div className="hidden sm:block flex-shrink-0">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item: any, idx: number) => (
                            <div key={idx} className="w-10 h-10 rounded-lg overflow-hidden border-2 border-background shadow-sm">
                              <img 
                                src={imageMap[item.id] || item.image} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="w-10 h-10 rounded-lg bg-muted border-2 border-background flex items-center justify-center">
                              <span className="text-xs font-bold text-muted-foreground">+{order.items.length - 3}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Mobile: Product Names */}
                      <div className="w-full sm:hidden mb-3">
                        <p className="text-sm font-medium">
                          {order.items.map((item: any) => item.name).join(', ')}
                        </p>
                      </div>

                      {/* Desktop: Product Names */}
                      <div className="hidden sm:block flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {order.items.map((item: any) => item.name).join(', ')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} article{order.items.length > 1 ? 's' : ''}
                        </p>
                      </div>

                      {/* Desktop: Total */}
                      <div className="hidden sm:block flex-shrink-0 text-right sm:w-24">
                        <p className="text-lg font-bold text-accent">{order.total.toFixed(2)} DT</p>
                      </div>

                      {/* Phone Confirmation & Status */}
                      <div className="flex-shrink-0 w-full sm:w-auto">
                        {/* Mobile: Stacked layout */}
                        <div className="sm:hidden space-y-2">
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-1">Confirmation téléphone</div>
                            <Select 
                              value={order.phone_confirmed ? 'oui' : 'non'} 
                              onValueChange={(value) => handlePhoneConfirmationChange(order.id, value)}
                            >
                              <SelectTrigger className={`w-full h-9 text-sm font-semibold ${
                                order.phone_confirmed
                                  ? 'border-green-500 bg-green-50 text-green-700' 
                                  : 'border-red-500 bg-red-50 text-red-700'
                              }`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="non">Non</SelectItem>
                                <SelectItem value="oui">Oui</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-1">Statut de la commande</div>
                            <Select value={order.status} onValueChange={(value) => handleStatusChange(order.id, value)}>
                              <SelectTrigger className={`w-full h-9 text-sm font-semibold border-2 ${getStatusColor(order.status)}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                                    En attente
                                  </span>
                                </SelectItem>
                                <SelectItem value="confirme">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                    Confirmée
                                  </span>
                                </SelectItem>
                                <SelectItem value="return">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                                    Retour
                                  </span>
                                </SelectItem>
                                <SelectItem value="refuse">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                    Refusée
                                  </span>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                        </div>

                        {/* Desktop: Labels on same line */}
                        <div className="hidden sm:flex gap-2 mb-1">
                          <div className="text-xs text-muted-foreground w-28">Confirmation tél.</div>
                          <div className="text-xs text-muted-foreground w-36">Status</div>
                        </div>
                        {/* Desktop: Dropdowns on same line */}
                        <div className="hidden sm:flex gap-2">
                          {/* Phone Confirmation */}
                          <Select 
                            value={order.phone_confirmed ? 'oui' : 'non'} 
                            onValueChange={(value) => handlePhoneConfirmationChange(order.id, value)}
                          >
                            <SelectTrigger className={`w-28 h-8 text-xs font-semibold ${
                              order.phone_confirmed
                                ? 'border-green-500 bg-green-50 text-green-700' 
                                : 'border-red-500 bg-red-50 text-red-700'
                            }`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="non">Non</SelectItem>
                              <SelectItem value="oui">Oui</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          {/* Status Selector */}
                          <Select value={order.status} onValueChange={(value) => handleStatusChange(order.id, value)}>
                            <SelectTrigger className={`w-36 h-8 text-xs font-semibold border-2 ${getStatusColor(order.status)}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                                En attente
                              </span>
                            </SelectItem>
                            <SelectItem value="confirme">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                Confirmée
                              </span>
                            </SelectItem>
                            <SelectItem value="return">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                                Retour
                              </span>
                            </SelectItem>
                            <SelectItem value="refuse">
                              <span className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                Refusée
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        </div>
                      </div>
                    </div>
                    
                    {/* Download PDF Button - Separate row for better UX */}
                    {order.phone_confirmed === true && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => generateDeliveryPDF(order)}
                          className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-semibold"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Télécharger le bon de livraison (PDF)
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
