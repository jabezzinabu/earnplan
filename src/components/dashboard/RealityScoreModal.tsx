import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import RealityScoreCard from "@/components/onboarding/RealityScoreCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerClose } from "@/components/ui/drawer";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
}

export default function RealityScoreModal({ open, onOpenChange, compPlan, assumptions }: Props) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="px-4 pb-6 pt-2">
          <div className="flex justify-end mb-2">
            <DrawerClose asChild>
              <button className="p-1 rounded-full hover:bg-secondary transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </DrawerClose>
          </div>
          <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 border-0 bg-transparent shadow-none">
        <RealityScoreCard compPlan={compPlan} assumptions={assumptions} />
      </DialogContent>
    </Dialog>
  );
}
