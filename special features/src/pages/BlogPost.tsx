import { useParams, Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, User, Tag, Menu, LogIn } from "lucide-react";
import { getArticleBySlug } from "@/data/blogArticles";
import { Logo } from "@/components/Logo";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { BlogSidebar } from "@/components/BlogSidebar";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card } from "@/components/ui/card";

const BlogPost = () => {
  const { slug } = useParams();
  const article = slug ? getArticleBySlug(slug) : undefined;

  if (!article) {
    return <Navigate to="/blog" replace />;
  }

  const levelConfig = {
    1: { label: "Beginner", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
    2: { label: "Intermediate", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    3: { label: "Advanced", color: "bg-primary/10 text-primary border-primary/30" }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen block lg:flex w-full bg-gradient-dark overflow-x-hidden">
        <BlogSidebar />
        
        <div className="flex-1 min-w-0">
          {/* Header */}
          <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SidebarTrigger className="lg:hidden shrink-0">
                    <Menu className="w-5 h-5" />
                  </SidebarTrigger>
                  <Logo />
                </div>
                <div className="flex gap-1.5 sm:gap-2 shrink-0">
                  <Link to="/blog">
                    <Button variant="secondary" size="sm" className="text-xs sm:text-sm px-2.5 sm:px-4">
                      <span className="hidden xs:inline">All Articles</span>
                      <span className="xs:hidden">Articles</span>
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="secondary" size="sm" className="text-xs sm:text-sm px-2.5 sm:px-4">
                      Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </header>

          {/* Article Header */}
          <article className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-4xl">
              {/* Cover Image */}
              {article.image && (
                <div className="mb-8 -mx-4 sm:mx-0">
                  <img 
                    src={article.image} 
                    alt={article.title}
                    className="w-full h-[300px] sm:h-[400px] object-cover rounded-none sm:rounded-xl shadow-2xl border-y sm:border border-border"
                  />
                </div>
              )}

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <Badge variant="outline" className={`${levelConfig[article.level].color} text-sm px-4 py-1.5`}>
                  {levelConfig[article.level].label}
                </Badge>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{article.readTime}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">
                    {new Date(article.publishDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span className="font-medium">{article.author}</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-serif font-bold text-foreground mb-6 sm:mb-8 leading-[1.1] break-words">
                {article.title}
              </h1>

              {/* Excerpt */}
              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground mb-8 sm:mb-10 leading-relaxed font-light border-l-4 border-primary pl-4 sm:pl-6">
                {article.excerpt}
              </p>

              {/* Keywords */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-12 sm:mb-16 pb-8 sm:pb-10 border-b border-border/50">
                <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                {article.keywords.map((keyword, idx) => (
                  <span key={idx} className="text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/5 border border-primary/20 text-foreground font-medium hover:bg-primary/10 transition-colors">
                    {keyword}
                  </span>
                ))}
              </div>

              {/* Content */}
              <div className="prose prose-invert prose-base sm:prose-lg md:prose-xl max-w-none overflow-x-hidden">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mt-10 sm:mt-12 mb-4 sm:mb-6 scroll-mt-20 break-words">{children}</h1>,
                    h2: ({ children, ...props }) => {
                      const id = (props as any).id || '';
                      return <h2 id={id} className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-foreground mt-8 sm:mt-10 mb-4 sm:mb-5 scroll-mt-20 break-words">{children}</h2>;
                    },
                    h3: ({ children, ...props }) => {
                      const id = (props as any).id || '';
                      return <h3 id={id} className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-serif font-semibold text-foreground mt-6 sm:mt-8 mb-3 sm:mb-4 scroll-mt-20 break-words">{children}</h3>;
                    },
                    p: ({ children }) => <p className="text-foreground/90 text-base sm:text-lg leading-relaxed mb-5 sm:mb-6 break-words">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc space-y-2 sm:space-y-3 mb-5 sm:mb-6 ml-5 sm:ml-6 text-foreground/90 text-base sm:text-lg">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal space-y-2 sm:space-y-3 mb-5 sm:mb-6 ml-5 sm:ml-6 text-foreground/90 text-base sm:text-lg">{children}</ol>,
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                    strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
                    em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-primary pl-6 py-2 italic text-muted-foreground my-8 text-xl bg-primary/5 rounded-r-lg">
                        {children}
                      </blockquote>
                    ),
                    code: ({ children }) => (
                      <code className="bg-muted px-2 sm:px-3 py-1 rounded text-sm sm:text-base text-primary font-mono border border-primary/20 break-all">
                        {children}
                      </code>
                    ),
                    hr: () => <hr className="my-8 sm:my-12 border-border/50" />,
                    table: ({ children }) => (
                      <Card className="overflow-hidden my-8 shadow-lg border-border">
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[600px]">
                            {children}
                          </table>
                        </div>
                      </Card>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-gradient-to-r from-primary/20 to-amber-500/20 border-b-2 border-primary/30">
                        {children}
                      </thead>
                    ),
                    tbody: ({ children }) => <tbody className="divide-y divide-border">{children}</tbody>,
                    tr: ({ children }) => (
                      <tr className="border-b border-border hover:bg-muted/30 transition-colors">
                        {children}
                      </tr>
                    ),
                    th: ({ children }) => (
                      <th className="px-6 py-4 text-left font-bold text-foreground">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="px-6 py-4 text-foreground/90">
                        {children}
                      </td>
                    ),
                  }}
                >
                  {article.content}
                </ReactMarkdown>
              </div>

              {/* CTA at end of article */}
              <div className="mt-12 sm:mt-16 p-6 sm:p-10 rounded-2xl bg-gradient-to-br from-primary/10 via-amber-500/10 to-primary/10 border-2 border-primary/30 shadow-glow">
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-foreground mb-3 sm:mb-4">
                  Ready to Apply This Knowledge?
                </h3>
                <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                  Get unlimited AI-powered trading signals to help you pass prop firm challenges and trade profitably.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a 
                    href="https://wa.me/message/SBVXGLCIBM3JI1" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button size="lg" variant="secondary" className="w-full text-base">
                      💬 Chat on WhatsApp
                    </Button>
                  </a>
                  <Link to="/auth" className="flex-1">
                    <Button size="lg" variant="outline" className="w-full text-base">
                      <LogIn className="w-5 h-5 mr-2" />
                      Login / Sign Up
                    </Button>
                  </Link>
                  <Link to="/" className="flex-1">
                    <Button size="lg" className="w-full bg-gradient-gold hover:opacity-90 transition-opacity text-base">
                      Start Using eclever AI
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* Footer */}
          <footer className="py-8 px-4 border-t border-border">
            <div className="container mx-auto max-w-6xl text-center text-sm text-muted-foreground">
              <p>© 2025 eclever. All rights reserved.</p>
              <p className="mt-2">
                Trading involves risk. Past performance doesn't guarantee future results.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default BlogPost;