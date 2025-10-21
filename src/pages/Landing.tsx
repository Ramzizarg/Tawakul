import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import logo from "@/assets/logo.png";
import loadingGif from "../../logo/loading gif.gif";

export default function Landing() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Preload products in background for faster /shop page load
  useProducts();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    };
    return currentTime.toLocaleDateString('fr-FR', options);
  };

  const handleEnter = () => {
    navigate("/shop");
  };

  return (
    <div 
      className="relative min-h-screen w-full overflow-hidden cursor-pointer"
      onClick={handleEnter}
    >
      {/* Background with Loading GIF */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${loadingGif})`,
        }}
      >
      </div>
      
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative z-20 flex items-center justify-center min-h-screen px-4 sm:px-6 md:px-8">
        <div className="text-center space-y-8 sm:space-y-10 md:space-y-12 max-w-2xl w-full">
          {/* Main Logo/Brand */}
          <div className="space-y-4 sm:space-y-6">
            <div className="flex justify-center">
              <img 
                src={logo} 
                alt="TAWAKUL" 
                className="h-20 sm:h-28 md:h-36 lg:h-44 w-auto drop-shadow-2xl transition-all duration-300"
              />
            </div>
            
            {/* Location and Time */}
            <p className="text-white/90 text-xs sm:text-sm md:text-base font-light px-4">
              Tunis, TN | {formatDate()}
            </p>
          </div>

          {/* Enter Text */}
          <div className="space-y-4 sm:space-y-5 pt-6 sm:pt-8 md:pt-12">
            <div className="space-y-3 sm:space-y-4">
              <p className="text-white text-lg sm:text-xl md:text-2xl lg:text-3xl font-light animate-pulse">
                Click to enter
              </p>
              
              {/* Arabic Text */}
              <p className="text-white/80 text-sm sm:text-base md:text-lg font-light" dir="rtl">
                انقر للدخول
              </p>
              
              {/* French Text */}
              <p className="text-white/80 text-sm sm:text-base md:text-lg font-light">
                Cliquez pour entrer.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Decoration */}
      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-10 w-full px-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-white/60 text-xs sm:text-sm">
          <span>© 2025 TAWAKUL</span>
          <span className="hidden sm:inline">•</span>
          <span>All rights reserved</span>
        </div>
      </div>
    </div>
  );
}
