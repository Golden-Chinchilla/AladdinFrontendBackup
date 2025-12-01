import { ArrowRight } from "lucide-react";

interface FeaturedCollectionCardProps {
  title: string;
  description: string;
  gradient: string;
  icon?: React.ReactNode;
  image?: React.ReactNode;
  linkText: string;
  linkColor: string;
  className?: string;
}

export function FeaturedCollectionCard({
  title,
  description,
  gradient,
  icon,
  image,
  linkText,
  linkColor,
  className
}: FeaturedCollectionCardProps) {
  return (
    <div className={`relative p-6 rounded-xl ${gradient} text-white overflow-hidden ${className || ""}`}>
      <div className="relative z-10">
        {icon && <div className="mb-4">{icon}</div>}
        {image && <div className="mb-4">{image}</div>}
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-sm opacity-90 mb-4 leading-relaxed">{description}</p>
        <a 
          href="#" 
          className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${linkColor}`}
        >
          {linkText}
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
