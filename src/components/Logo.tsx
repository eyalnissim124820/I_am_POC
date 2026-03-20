import reneLogo from '../assets/rene-logo.svg';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showWordmark?: boolean;
  className?: string;
}

export default function Logo({ size = 'medium', showWordmark = true, className = '' }: LogoProps) {
  const iconSize = size === 'small' ? 32 : size === 'large' ? 64 : 44;

  return (
    <div className={`logo-container ${className}`} style={{ display: 'flex', alignItems: 'center', gap: size === 'small' ? '8px' : '12px' }}>
      <img src={reneLogo} alt="I am" width={iconSize} height={iconSize} />
      {showWordmark && (
        <span style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontWeight: 400,
          fontSize: size === 'small' ? '24px' : size === 'large' ? '42px' : '32px',
          color: 'var(--near-black)',
          letterSpacing: '-0.01em',
        }}>
          I am
        </span>
      )}
    </div>
  );
}
