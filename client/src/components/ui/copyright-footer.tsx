interface CopyrightFooterProps {
  className?: string;
}

export function CopyrightFooter({ className = "" }: CopyrightFooterProps) {
  return (
    <footer className={`mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center ${className}`}>
      <div className="space-y-2">
        <p className="text-xs font-montserrat" style={{ color: '#333333' }}>
          © 2025 <span className="font-montserrat font-bold">Primacy In-Home Care</span>. In Partnership with <span className="font-montserrat font-bold">Primacy Group Australia</span> and <span className="font-montserrat font-bold">MyCareTeam.online</span>. All rights reserved.
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600">
          Comprehensive Healthcare Management Platform • Version 2.0 • Powered by AI
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600">
          Built with ❤️ for the Indian Healthcare Community
        </p>
      </div>
    </footer>
  );
}