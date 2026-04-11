import { createBrowserRouter, RouterProvider, Navigate, useParams } from "react-router-dom";
import { createRoot } from "react-dom/client";
import { RecipeList } from "./components/RecipeList";
import { RecipeDetail } from "./components/recipe/RecipeDetail";
import { AuthHeader } from "./components/AuthHeader";
import { AuthProvider } from "./context/AuthContext";
import "./i18n";
import "./styles/globals.css";

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="container mx-auto px-4 py-8 max-w-7xl">
    <AuthHeader />
    {children}
  </div>
);

const RecipeDetailWrapper = () => {
  const { id } = useParams();
  return <RecipeDetail recipeId={id || ""} />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Layout>
        <RecipeList />
      </Layout>
    ),
  },
  {
    path: "/recipe/:id",
    element: (
      <Layout>
        <RecipeDetailWrapper />
      </Layout>
    ),
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
