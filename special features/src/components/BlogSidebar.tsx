import { Home, BookOpen, LogIn, Sparkles, TrendingUp, Target } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Login / Signup", url: "/auth", icon: LogIn },
  { title: "All Articles", url: "/blog", icon: BookOpen },
];

const levelItems = [
  { title: "Level 1: Prop Firm Basics", url: "/blog?level=1", icon: TrendingUp, level: 1 },
  { title: "Level 2: AI Trading", url: "/blog?level=2", icon: Sparkles, level: 2 },
  { title: "Level 3: Long-Term Success", url: "/blog?level=3", icon: Target, level: 3 },
];

export function BlogSidebar() {
  const { open } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  return (
    <Sidebar className={`${open ? "w-64" : "w-14"} hidden lg:block`} collapsible="icon">
      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link 
                      to={item.url}
                      className={isActive(item.url) ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted/50"}
                    >
                      <item.icon className="w-4 h-4" />
                      {open && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Blog Levels */}
        <SidebarGroup>
          <SidebarGroupLabel>Content Levels</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {levelItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link 
                      to={item.url}
                      className="hover:bg-muted/50"
                    >
                      <item.icon className="w-4 h-4" />
                      {open && <span className="text-xs">{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* CTA Section */}
        {open && (
          <div className="p-4 mt-4 mx-2 rounded-lg bg-gradient-to-r from-primary/10 to-amber-500/10 border border-primary/30 space-y-2">
            <h4 className="text-sm font-semibold text-foreground mb-2">Start Trading</h4>
            <p className="text-xs text-muted-foreground mb-3">
              Get unlimited AI signals
            </p>
            <Link to="/">
              <button className="w-full text-xs py-2 px-3 rounded-md bg-gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity mb-2">
                Try eclever Free
              </button>
            </Link>
            <a 
              href="https://wa.me/message/SBVXGLCIBM3JI1" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block w-full"
            >
              <button className="w-full text-xs py-2 px-3 rounded-md bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 font-medium transition-colors">
                💬 WhatsApp Support
              </button>
            </a>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}