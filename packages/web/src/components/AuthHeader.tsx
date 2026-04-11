import { useState, useEffect } from "react";
import { Plus, LogIn, LogOut, Languages, Menu, X as CloseIcon, ChevronDown } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddRecipeForm, type NewRecipe } from "./recipe/AddRecipeForm";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export function AuthHeader() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, isAdmin, loading, signOut } = useAuth();
  
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close modal automatically when user becomes logged in
  useEffect(() => {
    if (user && showLogin) {
      setShowLogin(false);
      setLoginEmail("");
      setLoginPassword("");
      setLoginError("");
    }
  }, [user, showLogin]);

  // Close mobile menu when window is resized
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 640) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (authError) throw authError;
      // Success is handled by the useEffect watching 'user' above
    } catch (err: any) {
      console.error("Login error:", err);
      setLoginError(err.message || t("common.loginFailed"));
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    setIsMenuOpen(false);
    navigate("/");
  };

  const handleAddRecipe = async (recipe: NewRecipe, imageFile: File | null) => {
    try {
      console.log("AuthHeader: Adding new recipe...");
      let imageUrl = "";

      if (imageFile) {
        const fileName = `${Date.now()}_${imageFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("recipe-images")
          .upload(fileName, imageFile);
        if (uploadError) throw uploadError;
        
        const { data: urlData } = supabase.storage
          .from("recipe-images")
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
      const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token || supabaseKey;

      const response = await fetch(`${supabaseUrl}/rest/v1/recipes`, {
        method: 'POST',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          title: recipe.title,
          description: recipe.description,
          imageUrl,
          category: recipe.category,
          cookingTime: recipe.cookingTime,
          difficulty: recipe.difficulty,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Insert failed: ${errorText}`);
      }

      console.log("AuthHeader: Recipe added successfully");
      window.location.reload(); 
    } catch (err) {
      console.error("Failed to add recipe:", err);
      alert(t("recipe.addFailed") + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <header className="mb-8 flex flex-col gap-6 relative">
      {/* Desktop Navigation */}
      <div className="hidden sm:flex items-center justify-end gap-4">
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <Select
            value={i18n.language}
            onValueChange={(lng) => i18n.changeLanguage(lng)}
          >
            <SelectTrigger className="w-[120px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bg">Български</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-9 w-20 animate-pulse bg-muted rounded-md" />
          ) : user ? (
            <Button variant="outline" onClick={handleLogout} className="h-9 px-4">
              <LogOut className="h-4 w-4 mr-2" />
              {t("common.logout")}
            </Button>
          ) : (
            <Button variant="outline" onClick={() => {
              setShowLogin(true);
            }} className="h-9 px-4">
              <LogIn className="h-4 w-4 mr-2" />
              {t("common.login")}
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link to="/" className="hover:opacity-80 transition-opacity" onClick={() => setIsMenuOpen(false)}>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{t("common.recipeBook")}</h1>
          </Link>
          <p className="text-sm sm:text-base text-muted-foreground">
            {t("common.recipeBookSubtitle")}
          </p>
        </div>
        
        {/* Mobile Burger Menu Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="sm:hidden relative z-50"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <CloseIcon className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <>
          {/* Dark Backdrop */}
          <div 
            className="sm:hidden fixed inset-0 bg-black/50 z-40 animate-in fade-in duration-200"
            onClick={() => setIsMenuOpen(false)}
          />
          
          {/* Menu Content */}
          <div className="sm:hidden absolute top-[-10px] left-0 right-0 z-50 bg-background border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col divide-y">
              {/* Header inside menu for context */}
              <div className="p-4 flex items-center justify-between bg-muted/20">
                <span className="font-bold text-lg">{t("common.menu") || "Menu"}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsMenuOpen(false)}
                  className="h-8 w-8"
                >
                  <CloseIcon className="h-5 w-5" />
                </Button>
              </div>

              {/* Language Selection Row */}
              <Select
                value={i18n.language}
                onValueChange={(lng) => {
                  i18n.changeLanguage(lng);
                  setIsMenuOpen(false);
                }}
              >
                <SelectTrigger className="w-full h-auto p-4 flex items-center justify-between border-none bg-transparent hover:bg-muted/50 rounded-none shadow-none transition-colors [&>span]:line-clamp-none [&>span]:flex [&>span]:items-center [&>span]:w-full">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg text-primary">
                      <Languages className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold">{t("common.language")}</span>
                  </div>
                  <div className="text-muted-foreground flex items-center ml-auto mr-4 h-full">
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bg">Български</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
              
              {/* Auth Action Row */}
              <div className="p-2">
                {loading ? (
                  <div className="h-11 w-full animate-pulse bg-muted rounded-lg" />
                ) : user ? (
                  <Button 
                    variant="ghost" 
                    onClick={handleLogout} 
                    className="w-full justify-start h-12 px-3 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all"
                  >
                    <div className="bg-destructive/10 p-2 rounded-lg mr-3">
                      <LogOut className="h-5 w-5" />
                    </div>
                    <span className="font-semibold">{t("common.logout")}</span>
                  </Button>
                ) : (
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      setShowLogin(true);
                      setIsMenuOpen(false);
                    }} 
                    className="w-full justify-start h-12 px-3 hover:bg-primary/10 hover:text-primary rounded-lg transition-all"
                  >
                    <div className="bg-primary/10 p-2 rounded-lg mr-3">
                      <LogIn className="h-5 w-5" />
                    </div>
                    <span className="font-semibold">{t("common.login")}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add Recipe Button (Standalone line) */}
      {!loading && user && isAdmin && (
        <div className="w-full relative z-30">
          <AddRecipeForm
            onSubmit={handleAddRecipe}
            trigger={
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                {t("recipe.addRecipe")}
              </Button>
            }
          />
        </div>
      )}

      {showLogin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg w-full max-w-md shadow-xl border">
            <h2 className="text-xl font-semibold mb-4">{t("common.adminLogin")}</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="login-email" className="text-sm font-medium">
                  {t("common.email")}
                </label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="login-password" className="text-sm font-medium">
                  {t("common.password")}
                </label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              {loginError && (
                <p className="text-sm text-destructive">{loginError}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowLogin(false)}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={isLoggingIn}>
                  {isLoggingIn ? t("common.loggingIn") : t("common.login")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
