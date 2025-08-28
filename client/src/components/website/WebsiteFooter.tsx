import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { 
  Heart, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Twitter, 
  Linkedin, 
  Facebook,
  ArrowRight
} from "lucide-react";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

interface FooterLink {
  label: string;
  route: string;
  external?: boolean;
}

const footerSections = {
  platform: {
    title: "Platform",
    links: [
      { label: "Features", route: "/user-friendly-overview" },
      { label: "Pricing", route: "/productivity-dashboard" },
      { label: "Demo", route: "/system-dashboard" },
      { label: "Documentation", route: "/user-friendly-dashboard" }
    ] as FooterLink[]
  },
  solutions: {
    title: "Solutions",
    links: [
      { label: "Care Management", route: "/care-plans" },
      { label: "Staff Management", route: "/staff-management" },
      { label: "Quality Assurance", route: "/quality-assurance" },
      { label: "Mobile Care", route: "/mobile-features" }
    ] as FooterLink[]
  },
  company: {
    title: "Company",
    links: [
      { label: "About Us", route: "/user-friendly-overview" },
      { label: "Careers", route: "/careers" },
      { label: "Contact", route: "/contact" },
      { label: "Blog", route: "/blog", external: true }
    ] as FooterLink[]
  },
  support: {
    title: "Support",
    links: [
      { label: "Help Center", route: "/help" },
      { label: "Training", route: "/training" },
      { label: "Community", route: "/community", external: true },
      { label: "Status", route: "/status", external: true }
    ] as FooterLink[]
  }
};

export default function WebsiteFooter() {
  const [, navigate] = useLocation();

  const handleLinkClick = (link: FooterLink) => {
    if (link.external) {
      window.open(link.route, '_blank');
    } else {
      navigate(link.route);
    }
  };

  return (
    <footer className="bg-primacy-blue text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img 
                src={primacyLogo}
                alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
                className="h-16 w-auto"
              />
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Comprehensive healthcare management platform designed for the Indian healthcare ecosystem. 
              Streamline operations, optimize care delivery, and improve patient outcomes.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <Mail className="w-4 h-4 text-primacy-green" />
                <span>contact@primacykeralahealthcare.in</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <Phone className="w-4 h-4 text-primacy-green" />
                <span>+91 471 2345678</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <MapPin className="w-4 h-4 text-primacy-green" />
                <span>Thiruvananthapuram, Kochi, Kozhikode, Thrissur, Kottayam</span>
              </div>
            </div>
          </div>

          {/* Footer Links */}
          {Object.entries(footerSections).map(([key, section]) => (
            <div key={key}>
              <h4 className="font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-3">
                {section.links.map((link, index) => (
                  <li key={index}>
                    <button
                      onClick={() => handleLinkClick(link)}
                      className="text-gray-300 hover:text-white transition-colors text-sm text-left w-full flex items-center gap-1 group"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {link.label}
                      {link.external && (
                        <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    Stay Updated with Healthcare Innovation
                  </h4>
                  <p className="text-gray-300 text-sm">
                    Get the latest updates on healthcare management trends, platform features, and industry insights.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="border-gray-600 text-white hover:bg-gray-700"
                    onClick={() => navigate('/newsletter')}
                    data-testid="newsletter-signup"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Subscribe
                  </Button>
                  <Button
                    onClick={() => navigate('/contact')}
                    data-testid="contact-sales"
                  >
                    Contact Sales
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <p className="text-sm text-gray-400">
                © 2025 Primacy In-Home Care. In Partnership with Primacy Group Australia and MyCareTeam.online. All rights reserved.
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <button 
                  onClick={() => navigate('/privacy')}
                  className="hover:text-gray-300 transition-colors"
                  data-testid="privacy-policy"
                >
                  Privacy Policy
                </button>
                <button 
                  onClick={() => navigate('/terms')}
                  className="hover:text-gray-300 transition-colors"
                  data-testid="terms-of-service"
                >
                  Terms of Service
                </button>
                <button 
                  onClick={() => navigate('/cookies')}
                  className="hover:text-gray-300 transition-colors"
                  data-testid="cookie-policy"
                >
                  Cookie Policy
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">Follow us:</span>
              <div className="flex items-center gap-3">
                <button 
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
                  onClick={() => window.open('https://twitter.com/primacycare', '_blank')}
                  data-testid="social-twitter"
                >
                  <Twitter className="w-4 h-4 text-gray-300" />
                </button>
                <button 
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
                  onClick={() => window.open('https://linkedin.com/company/primacy-care', '_blank')}
                  data-testid="social-linkedin"
                >
                  <Linkedin className="w-4 h-4 text-gray-300" />
                </button>
                <button 
                  className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors"
                  onClick={() => window.open('https://facebook.com/primacycare', '_blank')}
                  data-testid="social-facebook"
                >
                  <Facebook className="w-4 h-4 text-gray-300" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}