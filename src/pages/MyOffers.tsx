import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Plus, ExternalLink, Trash2, Loader2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatDollar } from "@/lib/income-plan";
import { useToast } from "@/hooks/use-toast";
import AppLayout from "@/components/layout/AppLayout";

interface OfferRow {
  id: string;
  company_name: string;
  role_title: string;
  base_salary: number;
  ote: number;
  annual_quota: number;
  created_at: string;
}

export default function MyOffersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/"); return; }

    async function load() {
      const { data, error } = await supabase
        .from("offer_analyses")
        .select("id, company_name, role_title, base_salary, ote, annual_quota, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
        toast({ title: "Failed to load offers", variant: "destructive" });
      }
      setOffers((data as OfferRow[]) ?? []);
      setLoading(false);
    }
    load();
  }, [user, authLoading, navigate, toast]);

  const handleCopyLink = (id: string) => {
    const url = `${window.location.origin}/offer/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast({ title: "Link copied!" });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const { error } = await supabase.from("offer_analyses").delete().eq("id", id);
    if (error) {
      toast({ title: "Failed to delete", variant: "destructive" });
    } else {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      toast({ title: "Offer deleted" });
    }
    setDeletingId(null);
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Offers</h1>
            <p className="text-sm text-muted-foreground">
              Manage and share your candidate offer analyses.
            </p>
          </div>
          <Button className="gap-1.5" onClick={() => navigate("/offer-analysis")}>
            <Plus className="w-4 h-4" />
            New Offer
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : offers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 space-y-4"
          >
            <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground">No offers yet.</p>
            <Button variant="outline" onClick={() => navigate("/offer-analysis")}>
              Create your first offer analysis
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {offers.map((offer, i) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-lg border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">
                    {offer.role_title || "Untitled Role"}
                    {offer.company_name && (
                      <span className="text-muted-foreground font-normal"> · {offer.company_name}</span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    OTE {formatDollar(offer.ote)} · Quota {formatDollar(offer.annual_quota)} ·{" "}
                    {new Date(offer.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => handleCopyLink(offer.id)}
                  >
                    {copiedId === offer.id ? (
                      <Check className="w-4 h-4 text-primary" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  <Link to={`/offer/${offer.id}`}>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(offer.id)}
                    disabled={deletingId === offer.id}
                  >
                    {deletingId === offer.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
