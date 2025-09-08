import logoPath from "../assets/primacy-logo.jpg";

interface BrandedHeaderProps {
  title: string;
  subtitle?: string;
  showLogo?: boolean;
  className?: string;
}

export function BrandedHeader({ title, subtitle, showLogo = true, className = "" }: BrandedHeaderProps) {
  return (
    <div className={`flex items-center space-x-4 ${className}`}>
      {showLogo && (
        <img 
          src={logoPath} 
          alt="Primacy In-Home Care" 
          className="h-16 w-16 object-contain flex-shrink-0"
          data-testid="logo-primacy"
        />
      )}
      <div className="flex-1">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
        {subtitle && (
          <p className="text-sm md:text-base text-muted-foreground mt-1">{subtitle}</p>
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
    <div className="border-b bg-gradient-to-r from-orange-50 to-orange-100 p-4 md:p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
        <img 
          src={logoPath} 
          alt="Primacy In-Home Care" 
          className={`${compact ? 'h-12 w-12' : 'h-16 w-16'} object-contain flex-shrink-0`}
          data-testid="form-logo-primacy"
        />
        <div className="flex-1">
          <h2 className={`${compact ? 'text-xl' : 'text-2xl'} font-bold text-gray-900`}>
            {formTitle}
          </h2>
          {formDescription && (
            <p className="text-sm text-gray-600 mt-1">{formDescription}</p>
          )}
          <div className="text-xs text-gray-500 mt-2">
            <span className="font-medium">Primacy In-Home Care</span>
            <span className="mx-2">•</span>
            <span>In Partnership with Primacy Group Australia</span>
            <span className="mx-2">•</span>
            <span>Powered by MyCareTeam.online</span>
          </div>
        </div>
      </div>
    </div>
  );
}