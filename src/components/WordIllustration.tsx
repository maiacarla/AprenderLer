import React from 'react';
import { SvgIllustrationId } from '../types/literacy';

interface WordIllustrationProps {
  id: SvgIllustrationId;
  className?: string;
}

export const WordIllustration: React.FC<WordIllustrationProps> = ({ id, className = 'w-16 h-16' }) => {
  switch (id) {
    case 'mapa':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 24l16-6 16 6 16-6v36l-16 6-16-6-16 6V24z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 18v36M48 24v36" stroke="#D97706" strokeWidth="2" />
          <path d="M24 42c6-8 14 2 22-4 4-3 8-2 10 2" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
        </svg>
      );
    case 'ela':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="31" r="13" fill="#FDBA74" stroke="#334155" strokeWidth="2.5" />
          <path d="M24 34c0-14 32-14 32 0" fill="#78350F" />
          <circle cx="35" cy="31" r="1.8" fill="#0F172A" />
          <circle cx="45" cy="31" r="1.8" fill="#0F172A" />
          <path d="M36 37c3 2.5 5 2.5 8 0" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
          <path d="M23 65l7-17h20l7 17H23z" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ele':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="31" r="13" fill="#FDBA74" stroke="#334155" strokeWidth="2.5" />
          <path d="M27 27c2-9 24-9 26 0" fill="#334155" />
          <circle cx="35" cy="31" r="1.8" fill="#0F172A" />
          <circle cx="45" cy="31" r="1.8" fill="#0F172A" />
          <path d="M36 37c3 2.5 5 2.5 8 0" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 65c2-11 8-17 16-17s14 6 16 17" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
        </svg>
      );
    case 'eu':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="29" r="13" fill="#FDBA74" stroke="#334155" strokeWidth="2.5" />
          <circle cx="35" cy="28" r="1.8" fill="#0F172A" />
          <circle cx="45" cy="28" r="1.8" fill="#0F172A" />
          <path d="M36 34c3 2.5 5 2.5 8 0" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 64c2-10 8-16 16-16s14 6 16 16" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
          <path d="M40 53l-6-7" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="33" cy="35" r="2.2" fill="#0F172A" />
          <circle cx="47" cy="35" r="2.2" fill="#0F172A" />
          <ellipse cx="40" cy="47" rx="4" ry="5" fill="#F43F5E" />
        </svg>
      );
    case 'oito':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="16" width="48" height="48" rx="10" fill="#FACC15" stroke="#B45309" strokeWidth="2.8" />
          <circle cx="40" cy="31" r="8" fill="none" stroke="#DC2626" strokeWidth="5" />
          <circle cx="40" cy="48" r="9.5" fill="none" stroke="#DC2626" strokeWidth="5" />
        </svg>
      );
    case 'pato':
    case 'pula':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="44" cy="48" rx="18" ry="13" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          <circle cx="30" cy="31" r="11" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          <path d="M19 32l-9 3 9 3z" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="27" cy="29" r="2" fill="#0F172A" />
          <path d="M38 61v7M48 61v7M34 68h8M44 68h8" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'pote':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 32h32l-4 32H28L24 32z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="21" y="25" width="38" height="8" rx="3" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M40 25v-9M34 25l-5-7M46 25l5-7" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="40" cy="14" r="4" fill="#F43F5E" />
          <circle cx="28" cy="17" r="3.5" fill="#FACC15" />
          <circle cx="52" cy="17" r="3.5" fill="#F43F5E" />
        </svg>
      );
    case 'pipa':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="42" rx="22" ry="18" fill="#B45309" stroke="#451A03" strokeWidth="2.5" />
          <path d="M27 28v28M40 24v36M53 28v28" stroke="#451A03" strokeWidth="2" />
          <path d="M19 37h42M19 47h42" stroke="#64748B" strokeWidth="3" />
          <circle cx="40" cy="42" r="4" fill="#FDE047" stroke="#451A03" strokeWidth="2" />
        </svg>
      );
    case 'papa':
    case 'tio':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="32" r="14" fill="#FDBA74" stroke="#334155" strokeWidth="2.5" />
          <path d="M26 29c2-10 26-10 28 0" fill="#475569" stroke="#334155" strokeWidth="2" />
          <circle cx="35" cy="31" r="2" fill="#0F172A" />
          <circle cx="45" cy="31" r="2" fill="#0F172A" />
          <path d="M35 38c3 3 7 3 10 0" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 64c0-10 8-16 18-16s18 6 18 16" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
        </svg>
      );
    case 'pe':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M28 16v28c0 8-8 14-8 20 0 4 4 6 10 6h24c5 0 8-3 8-7s-4-7-10-7H42V16H28z" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'tatu':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M20 52c0-15 10-25 23-25 12 0 19 9 20 25H20z" fill="#A8A29E" stroke="#44403C" strokeWidth="2.5" />
          <path d="M32 29v23M41 27v25M50 30v22" stroke="#57534E" strokeWidth="2" />
          <ellipse cx="62" cy="47" rx="8" ry="6" fill="#D6D3D1" stroke="#44403C" strokeWidth="2.2" />
          <circle cx="64" cy="45" r="1.8" fill="#0F172A" />
          <path d="M20 50l-9 4" stroke="#78716C" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'tomate':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="46" r="20" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M40 26l-8-7 5 9-10 2 9 4-5 7 9-5 9 5-5-7 9-4-10-2 5-9z" fill="#22C55E" stroke="#15803D" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="32" cy="40" rx="3" ry="5" fill="#FCA5A5" transform="rotate(-25 32 40)" />
        </svg>
      );
    case 'tapete':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="24" width="48" height="32" rx="4" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="23" y="30" width="34" height="20" rx="2" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <path d="M12 28h4M12 36h4M12 44h4M12 52h4M64 28h4M64 36h4M64 44h4M64 52h4" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'tela':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 14l-18 52M40 14l18 52M40 14v52" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <rect x="22" y="22" width="36" height="28" rx="2" fill="#FEF9C3" stroke="#92400E" strokeWidth="2.5" />
        </svg>
      );
    case 'teia':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 14v52M14 40h52M21 21l38 38M59 21L21 59" stroke="#64748B" strokeWidth="2" />
          <circle cx="40" cy="40" r="10" fill="none" stroke="#64748B" strokeWidth="2" />
          <circle cx="40" cy="40" r="20" fill="none" stroke="#64748B" strokeWidth="2" />
          <circle cx="40" cy="40" r="4" fill="#0F172A" />
        </svg>
      );
    case 'lua':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M48 18c-13 2-22 14-20 28 2 12 13 20 26 18-10-3-16-12-16-23s6-20 10-23z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="56" cy="27" r="2.5" fill="#FDE047" />
          <circle cx="61" cy="40" r="2" fill="#FDE047" />
        </svg>
      );
    case 'lupa':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="35" cy="35" r="16" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3.5" />
          <path d="M47 47l16 16" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M27 29c2-4 6-6 10-6" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'lata':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="24" y="22" width="32" height="40" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <rect x="24" y="32" width="32" height="20" fill="#F43F5E" />
          <ellipse cx="40" cy="22" rx="16" ry="5" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );
    case 'lima':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="43" rx="20" ry="16" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <path d="M40 27c5-7 11-8 15-4-4 5-9 6-15 4z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <circle cx="33" cy="39" r="3" fill="#BBF7D0" />
        </svg>
      );
    case 'lado':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="14" y="26" width="22" height="28" rx="5" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="44" y="26" width="22" height="28" rx="5" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        </svg>
      );
    case 'dado':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="18" y="18" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#0F766E" strokeWidth="3" />
          <circle cx="30" cy="30" r="4" fill="#0F766E" />
          <circle cx="50" cy="30" r="4" fill="#0F766E" />
          <circle cx="40" cy="40" r="4" fill="#0F766E" />
          <circle cx="30" cy="50" r="4" fill="#0F766E" />
          <circle cx="50" cy="50" r="4" fill="#0F766E" />
        </svg>
      );
    case 'dedo':
    case 'doi':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M35 16c0-4 6-4 6 0v22h6c3 0 5 2 5 5v10c0 9-6 14-14 14h-4c-7 0-12-5-12-12V43c0-3 3-5 6-5h7V16z" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'dia':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="14" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M40 14v8M40 58v8M14 40h8M58 40h8M22 22l5 5M53 53l5 5M58 22l-5 5M27 53l-5 5" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'dama':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 28l7-10 9 7 9-7 7 10H24z" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="40" cy="39" r="11" fill="#FDBA74" stroke="#334155" strokeWidth="2.2" />
          <path d="M24 64l6-15h20l6 15H24z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'mala':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M32 24v-6h16v6" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="16" y="25" width="48" height="36" rx="6" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M28 25v36M52 25v36" stroke="#FDE047" strokeWidth="3" />
        </svg>
      );
    case 'mota':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="23" cy="52" r="10" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="57" cy="52" r="10" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M23 52l12-16h14l8 16M46 28l8 8" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 24h10" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'mula':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="23" y="42" width="28" height="16" rx="6" fill="#A16207" stroke="#451A03" strokeWidth="2.5" />
          <path d="M46 44l10-16 8 4-5 12" fill="#A16207" stroke="#451A03" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 28l-3-11M57 28l2-11" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
          <path d="M27 58v10M46 58v10" stroke="#451A03" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'mola':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 32l44-8v8l-44 6V32z" fill="#D97706" stroke="#78350F" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 46l44 8v-8l-44-6v6z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="44" cy="39" r="4" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
        </svg>
      );
    case 'mimo':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 60C24 49 16 39 16 29c0-7 5-12 12-12 5 0 9 3 12 7 3-4 7-7 12-7 7 0 12 5 12 12 0 10-8 20-24 31z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
  }
};
