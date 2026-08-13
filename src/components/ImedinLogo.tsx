import React from 'react';

interface ImedinLogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'icon' | 'badge';
  lightMode?: boolean; // true = light background (dark text), false = dark background (white text)
  height?: number | string;
}

export const getImedinLogoSvgString = (lightMode = true, height = 48) => {
  const textColor = lightMode ? '#1B2B68' : '#FFFFFF';
  const taglineColor = lightMode ? '#1B2B68' : '#E2E8F0';
  const bottomPetal = lightMode ? '#1B2B68' : '#38BDF8';

  return `
    <svg viewBox="0 0 510 240" style="height: ${height}px; width: auto; display: block;" xmlns="http://www.w3.org/2000/svg">
      <g>
        <!-- 4-Petal Cross Icon -->
        <rect x="42" y="0" width="28" height="64" rx="14" fill="#D84A2A"/>
        <rect x="0" y="42" width="64" height="28" rx="14" fill="#2E7D6A"/>
        <rect x="48" y="42" width="64" height="28" rx="14" fill="#ECA248"/>
        <rect x="42" y="48" width="28" height="64" rx="14" fill="${bottomPetal}"/>
        <path d="M 42 42 L 70 42 L 70 70 L 42 70 Z" fill="#152252" opacity="0.3"/>

        <!-- Stem of 'i' -->
        <rect x="42" y="122" width="28" height="66" rx="4" fill="${textColor}"/>

        <!-- Wordmark 'medin' -->
        <text x="82" y="188" font-family="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="112" fill="${textColor}" letter-spacing="-3">medin</text>

        <!-- Tagline -->
        <text x="6" y="230" font-family="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="700" font-size="25.5" fill="${taglineColor}" letter-spacing="-0.3">Innovating a world of healthcare</text>
      </g>
    </svg>
  `;
};

export const ImedinLogo: React.FC<ImedinLogoProps> = ({
  className = '',
  variant = 'full',
  lightMode = true,
  height = 42,
}) => {
  const textColor = lightMode ? '#1B2B68' : '#FFFFFF';
  const taglineColor = lightMode ? '#1B2B68' : '#E2E8F0';
  const bottomPetal = lightMode ? '#1B2B68' : '#38BDF8';

  const numericHeight = typeof height === 'number' ? height : parseInt(height as string, 10) || 42;

  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 112 112"
        className={className}
        style={{ height: numericHeight, width: 'auto' }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="42" y="0" width="28" height="64" rx="14" fill="#D84A2A" />
        <rect x="0" y="42" width="64" height="28" rx="14" fill="#2E7D6A" />
        <rect x="48" y="42" width="64" height="28" rx="14" fill="#ECA248" />
        <rect x="42" y="48" width="28" height="64" rx="14" fill={bottomPetal} />
        <path d="M 42 42 L 70 42 L 70 70 L 42 70 Z" fill="#152252" opacity="0.3" />
      </svg>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center select-none ${className}`}>
        <svg
          viewBox="0 0 510 195"
          className="overflow-visible"
          style={{ height: numericHeight, width: 'auto' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            <rect x="42" y="0" width="28" height="64" rx="14" fill="#D84A2A" />
            <rect x="0" y="42" width="64" height="28" rx="14" fill="#2E7D6A" />
            <rect x="48" y="42" width="64" height="28" rx="14" fill="#ECA248" />
            <rect x="42" y="48" width="28" height="64" rx="14" fill={bottomPetal} />
            <path d="M 42 42 L 70 42 L 70 70 L 42 70 Z" fill="#152252" opacity="0.3" />

            <rect x="42" y="122" width="28" height="66" rx="4" fill={textColor} />
            <text
              x="82"
              y="188"
              fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
              fontWeight="900"
              fontSize="112"
              fill={textColor}
              letterSpacing="-3"
            >
              medin
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <svg
        viewBox="0 0 510 240"
        className="overflow-visible"
        style={{ height: numericHeight, width: 'auto' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          {/* 4-Petal Cross Icon */}
          <rect x="42" y="0" width="28" height="64" rx="14" fill="#D84A2A" />
          <rect x="0" y="42" width="64" height="28" rx="14" fill="#2E7D6A" />
          <rect x="48" y="42" width="64" height="28" rx="14" fill="#ECA248" />
          <rect x="42" y="48" width="28" height="64" rx="14" fill={bottomPetal} />
          <path d="M 42 42 L 70 42 L 70 70 L 42 70 Z" fill="#152252" opacity="0.3" />

          {/* Stem of 'i' */}
          <rect x="42" y="122" width="28" height="66" rx="4" fill={textColor} />

          {/* Wordmark 'medin' */}
          <text
            x="82"
            y="188"
            fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="900"
            fontSize="112"
            fill={textColor}
            letterSpacing="-3"
          >
            medin
          </text>

          {/* Tagline */}
          <text
            x="6"
            y="230"
            fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
            fontWeight="700"
            fontSize="25.5"
            fill={taglineColor}
            letterSpacing="-0.3"
          >
            Innovating a world of healthcare
          </text>
        </g>
      </svg>
    </div>
  );
};


