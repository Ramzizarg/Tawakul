import { Link } from "react-router-dom";
import { Truck, Clock, Headphones } from "lucide-react";

export const Footer = () => {
  return (
    <>
      {/* Footer */}
      <footer className="bg-black border-t border-border py-12 sm:py-16">
        <div className="container mx-auto px-3 sm:px-4">
          {/* Single Row Layout */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
            {/* Expédition gratuite */}
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <Truck className="h-8 w-8 sm:h-10 sm:w-10 text-accent" />
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-white">Expédition gratuite</h3>
              <p className="text-xs text-gray-400">Livraison gratuite à partir de 200 TND</p>
            </div>
            
            {/* Livraison rapide */}
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <Clock className="h-8 w-8 sm:h-10 sm:w-10 text-accent" />
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-white">Livraison rapide</h3>
              <p className="text-xs text-gray-400">Faites livrer vos vêtements rapidement</p>
            </div>
            
            {/* Assistance 24/7 */}
            <div className="text-center space-y-2 col-span-2 md:col-span-1">
              <div className="flex justify-center">
                <Headphones className="h-8 w-8 sm:h-10 sm:w-10 text-accent" />
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-white">Assistance 24/7</h3>
              <p className="text-xs text-gray-400">Nous vous assistons 24/7</p>
            </div>

            {/* Nos avantages */}
            <div className="text-center space-y-2 col-span-2 md:col-span-1 lg:col-span-1">
              <h3 className="font-bold text-white mb-2 text-sm">Nos avantages</h3>
              <div className="flex flex-wrap justify-center gap-2 mb-2">
                <div className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs font-medium text-white">
                  💳 Prix bas
                </div>
                <div className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs font-medium text-white">
                  💰 Retours faciles
                </div>
                <div className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs font-medium text-white">
                  📦 Livraison rapide
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <a href="https://instagram.com/tawakul.tn/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors" aria-label="Suivez-nous sur Instagram">
                  <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <span className="text-xs text-white font-medium">Instagram</span>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-800 pt-6 text-center">
            <p className="text-sm text-gray-400">&copy; 2025 TAWAKUL. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </>
  );
};
