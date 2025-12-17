import { cn } from "@/lib/utils";
import { Eye } from "lucide-react";

export const Logo = ({ className }: { className?: string }) => {
  return (
    <Eye className={cn("text-primary", className)} />
  );
};
