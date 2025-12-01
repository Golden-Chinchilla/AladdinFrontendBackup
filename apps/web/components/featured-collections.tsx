import { FeaturedCollectionCard } from "./featured-collection-card";
import { Zap } from "lucide-react";

const collections = [
  {
    title: "Productivity Tools",
    description: "Agent collection to help you boost work efficiency, from automation to intelligent analysis.",
    gradient: "bg-gradient-to-br from-blue-400 to-purple-500",
    icon: <Zap className="w-8 h-8" />,
    linkText: "Explore Collection",
    linkColor: "text-blue-200"
  },
  {
    title: "Creative Assistants", 
    description: "Spark your creative inspiration, from content creation to design concepts, all in one place.",
    gradient: "bg-gradient-to-br from-pink-400 to-purple-500",
    icon: <Zap className="w-8 h-8" />,
    linkText: "Explore Collection",
    linkColor: "text-purple-200"
  },
  {
    title: "AI Agent Ecosystem",
    description: "Explore Github's AI Agent Builder and repositories in a 3D graph view.",
    gradient: "bg-gradient-to-br from-blue-400 to-purple-500",
    image: (
      <div className="flex items-center justify-center mb-4">
        <div className="w-20 h-20 relative">
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-pink-400 to-blue-400 opacity-60 animate-pulse"></div>
          <div className="absolute inset-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 opacity-80"></div>
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-purple-400 to-pink-400"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full"></div>
        </div>
      </div>
    ),
    linkText: "Explore Social Graph",
    linkColor: "text-blue-200",
    className: "lg:row-span-2"
  },
  {
    title: "Developer Tools",
    description: "Assistant collection for developers, including code optimization, API integration, and debugging tools.",
    gradient: "bg-gradient-to-br from-green-400 to-emerald-500",
    icon: <Zap className="w-8 h-8" />,
    linkText: "Explore Collection", 
    linkColor: "text-green-200"
  },
  {
    title: "Others",
    description: "Explore diverse agents for various tasks, from translation to specialized utilities.",
    gradient: "bg-gradient-to-br from-gray-100 to-gray-200",
    icon: <Zap className="w-8 h-8 text-gray-600" />,
    linkText: "Explore Collection",
    linkColor: "text-gray-700"
  }
];

export function FeaturedCollections() {
  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Featured Collections</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 grid-flow-row-dense">
        {collections.map((collection, index) => (
          <FeaturedCollectionCard key={collection.title} {...collection} />
        ))}
      </div>
    </section>
  );
}
