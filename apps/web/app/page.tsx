"use client";

import { useState } from "react";
import { SearchHeader } from "@/components/search-header";
import { CategoryNav } from "@/components/category-nav";
import { FeaturedCollections } from "@/components/featured-collections";
import { PopularAgents } from "@/components/popular-agents";
import { AllAgents } from "@/components/all-agents";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-6 py-8">
        <SearchHeader 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <CategoryNav 
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
        <FeaturedCollections />
        <PopularAgents 
          searchQuery={searchQuery}
          agentClassification={activeCategory}
        />
        <AllAgents 
          searchQuery={searchQuery}
          agentClassification={activeCategory}
        />
      </div>
    </div>
  );
}
