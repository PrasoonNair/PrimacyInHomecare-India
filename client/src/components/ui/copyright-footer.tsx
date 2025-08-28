interface CopyrightFooterProps {
  className?: string;
}

export function CopyrightFooter({ className = "" }: CopyrightFooterProps) {
  return (
    <footer className={`mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center ${className}`}>
      <div className="space-y-2">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          MyCareTeam CMS v1.1 - Secure Healthcare Management Platform
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500">
          © 2025 Primacy In-Home Care. In Partnership with Primacy Group Australia. All rights reserved.
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-600">
          Powered by MyCareTeam.online - Comprehensive Healthcare Management System
        </p>
      </div>
    </footer>
  );
}