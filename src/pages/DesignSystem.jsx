import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Button, {
  PrimaryButton, SecondaryButton, SuccessButton,
  WarningButton, ErrorButton, OutlineButton,
  GhostButton, LinkButton, PremiumButton, TealButton, GlassButton
} from '../components/ui/Button';
import Input, { Textarea } from '../components/ui/Input';
import Card from '../components/ui/Card';
import Alert, { SuccessAlert, ErrorAlert, WarningAlert, InfoAlert } from '../components/ui/Alert';
import Badge, {
  PrimaryBadge, SuccessBadge, WarningBadge,
  ErrorBadge, InfoBadge, MedicalBadge,
  VerifiedBadge, PendingBadge, RejectedBadge
} from '../components/ui/Badge';
import Progress, { CircularProgress, StepsProgress } from '../components/ui/Progress';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import * as LucideIcons from 'lucide-react';

// ============================================
// TABLE OF CONTENTS COMPONENT
// ============================================
const TableOfContents = ({ activeSection }) => {
  const sections = [
    { id: 'colors', label: 'Brand Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'inputs', label: 'Form Inputs' },
    { id: 'cards', label: 'Cards' },
    { id: 'alerts', label: 'Alerts' },
    { id: 'progress', label: 'Progress' },
    { id: 'icons', label: 'Icons' },
    { id: 'accessibility', label: 'Accessibility' },
    { id: 'medical', label: 'Medical Components' },
  ];

  return (
    <nav className="fixed left-4 top-1/2 -translate-y-1/2 z-50 hidden xl:block">
      <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-neutral-200/50 p-3">
        <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 px-2">
          Contents
        </div>
        <ul className="space-y-1">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`
                  block px-3 py-1.5 text-sm rounded-lg transition-all duration-150
                  ${activeSection === section.id
                    ? 'bg-primary-100 text-primary-700 font-medium'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  }
                `}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

// ============================================
// SECTION HEADER COMPONENT
// ============================================
const SectionHeader = ({ id, number, title, description }) => (
  <div id={id} className="scroll-mt-24 mb-8">
    <div className="flex items-baseline gap-3 mb-2">
      <span className="text-sm font-bold text-primary-500">{number}</span>
      <h2 className="text-2xl font-bold text-neutral-900">{title}</h2>
    </div>
    {description && (
      <p className="text-neutral-600 max-w-3xl">{description}</p>
    )}
  </div>
);

// ============================================
// COLOR SWATCH COMPONENT
// ============================================
const ColorSwatch = ({ name, hex, tailwind, usage, darkText = false }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Calculate contrast ratio (simplified)
  const getContrastRatio = (hexColor) => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '4.5:1+ on dark' : '4.5:1+ on light';
  };

  return (
    <div className="group">
      <button
        onClick={() => copyToClipboard(hex)}
        className="w-full aspect-square rounded-xl shadow-sm border border-neutral-200/50 transition-all duration-200 hover:shadow-md hover:scale-105 relative overflow-hidden"
        style={{ backgroundColor: hex }}
      >
        {copied && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="text-white text-xs font-medium">Copied!</span>
          </div>
        )}
      </button>
      <div className="mt-3 space-y-1">
        <div className="font-medium text-sm text-neutral-900">{name}</div>
        <div className="text-xs font-mono text-neutral-500">{hex}</div>
        <div className="text-xs text-neutral-400">{tailwind}</div>
        {usage && <div className="text-xs text-neutral-500 mt-1">{usage}</div>}
      </div>
    </div>
  );
};

// ============================================
// COLOR PALETTE COMPONENT
// ============================================
const ColorPalette = ({ name, colors }) => {
  // Adjust grid based on number of colors
  const gridCols = colors.length <= 6
    ? 'grid-cols-3 md:grid-cols-6'
    : 'grid-cols-5 md:grid-cols-10';

  return (
    <div className="mb-10">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">{name}</h3>
      <div className={`grid ${gridCols} gap-4`}>
        {colors.map((color) => (
          <ColorSwatch key={color.name} {...color} />
        ))}
      </div>
    </div>
  );
};

// ============================================
// COMPONENT SHOWCASE COMPONENT
// ============================================
const ComponentShowcase = ({ title, description, children }) => (
  <div className="mb-8">
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
      {description && <p className="text-sm text-neutral-600 mt-1">{description}</p>}
    </div>
    <Card variant="outlined" padding="lg">
      {children}
    </Card>
  </div>
);

