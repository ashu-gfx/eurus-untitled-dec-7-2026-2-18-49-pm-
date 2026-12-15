import { useState } from 'react';
import type { Product } from '../types/store';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

/**
 * Renders generated local studio photography when assigned, or a crisp
 * editorial SVG studio packaging illustration with soft highlights and
 * grounded contact shadow so every catalog SKU looks cohesive & zero-404.
 */
export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <img
        src={product.image}
        alt={product.name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${product.imagePosition ?? 'object-center'} ${className}`}
      />
    );
  }

  const { shape, bodyColor, capColor, labelBg, labelInk, labelTitle, labelSubtitle } = product.bottle3d;
  const uid = product.id.replace(/[^a-zA-Z0-9]/g, '');

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-[#f4f2ec] dark:bg-[#232024] transition-transform duration-500 ease-out group-hover:scale-[1.03] ${className}`}
      role="img"
      aria-label={product.name}
    >
      <svg viewBox="0 0 320 360" className="w-full h-full max-w-[82%] max-h-[86%]" fill="none">
        <defs>
          <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1b1814" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#1b1814" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#1b1814" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`body-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={bodyColor} stopOpacity="0.9" />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="42%" stopColor={bodyColor} stopOpacity="1" />
            <stop offset="82%" stopColor={bodyColor} stopOpacity="0.96" />
            <stop offset="100%" stopColor="#0f0c0a" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={`glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
            <stop offset="18%" stopColor="#ffffff" stopOpacity="0.36" />
            <stop offset="30%" stopColor="#ffffff" stopOpacity="0.04" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={`cap-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={capColor} />
            <stop offset="28%" stopColor="#ffffff" stopOpacity="0.25" />
            <stop offset="100%" stopColor={capColor} />
          </linearGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="160" cy="312" rx="76" ry="14" fill={`url(#shadow-${uid})`} />

        {shape === 'pump' && (
          <g>
            {/* Spout & Pump head */}
            <path d="M150 64 H196 C204 64 208 69 208 74 V79 H198 V74 H150 Z" fill={capColor} />
            <rect x="144" y="60" width="32" height="18" rx="4" fill={capColor} />
            <rect x="154" y="78" width="12" height="18" fill="#c5b493" />
            <rect x="138" y="96" width="44" height="26" rx="4" fill={capColor} />
            {/* Bottle body */}
            <path
              d="M110 156 C110 132 132 122 140 122 H180 C188 122 210 132 210 156 V296 C210 304 204 310 194 310 H126 C116 310 110 304 110 296 Z"
              fill={bodyColor}
            />
            <path
              d="M110 156 C110 132 132 122 140 122 H180 C188 122 210 132 210 156 V296 C210 304 204 310 194 310 H126 C116 310 110 304 110 296 Z"
              fill={`url(#glass-${uid})`}
            />
            {/* Label */}
            <rect x="116" y="176" width="88" height="106" rx="2" fill={labelBg} />
            <text x="160" y="210" textAnchor="middle" fill={labelInk} fontSize="14" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              eurus.
            </text>
            <line x1="142" y1="220" x2="178" y2="220" stroke={labelInk} strokeOpacity="0.25" strokeWidth="1" />
            <text x="160" y="240" textAnchor="middle" fill={labelInk} fontSize="8.5" fontWeight="600" letterSpacing="0.8" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelTitle}
            </text>
            <text x="160" y="256" textAnchor="middle" fill={labelInk} fillOpacity="0.65" fontSize="6.5" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelSubtitle}
            </text>
          </g>
        )}

        {shape === 'tube' && (
          <g>
            {/* Tapered squeeze tube standing on bottom cap */}
            <path d="M108 78 H212 L192 270 H128 Z" fill={bodyColor} />
            <path d="M108 78 H212 L192 270 H128 Z" fill={`url(#glass-${uid})`} opacity="0.55" />
            {/* Crimp seal */}
            <rect x="108" y="68" width="104" height="12" rx="1.5" fill={bodyColor} stroke="#000" strokeOpacity="0.08" />
            <line x1="112" y1="74" x2="208" y2="74" stroke="#000" strokeOpacity="0.1" strokeDasharray="3 3" />
            {/* Cap */}
            <rect x="130" y="270" width="60" height="38" rx="4" fill={capColor} />
            <rect x="130" y="270" width="60" height="38" rx="4" fill={`url(#glass-${uid})`} opacity="0.4" />
            {/* Typography printed on tube */}
            <text x="160" y="142" textAnchor="middle" fill={labelInk} fontSize="18" fontWeight="700" letterSpacing="1" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelTitle}
            </text>
            <text x="160" y="164" textAnchor="middle" fill={labelInk} fillOpacity="0.65" fontSize="7.5" letterSpacing="0.9" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelSubtitle}
            </text>
            <line x1="138" y1="184" x2="182" y2="184" stroke={labelInk} strokeOpacity="0.22" />
            <text x="160" y="206" textAnchor="middle" fill={labelInk} fillOpacity="0.55" fontSize="9.5" fontStyle="italic" fontFamily="Cormorant Garamond, Georgia, serif">
              eurus botanical
            </text>
          </g>
        )}

        {(shape === 'mist' || shape === 'flacon') && (
          <g>
            {/* Tall brushed cap */}
            <rect x="134" y="66" width="52" height="58" rx="4" fill={capColor} />
            <rect x="134" y="66" width="52" height="58" rx="4" fill={`url(#glass-${uid})`} opacity="0.55" />
            <rect x="136" y="124" width="48" height="8" fill="#c7b28a" />
            {/* Glass flacon */}
            <path
              d="M114 148 C114 134 126 130 136 130 H184 C194 130 206 134 206 148 V296 C206 305 199 310 190 310 H130 C121 310 114 305 114 296 Z"
              fill={bodyColor}
            />
            <path
              d="M114 148 C114 134 126 130 136 130 H184 C194 130 206 134 206 148 V296 C206 305 199 310 190 310 H130 C121 310 114 305 114 296 Z"
              fill={`url(#glass-${uid})`}
            />
            {/* Minimalist label */}
            <rect x="122" y="176" width="76" height="98" rx="2" fill={labelBg} />
            <text x="160" y="208" textAnchor="middle" fill={labelInk} fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              eurus.
            </text>
            <text x="160" y="232" textAnchor="middle" fill={labelInk} fontSize="8.5" fontWeight="600" letterSpacing="0.8" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelTitle}
            </text>
            <text x="160" y="248" textAnchor="middle" fill={labelInk} fillOpacity="0.62" fontSize="6.5" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelSubtitle}
            </text>
          </g>
        )}

        {(shape === 'dropper' || shape === 'jar') && (
          <g>
            {/* Fallback dropper silhouette */}
            <path d="M148 64 C148 52 172 52 172 64 V104 H148 Z" fill={capColor} opacity="0.92" />
            <rect x="134" y="102" width="52" height="30" rx="4" fill={capColor} />
            <rect x="134" y="102" width="52" height="30" rx="4" fill={`url(#glass-${uid})`} opacity="0.45" />
            <path
              d="M112 162 C112 140 132 132 140 132 H180 C188 132 208 140 208 162 V296 C208 304 202 310 192 310 H128 C118 310 112 304 112 296 Z"
              fill={bodyColor}
            />
            <path
              d="M112 162 C112 140 132 132 140 132 H180 C188 132 208 140 208 162 V296 C208 304 202 310 192 310 H128 C118 310 112 304 112 296 Z"
              fill={`url(#glass-${uid})`}
            />
            <rect x="118" y="184" width="84" height="96" rx="2" fill={labelBg} />
            <text x="160" y="216" textAnchor="middle" fill={labelInk} fontSize="13.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              eurus.
            </text>
            <text x="160" y="240" textAnchor="middle" fill={labelInk} fontSize="8.5" fontWeight="600" letterSpacing="0.8" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelTitle}
            </text>
            <text x="160" y="255" textAnchor="middle" fill={labelInk} fillOpacity="0.62" fontSize="6.5" fontFamily="Plus Jakarta Sans, sans-serif">
              {labelSubtitle}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
