import primacyLogo from "@/assets/primacy-logo-new.jpeg";

interface LogoHeaderProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LogoHeader({ className = "", size = "md" }: LogoHeaderProps) {
  const sizeClasses = {
    sm: "h-8",
    md: "h-12", 
    lg: "h-16"
  };

  return (
    <img 
      src={primacyLogo} 
      alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
      className={`w-auto ${sizeClasses[size]} ${className}`}
      data-testid="primacy-logo"
    />
  );
}