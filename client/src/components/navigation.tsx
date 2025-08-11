import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Stethoscope, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function Navigation() {
  const { user, isAuthenticated } = useAuth();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const navItems = isAuthenticated ? [
    { href: "/", label: "Home" },
    { href: user?.role === "doctor" ? "/doctor-dashboard" : "/booking", label: user?.role === "doctor" ? "Dashboard" : "Book Appointment" },
    ...(user?.role !== "doctor" ? [{ href: "/register", label: "Profile" }] : []),
  ] : [
    { href: "#home", label: "Home" },
    { href: "#services", label: "Services" },
    { href: "#about", label: "About" },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <Stethoscope className="text-medical-blue h-8 w-8" />
              <span className="font-bold text-lg sm:text-xl text-slate-800">Dr. Wangyle's Teleclinic</span>
            </Link>
            <div className="hidden md:flex space-x-6">
              {navItems.map((item) => (
                <Link 
                  key={item.href}
                  href={item.href}
                  className="text-slate-600 hover:text-medical-blue transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="hidden sm:inline text-sm text-slate-600">
                  Welcome, {user?.firstName || 'User'}
                </span>
                <Button 
                  onClick={handleLogout}
                  data-testid="button-logout"
                  variant="outline"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button 
                  onClick={handleLogin}
                  data-testid="button-login"
                  variant="ghost"
                  className="text-slate-600 hover:text-medical-blue font-medium"
                >
                  Login
                </Button>
                <Button 
                  onClick={handleLogin}
                  data-testid="button-signup"
                  className="bg-medical-blue text-white hover:bg-blue-700 transition-colors"
                >
                  Sign Up
                </Button>
              </>
            )}
            
            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col space-y-4 mt-4">
                  {navItems.map((item) => (
                    <Link 
                      key={item.href}
                      href={item.href}
                      className="text-slate-600 hover:text-medical-blue transition-colors py-2"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {isAuthenticated && (
                    <Button 
                      onClick={handleLogout}
                      variant="outline"
                      className="mt-4"
                    >
                      Logout
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
