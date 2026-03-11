import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
  requiredRole?: "rep" | "manager";
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
  const { user, loading, userRole } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;
  if (!userRole) return <Navigate to="/select-role" replace />;
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to={userRole === "manager" ? "/manager" : "/dashboard"} replace />;
  }

  return <>{children}</>;
}
