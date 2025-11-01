import { Link, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, TrendingUp, BookOpen, Sparkles, Menu } from "lucide-react";
import { blogArticles } from "@/data/blogArticles";
import { Logo } from "@/components/Logo";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { BlogSidebar } from "@/components/BlogSidebar";

const Blog = () => {
  const [searchParams] = useSearchParams();
  const levelFilter = searchParams.get('level');
  
  const levelConfig = {
    1: { label: "Beginner", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
    2: { label: "Intermediate", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    3: { label: "Advanced", color: "bg-primary/10 text-primary border-primary/30" }
  };

  // Filter articles by level if specified
  const filteredArticles = levelFilter 
    ? blogArticles.filter(article => article.level === parseInt(levelFilter))
    : blogArticles;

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
                <Link to="/" className="shrink-0">
                  <Button variant="secondary" size="sm" className="text-xs sm:text-sm px-3 sm:px-4">
                    Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </header>

          {/* Hero Section */}
          <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-background/50">
            <div className="container mx-auto max-w-5xl text-center space-y-4 sm:space-y-6">
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 sm:px-5 py-2 mb-2 sm:mb-4">
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-xs sm:text-sm font-medium text-primary tracking-wide">Trading Education Hub</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-serif font-bold text-foreground leading-tight px-4">
                Master Prop Trading<br />
                <span className="bg-gradient-gold bg-clip-text text-transparent">& AI Signals</span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-light px-4">
                Expert guides, strategies, and insights to help you pass prop firm challenges and trade profitably with eclever's AI-powered signals.
              </p>
              {levelFilter && (
                <div className="pt-4">
                  <Badge variant="outline" className={`${levelConfig[parseInt(levelFilter) as 1 | 2 | 3]?.color} text-sm px-4 py-1.5`}>
                    Showing {levelConfig[parseInt(levelFilter) as 1 | 2 | 3]?.label} Articles
                  </Badge>
                </div>
              )}
            </div>
          </section>

          {/* Featured Stats */}
          <section className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8 border-y border-border bg-card/30">
            <div className="container mx-auto max-w-6xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                <Link to="/blog?level=1">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50 hover:bg-background/70 transition-colors cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">Level 1</div>
                      <div className="text-sm text-muted-foreground">Prop Firm Basics</div>
                    </div>
                  </div>
                </Link>
                <Link to="/blog?level=2">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50 hover:bg-background/70 transition-colors cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">Level 2</div>
                      <div className="text-sm text-muted-foreground">AI Trading Strategies</div>
                    </div>
                  </div>
                </Link>
                <Link to="/blog?level=3">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50 hover:bg-background/70 transition-colors cursor-pointer">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">Level 3</div>
                      <div className="text-sm text-muted-foreground">Long-Term Success</div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </section>

          {/* Articles Grid */}
          <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-6xl">
              <div className="mb-8 sm:mb-12">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                  {levelFilter ? `Level ${levelFilter} Articles` : 'Latest Articles'}
                </h2>
                <p className="text-base sm:text-lg text-muted-foreground font-light">
                  One article published daily • Comprehensive SEO-optimized guides
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {filteredArticles.map((article) => (
                  <Link key={article.id} to={`/blog/${article.slug}`} className="group">
                    <Card className="h-full hover:shadow-glow transition-all duration-500 hover:scale-[1.03] hover:border-primary/50 bg-card border-border overflow-hidden">
                      <div className="h-2 bg-gradient-gold transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                      <CardHeader className="space-y-4 pb-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`${levelConfig[article.level].color} text-xs px-3 py-1`}>
                            {levelConfig[article.level].label}
                          </Badge>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="font-medium">{article.readTime}</span>
                          </div>
                        </div>
                        <CardTitle className="text-xl md:text-2xl font-serif leading-tight group-hover:text-primary transition-colors duration-300">
                          {article.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-3 text-base leading-relaxed">
                          {article.excerpt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground font-medium">{article.author}</span>
                          <span className="text-muted-foreground">
                            {new Date(article.publishDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {article.keywords.slice(0, 3).map((keyword, idx) => (
                            <span key={idx} className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground font-medium">
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-border bg-card/30">
            <div className="container mx-auto max-w-4xl text-center space-y-4 sm:space-y-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                Ready to Pass Your Prop Firm Challenge?
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
                Get unlimited AI-powered sniper signals, multi-timeframe analysis, and SMS alerts to help you succeed in prop trading.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center px-4">
                <a 
                  href="https://wa.me/message/SBVXGLCIBM3JI1" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center"
                >
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    💬 Chat on WhatsApp
                  </Button>
                </a>
                <Link to="/auth">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Login / Sign Up
                  </Button>
                </Link>
                <Link to="/">
                  <Button size="lg" className="bg-gradient-gold hover:opacity-90 transition-opacity w-full sm:w-auto">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Start Trading with AI
                  </Button>
                </Link>
              </div>
            </div>
          </section>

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

export default Blog;