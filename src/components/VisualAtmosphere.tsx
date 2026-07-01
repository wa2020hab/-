import React, { useEffect, useState } from 'react';

interface VisualAtmosphereProps {
  activePage: string;
}

export const VisualAtmosphere: React.FC<VisualAtmosphereProps> = ({ activePage }) => {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  // Optional: Gentle interactive mouse tracking to add luxury floating perspective
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCoords({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Map activePage to dynamic glowing theme colors for visual identity harmony
  const getPageColors = () => {
    switch (activePage) {
      case 'dashboard':
        return {
          primary: 'rgba(59, 130, 246, 0.12)', // Blue
          secondary: 'rgba(16, 185, 129, 0.08)', // Emerald
          accent: 'rgba(6, 182, 212, 0.1)', // Cyan
          type: 'cybernetic',
        };
      case 'incoming':
      case 'outgoing':
        return {
          primary: 'rgba(59, 130, 246, 0.15)', // Blue
          secondary: 'rgba(99, 102, 241, 0.1)', // Indigo
          accent: 'rgba(14, 165, 233, 0.12)', // Sky Blue
          type: 'workflow-scanning',
        };
      case 'student-registration':
        return {
          primary: 'rgba(16, 185, 129, 0.15)', // Emerald
          secondary: 'rgba(59, 130, 246, 0.1)', // Blue
          accent: 'rgba(234, 179, 8, 0.06)', // Gold/Amber
          type: 'academic-growth',
        };
      case 'vision':
        return {
          primary: 'rgba(99, 102, 241, 0.16)', // Indigo
          secondary: 'rgba(168, 85, 247, 0.12)', // Purple
          accent: 'rgba(59, 130, 246, 0.14)', // Royal Blue
          type: 'visionary-orbits',
        };
      case 'announcements':
        return {
          primary: 'rgba(244, 63, 94, 0.08)', // Rose
          secondary: 'rgba(59, 130, 246, 0.12)', // Blue
          accent: 'rgba(6, 182, 212, 0.08)', // Cyan
          type: 'announcement-broadcasting',
        };
      case 'services':
      case 'accreditation':
        return {
          primary: 'rgba(16, 185, 129, 0.14)', // Emerald
          secondary: 'rgba(6, 182, 212, 0.12)', // Cyan
          accent: 'rgba(99, 102, 241, 0.08)', // Indigo
          type: 'structural-grids',
        };
      case 'staff':
        return {
          primary: 'rgba(59, 130, 246, 0.15)', // Royal Blue
          secondary: 'rgba(99, 102, 241, 0.1)', // Indigo
          accent: 'rgba(16, 185, 129, 0.08)', // Emerald
          type: 'professional-cards',
        };
      default:
        return {
          primary: 'rgba(99, 102, 241, 0.12)', // Indigo
          secondary: 'rgba(59, 130, 246, 0.08)', // Blue
          accent: 'rgba(168, 85, 247, 0.08)', // Purple
          type: 'default',
        };
    }
  };

  const colors = getPageColors();

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      
      {/* Aurora Ambient Nebula Orb 1 */}
      <div 
        className="absolute rounded-full filter blur-[100px] transition-all duration-1000 ease-out animate-pulse"
        style={{
          width: '500px',
          height: '500px',
          top: '-150px',
          right: '-100px',
          backgroundColor: colors.primary,
          transform: `translate(${coords.x * 0.8}px, ${coords.y * 0.8}px)`,
          transition: 'background-color 1s ease',
        }}
      />

      {/* Aurora Ambient Nebula Orb 2 */}
      <div 
        className="absolute rounded-full filter blur-[120px] transition-all duration-1000 ease-out"
        style={{
          width: '550px',
          height: '550px',
          bottom: '-180px',
          left: '-150px',
          backgroundColor: colors.secondary,
          transform: `translate(${coords.x * -1.2}px, ${coords.y * -1.2}px)`,
          transition: 'background-color 1s ease',
        }}
      />

      {/* Aurora Ambient Nebula Orb 3 */}
      <div 
        className="absolute rounded-full filter blur-[90px] transition-all duration-1000 ease-out"
        style={{
          width: '350px',
          height: '350px',
          top: '30%',
          left: '35%',
          backgroundColor: colors.accent,
          transform: `translate(${coords.x * 0.4}px, ${coords.y * 0.4}px)`,
          transition: 'background-color 1s ease',
        }}
      />

      {/* Page-Specific Active Visual Overlays */}
      {colors.type === 'cybernetic' && (
        <div className="absolute inset-0">
          {/* Subtle circuit nodes floating */}
          <div className="absolute top-[10%] left-[15%] w-2 h-2 rounded-full bg-blue-500/40 animate-ping" />
          <div className="absolute top-[40%] right-[20%] w-1.5 h-1.5 rounded-full bg-emerald-500/40 animate-ping [animation-delay:1.5s]" />
          <div className="absolute bottom-[20%] left-[30%] w-2 h-2 rounded-full bg-cyan-500/40 animate-ping [animation-delay:0.8s]" />
          <div className="absolute top-[75%] right-[10%] w-1 h-1 rounded-full bg-blue-400 animate-pulse" />
        </div>
      )}

      {colors.type === 'workflow-scanning' && (
        <div className="absolute inset-0">
          {/* Virtual scanning beam traversing across the top of the interface */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/25 to-transparent animate-[scan_6s_linear_infinite]" />
          <style>{`
            @keyframes scan {
              0% { top: 0%; opacity: 0; }
              5% { opacity: 1; }
              95% { opacity: 1; }
              100% { top: 100%; opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {colors.type === 'academic-growth' && (
        <div className="auto-sparkles absolute inset-0">
          {/* Academic sparkles drifting */}
          <div className="absolute top-[15%] right-[25%] animate-[floatSparkle_8s_ease-in-out_infinite]">
            <span className="text-emerald-500/20 text-xl">✦</span>
          </div>
          <div className="absolute bottom-[30%] left-[15%] animate-[floatSparkle_12s_ease-in-out_infinite_2s]">
            <span className="text-emerald-400/10 text-lg">✦</span>
          </div>
          <div className="absolute top-[60%] right-[35%] animate-[floatSparkle_10s_ease-in-out_infinite_4s]">
            <span className="text-blue-500/15 text-2xl">✦</span>
          </div>
          <style>{`
            @keyframes floatSparkle {
              0%, 100% { transform: translateY(0) scale(0.8); opacity: 0.2; }
              50% { transform: translateY(-30px) scale(1.2); opacity: 0.7; }
            }
          `}</style>
        </div>
      )}

      {colors.type === 'visionary-orbits' && (
        <div className="absolute inset-0 flex items-center justify-center opacity-40">
          {/* Glowing concentric futuristic design lines */}
          <div className="w-[800px] h-[800px] border border-indigo-500/5 rounded-full absolute animate-[spin_120s_linear_infinite]" />
          <div className="w-[600px] h-[600px] border border-blue-500/5 rounded-full absolute animate-[spin_80s_linear_infinite_reverse]" />
          <div className="w-[400px] h-[400px] border border-purple-500/5 rounded-full border-dashed absolute animate-[spin_6s_linear_infinite]" />
        </div>
      )}

      {/* Soft dynamic interactive noise grid blend */}
      <div 
        className="absolute inset-0 mix-blend-overlay opacity-[0.015]" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/1000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }} 
      />
    </div>
  );
};
