import logoPath from "../assets/primacy-logo.jpg";

interface BrandedHeaderProps {
  title: string;
  subtitle?: string;
  showLogo?: boolean;
  className?: string;
}

export function BrandedHeader({ title, subtitle, showLogo = true, className = "" }: BrandedHeaderProps) {
  return (
    <div className={`flex items-center space-x-6 fade-in ${className}`}>
      {showLogo && (
        <div className="relative">
          <img 
            src={logoPath} 
            alt="Primacy In-Home Care" 
            className="h-16 w-16 object-contain flex-shrink-0 rounded-xl shadow-lg transition-transform duration-200 hover:scale-105"
            data-testid="logo-primacy"
          />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full shadow-sm"></div>
        </div>
      )}
      <div className="flex-1">
        <h1 className="text-2xl md:text-3xl xl:text-4xl font-bold text-foreground tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm md:text-base text-muted-foreground mt-2 font-medium">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

interface BrandedFormHeaderProps {
  formTitle: string;
  formDescription?: string;
  compact?: boolean;
}

export function BrandedFormHeader({ formTitle, formDescription, compact = false }: BrandedFormHeaderProps) {
  return (
    <div className="border-b border-border/20 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 p-6 md:p-8 backdrop-blur-sm">
      <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-8">
        <div className="relative">
          <img 
            src={logoPath} 
            alt="Primacy In-Home Care" 
            className={`${compact ? 'h-14 w-14' : 'h-20 w-20'} object-contain flex-shrink-0 rounded-xl shadow-lg transition-transform duration-200 hover:scale-105`}
            data-testid="form-logo-primacy"
          />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full shadow-sm animate-pulse"></div>
        </div>
        <div className="flex-1">
          <h2 className={`${compact ? 'text-xl' : 'text-2xl'} xl:text-3xl font-bold text-foreground tracking-tight`}>
            {formTitle}
          </h2>
          {formDescription && (
            <p className="text-sm md:text-base text-muted-foreground mt-2 font-medium">{formDescription}</p>
          )}
          <div className="text-xs text-muted-foreground mt-3 space-x-1">
            <span className="font-semibold text-primary">Primacy In-Home Care</span>
            <span className="mx-2 text-border">•</span>
            <span>In Partnership with Primacy Group Australia</span>
            <span className="mx-2 text-border">•</span>
            <span className="text-secondary font-medium">Powered by MyCareTeam.online</span>
          </div>
        </div>
      </div>
    </div>
  );
}