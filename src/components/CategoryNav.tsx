import { Button } from "@/components/ui/button";

interface CategoryNavProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const categories = ["All", "T-Shirts", "Hoodies", "Pullovers", "Jackets", "Shirts"];

export const CategoryNav = ({ activeCategory, onCategoryChange }: CategoryNavProps) => {
  return (
    <nav className="flex gap-1 sm:gap-2 overflow-x-auto justify-center scrollbar-hide">
      {categories.map((category) => (
        <Button
          key={category}
          variant={activeCategory === category ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category)}
          className="transition-[var(--transition-smooth)] text-xs px-2 py-1 h-7 whitespace-nowrap"
        >
          {category}
        </Button>
      ))}
    </nav>
  );
};
