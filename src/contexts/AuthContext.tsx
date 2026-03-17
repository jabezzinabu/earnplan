import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";
import type { Tier } from "@/lib/tier";

const DEMO_FULL_ACCESS_EMAILS = ["jabezzinabu@gmail.com"];

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  userRole: "rep" | "manager" | null;
  tier: Tier;
  profile: { display_name: string; email: string; avatar_url: string } | null;
  signOut: () => Promise<void>;
  setRole: (role: "rep" | "manager") => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  userRole: null,
  tier: "free",
  profile: null,
  signOut: async () => {},
  setRole: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<"rep" | "manager" | null>(null);
  const [tier, setTier] = useState<Tier>("free");
  const [profile, setProfile] = useState<AuthContextValue["profile"]>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Fetch profile and role with setTimeout to avoid deadlock
          setTimeout(async () => {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("display_name, email, avatar_url, tier")
              .eq("user_id", session.user.id)
              .single();
            if (profileData) {
              setProfile(profileData);
              const isDemoUser = DEMO_FULL_ACCESS_EMAILS.includes(session.user.email?.toLowerCase() || "");
              setTier(isDemoUser ? "team" : ((profileData.tier as Tier) || "free"));
            }

            const { data: roleData } = await supabase
              .from("user_roles")
              .select("role")
              .eq("user_id", session.user.id)
              .single();
            if (roleData) setUserRole(roleData.role as "rep" | "manager");
            setLoading(false);
          }, 0);
        } else {
          setProfile(null);
          setUserRole(null);
          setTier("free");
          setLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setUserRole(null);
    setTier("free");
  };

  const setRole = async (role: "rep" | "manager") => {
    if (!user) return;
    await supabase.from("user_roles").upsert(
      { user_id: user.id, role },
      { onConflict: "user_id,role" }
    );
    setUserRole(role);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, userRole, tier, profile, signOut, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
