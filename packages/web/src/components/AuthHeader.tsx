import { useState, useEffect } from "react";
import { Plus, LogIn, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddRecipeForm, type NewRecipe } from "./recipe/AddRecipeForm";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export function AuthHeader() {
  const navigate = useNavigate();
  const { user, isAdmin, loading, signOut } = useAuth();
  
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Close modal automatically when user becomes logged in
  useEffect(() => {
    if (user && showLogin) {
      setShowLogin(false);
      setLoginEmail("");
      setLoginPassword("");
      setLoginError("");
    }
  }, [user, showLogin]);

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
      setLoginError(err.message || "Login failed");
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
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
      alert("Failed to add recipe: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <header className="mb-8 flex items-center justify-between">
      <div>
        <Link to="/" className="hover:opacity-80 transition-opacity">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Recipe Book</h1>
        </Link>
        <p className="text-muted-foreground">
          Discover delicious recipes from around the world
        </p>
      </div>
      
      <div className="flex items-center gap-2">
        {loading ? (
          <div className="h-9 w-20 animate-pulse bg-muted rounded-md" />
        ) : user ? (
          <>
            {isAdmin && (
              <AddRecipeForm
                onSubmit={handleAddRecipe}
                trigger={
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Recipe
                  </Button>
                }
              />
            )}
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={() => setShowLogin(true)}>
            <LogIn className="h-4 w-4 mr-2" />
            Login
          </Button>
        )}
      </div>

      {showLogin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg w-full max-w-md shadow-xl border">
            <h2 className="text-xl font-semibold mb-4">Admin Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="login-email" className="text-sm font-medium">
                  Email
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
                  Password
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
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoggingIn}>
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