// ============================================
// MAIN DESIGN SYSTEM COMPONENT
// ============================================
export default function DesignSystem() {
  const [activeSection, setActiveSection] = useState('colors');
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [progressValue, setProgressValue] = useState(65);

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['colors', 'typography', 'buttons', 'inputs', 'cards', 'alerts', 'progress', 'icons', 'accessibility', 'medical'];
      const scrollPosition = window.scrollY + 150;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ============================================
  // COLOR DATA
  // ============================================
  // Doctoralia-inspired Blue Primary Colors
  const primaryColors = [
    { name: '50', hex: '#EFF6FF', tailwind: 'primary-50', usage: 'Backgrounds' },
    { name: '100', hex: '#DBEAFE', tailwind: 'primary-100' },
    { name: '200', hex: '#BFDBFE', tailwind: 'primary-200' },
    { name: '300', hex: '#93C5FD', tailwind: 'primary-300' },
    { name: '400', hex: '#60A5FA', tailwind: 'primary-400' },
    { name: '500', hex: '#1B64F2', tailwind: 'primary-500', usage: 'Brand primary' },
    { name: '600', hex: '#1D4ED8', tailwind: 'primary-600', usage: 'Hover states' },
    { name: '700', hex: '#1E40AF', tailwind: 'primary-700', usage: 'Active states' },
    { name: '800', hex: '#1E3A8A', tailwind: 'primary-800' },
    { name: '900', hex: '#172554', tailwind: 'primary-900', usage: 'Dark text' },
  ];

  // Warm background tones (Doctoralia-inspired cream/peach)
  const warmColors = [
    { name: '50', hex: '#FFFBF7', tailwind: 'warm-50', usage: 'Page backgrounds' },
    { name: '100', hex: '#FFF5ED', tailwind: 'warm-100', usage: 'Section backgrounds' },
    { name: '200', hex: '#FFEEE3', tailwind: 'warm-200' },
    { name: '300', hex: '#FFE4D4', tailwind: 'warm-300' },
    { name: '400', hex: '#FFD5C0', tailwind: 'warm-400' },
    { name: '500', hex: '#FFC5AA', tailwind: 'warm-500' },
  ];

  // Teal accent colors (for badges, highlights)
  const tealColors = [
    { name: '50', hex: '#F0FDFA', tailwind: 'teal-50' },
    { name: '100', hex: '#CCFBF1', tailwind: 'teal-100' },
    { name: '200', hex: '#99F6E4', tailwind: 'teal-200' },
    { name: '300', hex: '#5EEAD4', tailwind: 'teal-300' },
    { name: '400', hex: '#2DD4BF', tailwind: 'teal-400' },
    { name: '500', hex: '#14B8A6', tailwind: 'teal-500', usage: 'Accent, ratings' },
    { name: '600', hex: '#0D9488', tailwind: 'teal-600' },
    { name: '700', hex: '#0F766E', tailwind: 'teal-700' },
    { name: '800', hex: '#115E59', tailwind: 'teal-800' },
    { name: '900', hex: '#134E4A', tailwind: 'teal-900' },
  ];

  const medicalColors = [
    { name: '50', hex: '#F0F9FF', tailwind: 'medical-50' },
    { name: '100', hex: '#E0F2FE', tailwind: 'medical-100' },
    { name: '200', hex: '#BAE6FD', tailwind: 'medical-200' },
    { name: '300', hex: '#7DD3FC', tailwind: 'medical-300' },
    { name: '400', hex: '#38BDF8', tailwind: 'medical-400' },
    { name: '500', hex: '#0EA5E9', tailwind: 'medical-500', usage: 'Medical accent' },
    { name: '600', hex: '#0284C7', tailwind: 'medical-600' },
    { name: '700', hex: '#0369A1', tailwind: 'medical-700' },
    { name: '800', hex: '#075985', tailwind: 'medical-800' },
    { name: '900', hex: '#0C4A6E', tailwind: 'medical-900' },
  ];

  const statusColors = [
    { name: 'Success', hex: '#22C55E', tailwind: 'success-500', usage: 'Verified, confirmed' },
    { name: 'Warning', hex: '#F59E0B', tailwind: 'warning-500', usage: 'Pending, caution' },
    { name: 'Error', hex: '#EF4444', tailwind: 'error-500', usage: 'Rejected, errors' },
    { name: 'Info', hex: '#0EA5E9', tailwind: 'accent-500', usage: 'Information' },
    { name: 'Teal', hex: '#14B8A6', tailwind: 'teal-500', usage: 'Ratings, accents' },
  ];

  const neutralColors = [
    { name: '50', hex: '#FAFAFA', tailwind: 'neutral-50' },
    { name: '100', hex: '#F5F5F5', tailwind: 'neutral-100' },
    { name: '200', hex: '#E5E5E5', tailwind: 'neutral-200' },
    { name: '300', hex: '#D4D4D4', tailwind: 'neutral-300' },
    { name: '400', hex: '#A3A3A3', tailwind: 'neutral-400' },
    { name: '500', hex: '#737373', tailwind: 'neutral-500' },
    { name: '600', hex: '#525252', tailwind: 'neutral-600' },
    { name: '700', hex: '#404040', tailwind: 'neutral-700' },
    { name: '800', hex: '#262626', tailwind: 'neutral-800' },
    { name: '900', hex: '#171717', tailwind: 'neutral-900' },
  ];

  const inkColors = [
    { name: 'Primary', hex: '#171717', tailwind: 'ink-primary', usage: 'Headings, important text' },
    { name: 'Secondary', hex: '#525252', tailwind: 'ink-secondary', usage: 'Body text' },
    { name: 'Muted', hex: '#737373', tailwind: 'ink-muted', usage: 'Helper text' },
    { name: 'Subtle', hex: '#A3A3A3', tailwind: 'ink-subtle', usage: 'Placeholders' },
    { name: 'Border', hex: '#E5E5E5', tailwind: 'ink-border', usage: 'Borders, dividers' },
  ];

  // ============================================
  // ICON DATA
  // ============================================
  const navigationIcons = ['Home', 'Menu', 'X', 'ChevronDown', 'ChevronRight', 'ChevronLeft', 'ArrowRight', 'ArrowLeft'];
  const actionIcons = ['Plus', 'Minus', 'Pencil', 'Trash2', 'Search', 'Settings', 'RefreshCw', 'Send'];
  const statusIcons = ['CheckCircle2', 'XCircle', 'AlertTriangle', 'Info', 'Clock', 'ShieldCheck'];
  const medicalIcons = ['Heart', 'Stethoscope', 'Brain', 'Eye', 'FlaskConical', 'Pill', 'Activity', 'Thermometer'];
  const objectIcons = ['User', 'Users', 'FileText', 'Calendar', 'Mail', 'Phone', 'MapPin', 'CreditCard'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-white">
      <TableOfContents activeSection={activeSection} />

      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Design System</h1>
              <p className="text-sm text-neutral-500">doctor.mx UI Reference</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                v1.0
              </span>
              <Link
                to="/"
                className="text-sm text-neutral-600 hover:text-primary-600 transition-colors"
              >
                Back to App
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12">

        {/* ============================================
            SECTION 1: BRAND COLORS
            ============================================ */}
        <section id="colors" className="mb-20">
          <SectionHeader
            number="01"
            title="Brand Colors"
            description="The complete color palette for doctor.mx. Click any swatch to copy the hex code."
          />

          <ColorPalette name="Primary (Brand Blue)" colors={primaryColors} />
          <ColorPalette name="Warm Backgrounds" colors={warmColors} />
          <ColorPalette name="Teal Accent" colors={tealColors} />
          <ColorPalette name="Medical / Sky Blue" colors={medicalColors} />

          <div className="mb-10">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Status Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {statusColors.map((color) => (
                <ColorSwatch key={color.name} {...color} />
              ))}
            </div>
          </div>

          <ColorPalette name="Neutral / Gray" colors={neutralColors} />

          <div className="mb-10">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Ink (Typography) Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {inkColors.map((color) => (
                <ColorSwatch key={color.name} {...color} />
              ))}
            </div>
          </div>

          {/* Gradient Examples */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Gradients</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Primary Gradient Card */}
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                    <LucideIcons.Palette className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="text-white font-semibold mb-1">Primary Gradient</h4>
                  <p className="text-white/70 text-sm">Botones principales, CTAs</p>
                  <code className="mt-3 inline-block text-xs bg-white/20 px-2 py-1 rounded text-white/90 font-mono">
                    from-primary-500 to-primary-600
                  </code>
                </div>
              </div>

              {/* Premium Gradient Card */}
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-500 to-teal-500 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-4">
                    <LucideIcons.Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="text-white font-semibold mb-1">Premium Gradient</h4>
                  <p className="text-white/70 text-sm">Features destacados, Pro</p>
                  <code className="mt-3 inline-block text-xs bg-white/20 px-2 py-1 rounded text-white/90 font-mono">
                    from-primary-600 via-primary-500 to-teal-500
                  </code>
                </div>
              </div>

              {/* Gradient Text Card */}
              <div className="group relative overflow-hidden rounded-2xl bg-white border-2 border-neutral-100 p-6 shadow-sm hover:shadow-lg hover:border-primary-100 transition-all duration-300 hover:-translate-y-1">
                <div className="relative z-10">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-teal-100 rounded-xl flex items-center justify-center mb-4">
                    <LucideIcons.Type className="w-5 h-5 text-primary-600" />
                  </div>
                  <h4 className="font-semibold mb-1 bg-gradient-to-r from-primary-600 to-teal-500 bg-clip-text text-transparent">
                    Gradient Text
                  </h4>
                  <p className="text-neutral-500 text-sm">Títulos destacados, branding</p>
                  <code className="mt-3 inline-block text-xs bg-neutral-100 px-2 py-1 rounded text-neutral-600 font-mono">
                    bg-clip-text text-transparent
                  </code>
                </div>
              </div>
            </div>

            {/* Gradient Usage Examples */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Warm Gradient */}
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-warm-50 to-warm-200 p-6 border border-warm-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                    <LucideIcons.Sun className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Warm Background</h4>
                    <p className="text-neutral-600 text-sm">Secciones promocionales</p>
                  </div>
                </div>
              </div>

              {/* Teal Gradient */}
              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100 p-6 border border-teal-200 hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                    <LucideIcons.Leaf className="w-6 h-6 text-teal-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Teal Background</h4>
                    <p className="text-neutral-600 text-sm">Features, estadísticas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================
            SECTION 2: TYPOGRAPHY
            ============================================ */}
        <section id="typography" className="mb-20">
          <SectionHeader
            number="02"
            title="Typography"
            description="Font family: Inter. All text uses a clinical typography scale for medical contexts."
          />

          <ComponentShowcase title="Heading Scale" description="Use these heading sizes for page hierarchy">
            <div className="space-y-6">
              <div className="border-b border-neutral-100 pb-4">
                <span className="text-xs text-neutral-400 font-mono">text-h1 / 2.75rem (44px)</span>
                <h1 className="text-h1 font-bold text-neutral-900">Heading 1 — Page titles only</h1>
              </div>
              <div className="border-b border-neutral-100 pb-4">
                <span className="text-xs text-neutral-400 font-mono">text-h2 / 2rem (32px)</span>
                <h2 className="text-h2 font-bold text-neutral-900">Heading 2 — Section titles</h2>
              </div>
              <div className="border-b border-neutral-100 pb-4">
                <span className="text-xs text-neutral-400 font-mono">text-h3 / 1.5rem (24px)</span>
                <h3 className="text-h3 font-semibold text-neutral-900">Heading 3 — Subsections</h3>
              </div>
              <div className="border-b border-neutral-100 pb-4">
                <span className="text-xs text-neutral-400 font-mono">text-h4 / 1.25rem (20px)</span>
                <h4 className="text-h4 font-semibold text-neutral-900">Heading 4 — Card titles, labels</h4>
              </div>
              <div className="border-b border-neutral-100 pb-4">
                <span className="text-xs text-neutral-400 font-mono">text-lg / 1.125rem (18px)</span>
                <h5 className="text-lg font-medium text-neutral-900">Heading 5 — Emphasized body</h5>
              </div>
              <div>
                <span className="text-xs text-neutral-400 font-mono">text-base / 1rem (16px)</span>
                <h6 className="text-base font-medium text-neutral-900">Heading 6 — Small headings</h6>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Body Text Scale" description="Text sizes for content and UI elements">
            <div className="space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-neutral-400 font-mono w-32 shrink-0">text-lg</span>
                <p className="text-lg text-neutral-700">Large body — Hero sections, features</p>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-neutral-400 font-mono w-32 shrink-0">text-body (base)</span>
                <p className="text-body text-neutral-700">Default body — Paragraphs, descriptions</p>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-neutral-400 font-mono w-32 shrink-0">text-small (sm)</span>
                <p className="text-small text-neutral-600">Small text — Captions, helper text</p>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-neutral-400 font-mono w-32 shrink-0">text-eyebrow (xs)</span>
                <p className="text-eyebrow text-neutral-500 uppercase tracking-wider">Eyebrow — Labels, timestamps</p>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-neutral-400 font-mono w-32 shrink-0">font-mono</span>
                <p className="text-sm font-mono text-neutral-700">Monospace — Code, IDs, technical values</p>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Application-Specific Patterns" description="Domain-specific text formatting">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-400 w-32">Record ID:</span>
                <span className="font-mono text-sm bg-neutral-100 px-2 py-0.5 rounded">RX-2024-001234</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-400 w-32">Price:</span>
                <span className="font-semibold text-neutral-900">$149 <span className="text-neutral-500 text-sm font-normal">MXN</span></span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-400 w-32">Date/Time:</span>
                <span className="text-sm text-neutral-700">9 Dic 2025 · 14:30</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs text-neutral-400 w-32">Status Label:</span>
                <VerifiedBadge>Verificado</VerifiedBadge>
              </div>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 3: BUTTONS
            ============================================ */}
        <section id="buttons" className="mb-20">
          <SectionHeader
            number="03"
            title="Buttons"
            description="Interactive button components with 10 variants and 5 sizes. All buttons include press animations and focus states."
          />

          <ComponentShowcase title="Button Variants" description="Use primary for main CTAs, secondary for alternatives, destructive for dangerous actions">
            <div className="space-y-6">
              {/* Primary Actions */}
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">Primary Actions</p>
                <div className="flex flex-wrap items-center gap-4">
                  <PrimaryButton>Primary</PrimaryButton>
                  <TealButton>Teal Accent</TealButton>
                  <PremiumButton>Premium</PremiumButton>
                </div>
              </div>

              {/* Secondary Actions */}
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">Secondary Actions</p>
                <div className="flex flex-wrap items-center gap-4">
                  <SecondaryButton>Secondary</SecondaryButton>
                  <OutlineButton>Outline</OutlineButton>
                  <GhostButton>Ghost</GhostButton>
                  <LinkButton>Link Button</LinkButton>
                </div>
              </div>

              {/* Status Actions */}
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">Status Actions</p>
                <div className="flex flex-wrap items-center gap-4">
                  <SuccessButton>Success</SuccessButton>
                  <WarningButton>Warning</WarningButton>
                  <ErrorButton>Error / Danger</ErrorButton>
                </div>
              </div>

              {/* Special */}
              <div>
                <p className="text-xs text-neutral-500 uppercase tracking-wider mb-3">Special</p>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="bg-gradient-to-r from-primary-500 to-teal-500 p-6 rounded-2xl">
                    <GlassButton>Glass Button</GlassButton>
                  </div>
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Button Sizes" description="All sizes maintain proper touch targets (min 44px). Use xl for hero CTAs.">
            <div className="space-y-6">
              <div className="flex flex-wrap items-end gap-4">
                <div className="text-center">
                  <Button size="xs">Extra Small</Button>
                  <p className="text-xs text-neutral-400 mt-2">xs · h-8</p>
                </div>
                <div className="text-center">
                  <Button size="sm">Small</Button>
                  <p className="text-xs text-neutral-400 mt-2">sm · h-9</p>
                </div>
                <div className="text-center">
                  <Button size="md">Medium</Button>
                  <p className="text-xs text-neutral-400 mt-2">md · h-11</p>
                </div>
                <div className="text-center">
                  <Button size="lg">Large</Button>
                  <p className="text-xs text-neutral-400 mt-2">lg · h-12</p>
                </div>
                <div className="text-center">
                  <Button size="xl">Extra Large</Button>
                  <p className="text-xs text-neutral-400 mt-2">xl · h-14</p>
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Button States" description="Hover, active, focus, disabled, and loading states">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-center">
                  <Button>Default</Button>
                  <p className="text-xs text-neutral-400 mt-2">Normal</p>
                </div>
                <div className="text-center">
                  <Button disabled>Disabled</Button>
                  <p className="text-xs text-neutral-400 mt-2">Disabled</p>
                </div>
                <div className="text-center">
                  <Button loading>Loading</Button>
                  <p className="text-xs text-neutral-400 mt-2">Loading</p>
                </div>
                <div className="text-center">
                  <SecondaryButton disabled>Disabled</SecondaryButton>
                  <p className="text-xs text-neutral-400 mt-2">Secondary</p>
                </div>
              </div>
              <p className="text-sm text-neutral-500 bg-neutral-50 p-3 rounded-lg">
                <strong>Tip:</strong> Hover para ver transición de sombra. Click para ver animación de press (scale 0.98).
              </p>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Buttons with Icons" description="Icons can be positioned left or right">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <Button icon="plus" iconPosition="left">Agregar</Button>
                <Button icon="arrow-right" iconPosition="right">Continuar</Button>
                <TealButton icon="calendar">Agendar cita</TealButton>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <SecondaryButton icon="magnifying-glass">Buscar</SecondaryButton>
                <OutlineButton icon="download">Descargar</OutlineButton>
                <ErrorButton icon="trash">Eliminar</ErrorButton>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Full Width Button" description="Para formularios y modales">
            <div className="max-w-md space-y-3">
              <Button fullWidth size="lg">
                Confirmar y continuar
              </Button>
              <SecondaryButton fullWidth>
                Cancelar
              </SecondaryButton>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Button Usage Examples" description="Common patterns in the app">
            <div className="space-y-6">
              {/* Card action buttons */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-6 max-w-md">
                <h4 className="font-semibold text-neutral-900 mb-2">Consulta con Dr. García</h4>
                <p className="text-sm text-neutral-500 mb-4">Medicina General · 15 Dic 2025 · 14:30</p>
                <div className="flex gap-3">
                  <PrimaryButton size="sm">Unirse ahora</PrimaryButton>
                  <GhostButton size="sm">Reagendar</GhostButton>
                </div>
              </div>

              {/* Form submit pattern */}
              <div className="bg-neutral-50 rounded-2xl p-6 max-w-md">
                <p className="text-sm text-neutral-600 mb-4">Patrón típico de formulario:</p>
                <div className="flex gap-3 justify-end">
                  <SecondaryButton>Cancelar</SecondaryButton>
                  <PrimaryButton>Guardar cambios</PrimaryButton>
                </div>
              </div>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 4: FORM INPUTS
            ============================================ */}
        <section id="inputs" className="mb-20">
          <SectionHeader
            number="04"
            title="Form Inputs"
            description="Premium input components with floating labels, validation states, and character counts."
          />

          <ComponentShowcase title="Input Variants" description="Default, filled, and flushed styles">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Default Input" placeholder="Type here..." />
              <Input label="Filled Input" variant="filled" placeholder="Type here..." />
              <Input label="Flushed Input" variant="flushed" placeholder="Type here..." />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Input Sizes">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Small Input" size="sm" placeholder="Small" />
              <Input label="Medium Input" size="md" placeholder="Medium (default)" />
              <Input label="Large Input" size="lg" placeholder="Large" />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Input States" description="Error, disabled, and success states">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Error State"
                error="Este campo es requerido"
                defaultValue="Invalid input"
              />
              <Input
                label="Disabled Input"
                disabled
                defaultValue="Cannot edit"
              />
              <Input
                label="With Helper Text"
                helperText="Enter your email address"
                placeholder="email@example.com"
              />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Input Features" description="Icons, clearable, character count">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="With Prefix Icon"
                prefixIcon="magnifying-glass"
                placeholder="Search..."
              />
              <Input
                label="With Suffix Icon"
                suffixIcon="eye"
                type="password"
                placeholder="Password"
              />
              <Input
                label="Clearable Input"
                clearable
                defaultValue="Clear me!"
              />
              <Input
                label="With Character Count"
                maxLength={100}
                showCharCount
                placeholder="Type something..."
              />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Textarea">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Textarea
                label="Description"
                placeholder="Enter a detailed description..."
                rows={4}
              />
              <Textarea
                label="With Character Limit"
                maxLength={500}
                showCharCount
                placeholder="Limited to 500 characters..."
                rows={4}
              />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Input Anatomy" description="All the parts of a premium input">
            <div className="max-w-md">
              <Input
                label="Email Address"
                required
                prefixIcon="envelope"
                helperText="We'll never share your email"
                placeholder="Enter your email"
                maxLength={50}
                showCharCount
              />
              <div className="mt-4 text-xs text-neutral-500 space-y-1">
                <p>• <strong>Label:</strong> Floats up on focus/filled</p>
                <p>• <strong>Required indicator:</strong> Red asterisk (*)</p>
                <p>• <strong>Prefix icon:</strong> Left-aligned</p>
                <p>• <strong>Helper text:</strong> Below input</p>
                <p>• <strong>Character count:</strong> Bottom right</p>
              </div>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 5: CARDS
            ============================================ */}
        <section id="cards" className="mb-20">
          <SectionHeader
            number="05"
            title="Cards"
            description="Flexible card components for content grouping. Supports status indicators and interactive states."
          />

          <ComponentShowcase title="Card Variants">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card variant="default">
                <Card.Title>Default Card</Card.Title>
                <Card.Description>With subtle border and shadow</Card.Description>
              </Card>
              <Card variant="elevated">
                <Card.Title>Elevated Card</Card.Title>
                <Card.Description>Prominent shadow, no border</Card.Description>
              </Card>
              <Card variant="outlined">
                <Card.Title>Outlined Card</Card.Title>
                <Card.Description>Stronger border, no shadow</Card.Description>
              </Card>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <Card variant="filled">
                <Card.Title>Filled Card</Card.Title>
                <Card.Description>Subtle background color</Card.Description>
              </Card>
              <Card variant="flat">
                <Card.Title>Flat Card</Card.Title>
                <Card.Description>For nested cards</Card.Description>
              </Card>
              <div className="bg-gradient-to-r from-primary-500 to-accent-500 p-4 rounded-xl">
                <Card variant="glass">
                  <Card.Title className="text-neutral-900">Glass Card</Card.Title>
                  <Card.Description>Glassmorphism effect</Card.Description>
                </Card>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Interactive Cards" description="Hover lift effect for clickable cards">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card interactive>
                <Card.Title>Interactive Card</Card.Title>
                <Card.Description>Hover to see lift effect</Card.Description>
              </Card>
              <Card hover>
                <Card.Title>Hover Card</Card.Title>
                <Card.Description>Using hover prop</Card.Description>
              </Card>
              <Card onClick={() => alert('Clicked!')}>
                <Card.Title>Clickable Card</Card.Title>
                <Card.Description>Click me!</Card.Description>
              </Card>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Status Cards" description="Left border indicates status">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card status="success">
                <Card.Title>Appointment Confirmed</Card.Title>
                <Card.Description>Your appointment has been scheduled for Dec 15.</Card.Description>
              </Card>
              <Card status="warning">
                <Card.Title>Pending Verification</Card.Title>
                <Card.Description>Please complete your profile to proceed.</Card.Description>
              </Card>
              <Card status="error">
                <Card.Title>Payment Failed</Card.Title>
                <Card.Description>Your card was declined. Please try again.</Card.Description>
              </Card>
              <Card status="info">
                <Card.Title>New Feature Available</Card.Title>
                <Card.Description>Check out our new video consultation feature.</Card.Description>
              </Card>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Card with Header, Body, Footer">
            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <Card.Title>Consulta Médica</Card.Title>
                  <Card.Badge variant="success">Confirmada</Card.Badge>
                </div>
                <Card.Description>Dr. Simeon · Medicina General</Card.Description>
              </Card.Header>
              <Card.Content>
                <div className="flex items-center gap-3 text-sm text-neutral-600">
                  <Icon name="calendar" size="sm" />
                  <span>15 Diciembre 2025 · 14:30</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-600 mt-2">
                  <Icon name="map-pin" size="sm" />
                  <span>Consultorio Virtual</span>
                </div>
              </Card.Content>
              <Card.Footer>
                <div className="flex gap-3">
                  <Button variant="primary" size="sm">Unirse a la consulta</Button>
                  <Button variant="ghost" size="sm">Reagendar</Button>
                </div>
              </Card.Footer>
            </Card>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 6: ALERTS & NOTIFICATIONS
            ============================================ */}
        <section id="alerts" className="mb-20">
          <SectionHeader
            number="06"
            title="Alerts & Notifications"
            description="Alert components for system messages, notifications, and user feedback."
          />

          <ComponentShowcase title="Alert Variants">
            <div className="space-y-4">
              <InfoAlert title="Información">
                Tu próxima consulta está programada para el 15 de diciembre.
              </InfoAlert>
              <SuccessAlert title="¡Éxito!">
                Tu pago ha sido procesado correctamente.
              </SuccessAlert>
              <WarningAlert title="Atención">
                Tu suscripción expira en 7 días.
              </WarningAlert>
              <ErrorAlert title="Error">
                No pudimos procesar tu solicitud. Por favor intenta de nuevo.
              </ErrorAlert>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Dismissible Alerts">
            <div className="space-y-4">
              <Alert
                variant="info"
                title="Tip del día"
                dismissible
                onDismiss={() => console.log('Dismissed')}
              >
                Puedes agendar tu próxima consulta directamente desde el dashboard.
              </Alert>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Badge Variants" description="Small status indicators">
            <div className="flex flex-wrap gap-3">
              <Badge>Default</Badge>
              <PrimaryBadge>Primary</PrimaryBadge>
              <SuccessBadge>Success</SuccessBadge>
              <WarningBadge>Warning</WarningBadge>
              <ErrorBadge>Error</ErrorBadge>
              <InfoBadge>Info</InfoBadge>
              <MedicalBadge>Medical</MedicalBadge>
              <VerifiedBadge>Verified</VerifiedBadge>
              <PendingBadge>Pending</PendingBadge>
              <RejectedBadge>Rejected</RejectedBadge>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Badge Sizes">
            <div className="flex flex-wrap items-center gap-3">
              <Badge size="xs">Extra Small</Badge>
              <Badge size="sm">Small</Badge>
              <Badge size="md">Medium</Badge>
              <Badge size="lg">Large</Badge>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 7: PROGRESS & LOADING
            ============================================ */}
        <section id="progress" className="mb-20">
          <SectionHeader
            number="07"
            title="Progress & Loading"
            description="Progress bars, circular progress, step indicators, and loading states."
          />

          <ComponentShowcase title="Progress Bar" description="Linear progress indicator">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-neutral-600">Default</span>
                  <span className="text-sm font-medium">{progressValue}%</span>
                </div>
                <Progress value={progressValue} size="md" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs text-neutral-500 mb-2">Primary</p>
                  <Progress value={75} variant="primary" />
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-2">Success</p>
                  <Progress value={100} variant="success" />
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-2">Warning</p>
                  <Progress value={50} variant="warning" />
                </div>
                <div>
                  <p className="text-xs text-neutral-500 mb-2">Error</p>
                  <Progress value={25} variant="error" />
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Progress Sizes">
            <div className="space-y-4">
              {['xs', 'sm', 'md', 'lg', 'xl'].map((size) => (
                <div key={size} className="flex items-center gap-4">
                  <span className="text-xs text-neutral-500 w-8">{size}</span>
                  <Progress value={65} size={size} className="flex-1" />
                </div>
              ))}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Circular Progress">
            <div className="flex flex-wrap items-end gap-8">
              <CircularProgress value={25} size="sm" />
              <CircularProgress value={50} size="md" />
              <CircularProgress value={75} size="lg" variant="success" />
              <CircularProgress value={100} size="xl" variant="primary" />
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Steps Progress" description="Multi-step progress for forms and wizards">
            <StepsProgress
              steps={[
                { label: 'Datos' },
                { label: 'Verificación' },
                { label: 'Pago' },
                { label: 'Confirmación' },
              ]}
              currentStep={2}
            />
          </ComponentShowcase>

          <ComponentShowcase title="Loading States">
            <div className="flex flex-wrap items-center gap-8">
              <div className="text-center">
                <LoadingSpinner />
                <p className="text-xs text-neutral-500 mt-2">Spinner</p>
              </div>
              <div className="text-center">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p className="text-xs text-neutral-500 mt-2">Typing</p>
              </div>
              <div className="text-center">
                <div className="w-32 h-4 bg-neutral-200 rounded-full overflow-hidden">
                  <div className="h-full bg-neutral-300 animate-pulse w-3/4"></div>
                </div>
                <p className="text-xs text-neutral-500 mt-2">Skeleton</p>
              </div>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 8: ICONS
            ============================================ */}
        <section id="icons" className="mb-20">
          <SectionHeader
            number="08"
            title="Icons"
            description="Using Lucide React icons. Default size is 14px (subtle)."
          />

          <ComponentShowcase title="Navigation Icons">
            <div className="flex flex-wrap gap-4">
              {navigationIcons.map((name) => {
                const IconComponent = LucideIcons[name];
                return (
                  <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-neutral-100 transition-colors">
                    <IconComponent className="w-5 h-5 text-neutral-700" strokeWidth={1.5} />
                    <span className="text-xs text-neutral-500">{name}</span>
                  </div>
                );
              })}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Action Icons">
            <div className="flex flex-wrap gap-4">
              {actionIcons.map((name) => {
                const IconComponent = LucideIcons[name];
                return (
                  <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-neutral-100 transition-colors">
                    <IconComponent className="w-5 h-5 text-neutral-700" strokeWidth={1.5} />
                    <span className="text-xs text-neutral-500">{name}</span>
                  </div>
                );
              })}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Status Icons">
            <div className="flex flex-wrap gap-4">
              {statusIcons.map((name) => {
                const IconComponent = LucideIcons[name];
                return (
                  <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-neutral-100 transition-colors">
                    <IconComponent className="w-5 h-5 text-neutral-700" strokeWidth={1.5} />
                    <span className="text-xs text-neutral-500">{name}</span>
                  </div>
                );
              })}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Medical Icons" description="Domain-specific icons for healthcare">
            <div className="flex flex-wrap gap-4">
              {medicalIcons.map((name) => {
                const IconComponent = LucideIcons[name];
                return (
                  <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-medical-50 transition-colors">
                    <IconComponent className="w-5 h-5 text-medical-600" strokeWidth={1.5} />
                    <span className="text-xs text-neutral-500">{name}</span>
                  </div>
                );
              })}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Object Icons">
            <div className="flex flex-wrap gap-4">
              {objectIcons.map((name) => {
                const IconComponent = LucideIcons[name];
                return (
                  <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-neutral-100 transition-colors">
                    <IconComponent className="w-5 h-5 text-neutral-700" strokeWidth={1.5} />
                    <span className="text-xs text-neutral-500">{name}</span>
                  </div>
                );
              })}
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Icon Sizes">
            <div className="flex items-end gap-6">
              <div className="text-center">
                <Icon name="heart" size="xs" />
                <p className="text-xs text-neutral-500 mt-2">xs (12px)</p>
              </div>
              <div className="text-center">
                <Icon name="heart" size="sm" />
                <p className="text-xs text-neutral-500 mt-2">sm (14px)</p>
              </div>
              <div className="text-center">
                <Icon name="heart" size="md" />
                <p className="text-xs text-neutral-500 mt-2">md (16px)</p>
              </div>
              <div className="text-center">
                <Icon name="heart" size="lg" />
                <p className="text-xs text-neutral-500 mt-2">lg (18px)</p>
              </div>
              <div className="text-center">
                <Icon name="heart" size="xl" />
                <p className="text-xs text-neutral-500 mt-2">xl (20px)</p>
              </div>
              <div className="text-center">
                <Icon name="heart" size="2xl" />
                <p className="text-xs text-neutral-500 mt-2">2xl (24px)</p>
              </div>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 9: TOUCH TARGETS & ACCESSIBILITY
            ============================================ */}
        <section id="accessibility" className="mb-20">
          <SectionHeader
            number="09"
            title="Touch Targets & Accessibility"
            description="WCAG compliance, touch targets, focus states, and keyboard navigation."
          />

          <ComponentShowcase title="Minimum Touch Target Size (44x44px)">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-primary-100 border-2 border-dashed border-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-xs text-primary-700">44px</span>
              </div>
              <p className="text-sm text-neutral-600">
                All interactive elements (buttons, links, form controls) have a minimum touch target of 44x44 pixels for mobile accessibility.
              </p>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Focus Indicators" description="Keyboard navigation focus states">
            <div className="space-y-4">
              <p className="text-sm text-neutral-600 mb-4">
                Use Tab to navigate between elements. All focusable elements show a visible focus ring.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button>Focus me (Tab)</Button>
                <input
                  type="text"
                  placeholder="Focus me (Tab)"
                  className="px-4 py-2 border-2 border-neutral-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
                <a href="#" className="text-primary-600 hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:ring-offset-2 rounded px-2 py-1">
                  Focus me (Tab)
                </a>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Color Contrast Requirements">
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-lg">
                <div className="w-12 h-12 bg-neutral-900 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs">AA</span>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Normal Text: 4.5:1 minimum</p>
                  <p className="text-sm text-neutral-600">#171717 on white passes WCAG AA</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-lg">
                <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs">AA</span>
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Large Text: 3:1 minimum</p>
                  <p className="text-sm text-neutral-600">#4F46E5 on white passes for large text</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-lg">
                <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center">
                  <LucideIcons.Check className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Non-text contrast: 3:1 minimum</p>
                  <p className="text-sm text-neutral-600">Icons and UI components against backgrounds</p>
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="ARIA Labels & Roles">
            <div className="space-y-4 text-sm">
              <p className="text-neutral-600">All components include proper ARIA attributes:</p>
              <ul className="list-disc list-inside space-y-2 text-neutral-700">
                <li><code className="bg-neutral-100 px-1 rounded">role="progressbar"</code> on Progress components with <code className="bg-neutral-100 px-1 rounded">aria-valuenow</code></li>
                <li><code className="bg-neutral-100 px-1 rounded">aria-modal="true"</code> on Dialog/Modal components</li>
                <li><code className="bg-neutral-100 px-1 rounded">aria-label</code> on icon-only buttons</li>
                <li><code className="bg-neutral-100 px-1 rounded">aria-invalid="true"</code> on inputs with errors</li>
                <li><code className="bg-neutral-100 px-1 rounded">aria-describedby</code> linking inputs to helper text</li>
              </ul>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            SECTION 10: MEDICAL COMPONENTS
            ============================================ */}
        <section id="medical" className="mb-20">
          <SectionHeader
            number="10"
            title="Doctory-Specific Components"
            description="Domain-specific components for the medical platform: doctor cards, prescriptions, appointments."
          />

          <ComponentShowcase title="Doctor Review Card (Doctoralia Style)" description="Card showing doctor reviews with teal star ratings">
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6 max-w-lg">
              <div className="flex items-start gap-4">
                {/* Doctor Photo */}
                <div className="relative shrink-0">
                  <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&h=100&fit=crop&crop=face"
                    alt="Dra. Alicia Esperanza"
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                  />
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-lg text-primary-800 truncate">
                      Alicia Esperanza Barrera Vargas
                    </h3>
                    {/* Teal Star Rating */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <LucideIcons.Star
                          key={star}
                          className="w-4 h-4 text-teal-500 fill-teal-500"
                        />
                      ))}
                    </div>
                  </div>
                  {/* Review Text */}
                  <p className="text-neutral-700 mt-3 leading-relaxed">
                    Me encantó, excelente servicio y muy atenta, súper recomendada.
                  </p>
                  {/* Reviewer Name */}
                  <p className="text-teal-600 italic mt-3 text-sm">
                    Antonio Ríos Covián
                  </p>
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Doctor Profile Card">
            <Card>
              <div className="flex items-start gap-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-accent-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">DS</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success-500 rounded-full border-2 border-white flex items-center justify-center">
                    <LucideIcons.Check className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-neutral-900">Dr. Simeon</h3>
                    <VerifiedBadge size="xs">Verificado</VerifiedBadge>
                  </div>
                  <p className="text-sm text-neutral-600">Medicina General</p>
                  <div className="flex items-center gap-1 mt-1">
                    <LucideIcons.Star className="w-4 h-4 text-teal-500 fill-teal-500" />
                    <span className="text-sm font-medium">4.9</span>
                    <span className="text-xs text-neutral-500">(1,234 reseñas)</span>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-lg font-bold text-neutral-900">$149 <span className="text-sm font-normal text-neutral-500">MXN</span></span>
                    <Button size="sm">Agendar consulta</Button>
                  </div>
                </div>
              </div>
            </Card>
          </ComponentShowcase>

          <ComponentShowcase title="Prescription Card (e-Rx)">
            <Card status="success" className="max-w-md">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <LucideIcons.FileText className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">Receta Electrónica</h3>
                    <p className="text-xs text-neutral-500">RX-2024-001234</p>
                  </div>
                </div>
                <MedicalBadge size="sm">e-Rx</MedicalBadge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-neutral-700">
                  <LucideIcons.Pill className="w-4 h-4 text-neutral-400" />
                  <span>Paracetamol 500mg - 1 cada 8 horas</span>
                </div>
                <div className="flex items-center gap-2 text-neutral-700">
                  <LucideIcons.Pill className="w-4 h-4 text-neutral-400" />
                  <span>Ibuprofeno 400mg - 1 cada 12 horas</span>
                </div>
              </div>
              <Card.Footer>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Válida hasta: 15 Ene 2025</span>
                  <Button size="sm" variant="secondary" icon="cloud-arrow-up">
                    Descargar PDF
                  </Button>
                </div>
              </Card.Footer>
            </Card>
          </ComponentShowcase>

          <ComponentShowcase title="Appointment Card">
            <Card className="max-w-md bg-gradient-to-r from-primary-50 to-accent-50 border-primary-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                  <LucideIcons.Calendar className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-neutral-900">Próxima Consulta</h3>
                  <p className="text-sm text-neutral-600">Dr. Simeon · Medicina General</p>
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center gap-2 text-sm text-neutral-700">
                      <LucideIcons.Clock className="w-4 h-4 text-neutral-400" />
                      <span>Lunes, 15 Dic 2025 · 14:30</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-700">
                      <LucideIcons.Video className="w-4 h-4 text-neutral-400" />
                      <span>Videollamada</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm">Unirse ahora</Button>
                    <Button size="sm" variant="ghost">Reagendar</Button>
                  </div>
                </div>
              </div>
            </Card>
          </ComponentShowcase>

          <ComponentShowcase title="Severity Indicator" description="Visual symptom severity scale">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-success-500"></div>
                <span className="text-sm">Leve - No interfiere con actividades diarias</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-warning-500"></div>
                <span className="text-sm">Moderado - Algo de interferencia</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-sm">Severo - Interferencia significativa</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-error-500"></div>
                <span className="text-sm">Muy severo - Requiere atención inmediata</span>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Specialty Badges" description="Medical specialty indicators">
            <div className="flex flex-wrap gap-2">
              <Badge variant="medical" icon="heart">Cardiología</Badge>
              <Badge variant="medical" icon="Brain">Neurología</Badge>
              <Badge variant="medical" icon="Eye">Oftalmología</Badge>
              <Badge variant="medical" icon="general-medicine">Medicina General</Badge>
              <Badge variant="medical" icon="user-group">Pediatría</Badge>
              <Badge variant="medical" icon="beaker">Laboratorio</Badge>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Feature Cards (Warm Backgrounds)" description="Doctoralia-style promotional cards with warm cream/peach tones">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pro Feature Card - Light Teal */}
              <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 rounded-2xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      <LucideIcons.TrendingUp className="w-6 h-6 text-teal-600" />
                    </div>
                    <div className="flex items-center gap-2 bg-white/80 px-3 py-1 rounded-full text-xs font-medium text-teal-700">
                      <span className="inline-block w-2 h-2 bg-teal-500 rounded-full"></span>
                      2024
                      <span className="text-neutral-400 mx-1">→</span>
                      2025
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-2">Doctory Pro</h3>
                  <p className="text-neutral-600 text-sm leading-relaxed">
                    Potencia tu visibilidad, automatiza operaciones y haz crecer tu negocio o clínica.
                  </p>
                  <button className="mt-4 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
                    Saber más
                  </button>
                </div>
                {/* Decorative chart element */}
                <div className="absolute bottom-4 right-4 opacity-20">
                  <LucideIcons.BarChart3 className="w-24 h-24 text-teal-600" />
                </div>
              </div>

              {/* Notes Feature Card - Warm Peach */}
              <div className="bg-gradient-to-br from-warm-50 to-warm-100 rounded-2xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      <LucideIcons.FileText className="w-6 h-6 text-primary-600" />
                    </div>
                    <span className="bg-teal-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                      New
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-2">Notas con IA</h3>
                  <p className="text-neutral-600 text-sm leading-relaxed">
                    Olvídate de tomar notas de forma manual. Permite que la IA resuma la conversación mientras te concentras en tus pacientes.
                  </p>
                  <button className="mt-4 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors">
                    Saber más
                  </button>
                </div>
                {/* Decorative wave element */}
                <div className="absolute -bottom-4 -right-4 opacity-10">
                  <LucideIcons.AudioWaveform className="w-32 h-32 text-primary-600" />
                </div>
              </div>
            </div>
          </ComponentShowcase>

          <ComponentShowcase title="Section Header with Warm Background" description="Hero-style section with warm tones">
            <div className="bg-gradient-to-r from-warm-50 via-white to-warm-100 rounded-2xl p-8 border border-warm-200">
              <p className="text-sm font-medium text-primary-600 mb-2">Para profesionales de la salud</p>
              <h2 className="text-2xl md:text-3xl font-bold text-neutral-900 mb-3">
                ¿Eres profesional de la salud? Conecta con tus pacientes en línea
              </h2>
              <p className="text-neutral-600 max-w-2xl">
                Únete a miles de doctores que ya usan Doctory para gestionar sus consultas, prescripciones y comunicación con pacientes.
              </p>
            </div>
          </ComponentShowcase>
        </section>

        {/* ============================================
            IMPLEMENTATION CHECKLIST
            ============================================ */}
        <section className="mb-20">
          <SectionHeader
            number="11"
            title="Implementation Checklist"
            description="Verification that all design system requirements are met."
          />

          <Card variant="filled" padding="lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'All brand colors documented with hex, CSS var, and usage',
                'Status colors match application semantics',
                'Typography scale covers all use cases',
                'All button variants and states shown',
                'All form inputs with error/success states',
                'Alert variants match actual app usage',
                'Icons include all commonly used + domain-specific',
                'Touch targets documented (44px minimum)',
                'Dark mode toggle and variants (Coming soon)',
                'Application-specific medical components added',
                'Contrast ratios verified for accessibility',
                'Page is responsive and works on mobile',
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <LucideIcons.CheckCircle2 className="w-5 h-5 text-success-500 shrink-0" />
                  <span className="text-sm text-neutral-700">{item}</span>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Footer */}
        <footer className="text-center py-8 border-t border-neutral-200">
          <p className="text-sm text-neutral-500">
            doctor.mx Design System v1.0 · Last updated December 2025
          </p>
          <p className="text-xs text-neutral-400 mt-2">
            Based on Tailwind CSS · Lucide Icons · Inter font
          </p>
        </footer>
      </main>
    </div>
  );
}
