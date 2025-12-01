"use client";

import { Button } from "@/components/ui/button";

interface CategoryNavProps {
  activeCategory?: string;
  onCategoryChange?: (category: string) => void;
}

const categories = [
  "All Categories",
  "Personal Assistant",
  "Visual Designer1", 
  "Marketing Expert",
  "Biotech Analyst",
  "Financial Analyst",
  "Mathematician",
  "Prediction Market Analyst",
  "Software",
];

export function CategoryNav({ activeCategory = "All Categories", onCategoryChange }: CategoryNavProps) {
  return (
    <div className="flex gap-6 mb-12 overflow-x-auto pb-2">
      {categories.map((category) => (
        <Button
          key={category}
          onClick={() => onCategoryChange?.(category)}
          variant="ghost"
          className={`whitespace-nowrap px-1 py-2 text-sm font-medium transition-colors relative ${
            activeCategory === category
              ? "text-blue-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {category}
          {activeCategory === category && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
          )}
        </Button>
      ))}
    </div>
  );
}
