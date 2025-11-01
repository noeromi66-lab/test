import { Info, HelpCircle, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ReactNode } from "react";

export const InBriefBox = ({ children }: { children: ReactNode }) => (
  <Card className="my-8 p-6 bg-gradient-to-br from-primary/10 to-amber-500/10 border-2 border-primary/30 shadow-glow">
    <div className="flex items-start gap-4">
      <div className="shrink-0 w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/40">
        <Info className="w-6 h-6 text-primary" />
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-bold text-foreground mb-3 font-serif">In Brief</h3>
        <div className="text-foreground/90 leading-relaxed space-y-2">
          {children}
        </div>
      </div>
    </div>
  </Card>
);

export const TableOfContents = ({ items }: { items: Array<{ title: string; id: string }> }) => (
  <Card className="my-8 p-6 bg-card/50 border-border">
    <h3 className="text-xl font-bold text-foreground mb-4 font-serif flex items-center gap-2">
      <span>📑</span> Table of Contents
    </h3>
    <ol className="space-y-2.5">
      {items.map((item, index) => (
        <li key={index}>
          <a 
            href={`#${item.id}`}
            className="text-primary hover:text-primary/80 transition-colors flex items-start gap-2 group"
          >
            <span className="shrink-0 font-semibold">{index + 1}.</span>
            <span className="group-hover:underline">{item.title}</span>
          </a>
        </li>
      ))}
    </ol>
  </Card>
);

export const FAQSection = ({ items }: { items: Array<{ question: string; answer: string }> }) => (
  <div className="my-12" id="faq">
    <h2 className="text-3xl font-bold text-foreground mb-6 font-serif flex items-center gap-3">
      <HelpCircle className="w-8 h-8 text-primary" />
      Frequently Asked Questions
    </h2>
    <div className="space-y-4">
      {items.map((item, index) => (
        <Card key={index} className="p-6 bg-card/50 border-border hover:border-primary/30 transition-colors">
          <h3 className="text-lg font-bold text-foreground mb-3 flex items-start gap-2">
            <span className="text-primary shrink-0">Q:</span>
            <span>{item.question}</span>
          </h3>
          <p className="text-foreground/80 leading-relaxed pl-6">
            <span className="text-primary font-bold">A:</span> {item.answer}
          </p>
        </Card>
      ))}
    </div>
  </div>
);

export const ExternalResources = ({ links }: { links: Array<{ title: string; url: string }> }) => (
  <Card className="my-8 p-6 bg-muted/30 border-border">
    <h3 className="text-xl font-bold text-foreground mb-4 font-serif flex items-center gap-2">
      <ExternalLink className="w-5 h-5 text-primary" />
      External Resources
    </h3>
    <ul className="space-y-3">
      {links.map((link, index) => (
        <li key={index}>
          <a 
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 transition-colors flex items-center gap-2 group"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span className="group-hover:underline">{link.title}</span>
          </a>
        </li>
      ))}
    </ul>
  </Card>
);

export const Quote = ({ children, author }: { children: ReactNode; author?: string }) => (
  <blockquote className="my-8 pl-6 py-4 border-l-4 border-primary bg-primary/5 rounded-r-lg">
    <p className="text-xl italic text-foreground/90 mb-2">{children}</p>
    {author && (
      <footer className="text-sm text-muted-foreground">— {author}</footer>
    )}
  </blockquote>
);

export const ContentImage = ({ src, alt, caption }: { src: string; alt: string; caption?: string }) => (
  <figure className="my-8">
    <img 
      src={src} 
      alt={alt}
      className="w-full rounded-lg shadow-lg border border-border"
    />
    {caption && (
      <figcaption className="text-sm text-muted-foreground mt-3 text-center italic">
        {caption}
      </figcaption>
    )}
  </figure>
);

export const RelatedArticles = ({ articles }: { articles: Array<{ title: string; slug: string }> }) => (
  <Card className="my-8 p-6 bg-card/50 border-border">
    <h3 className="text-xl font-bold text-foreground mb-4 font-serif">Related Articles</h3>
    <ul className="space-y-3">
      {articles.map((article, index) => (
        <li key={index}>
          <a 
            href={`/blog/${article.slug}`}
            className="text-primary hover:text-primary/80 transition-colors flex items-center gap-2 group"
          >
            <span className="text-2xl">→</span>
            <span className="group-hover:underline">{article.title}</span>
          </a>
        </li>
      ))}
    </ul>
  </Card>
);