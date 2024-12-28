import { Loader2 } from "lucide-react";

export const Loading = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-4">
      <div className="relative">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <div className="absolute -top-4 -left-4 text-2xl animate-bounce delay-100">❄</div>
        <div className="absolute -top-4 -right-4 text-2xl animate-bounce delay-200">❄</div>
        <div className="absolute -bottom-4 -left-4 text-2xl animate-bounce delay-300">❄</div>
        <div className="absolute -bottom-4 -right-4 text-2xl animate-bounce delay-400">❄</div>
      </div>
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );
};