import React from 'react';
import type { Locale } from '@veil/game-core/public';
import { VeilLogo } from '../components/VeilLogo';

export const CreditsView: React.FC<{ locale: Locale }> = ({ locale }) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="dossier-sheet p-8 sm:p-10">
        <VeilLogo variant="full" />

        <p className="mt-6 font-editorial text-2xl italic text-[#C7AB74]">
          "Not every secret is a lie. Not every memory is true. And not every mystery has a killer."
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#A98C57]/25 pt-8 sm:grid-cols-2 text-sm text-[#CFC5AB]">
          <div>
            <h2 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
              {locale === 'th' ? 'สถาปัตยกรรมระบบ' : 'TECHNICAL ARCHITECTURE'}
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed">
              <li>• Frontend: React 19, TypeScript, Vite, Tailwind CSS (Vercel-ready)</li>
              <li>• Core Engine: `@veil/game-core` Pure Deterministic Rules & Scenario Validator</li>
              <li>• Online Multiplayer: Cloudflare Workers + Durable Objects WebSocket Hibernation</li>
              <li>• Local Pass & Play: Offline Browser Engine + IndexedDB / localStorage</li>
              <li>• Database: None (Zero permanent database; ephemeral TTL room auto-purge)</li>
            </ul>
          </div>

          <div>
            <h2 className="font-archive text-xs tracking-[0.2em] text-[#A98C57] uppercase">
              {locale === 'th' ? 'การออกแบบศิลป์และเสียง' : 'ART DIRECTION & AUDIO'}
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed">
              <li>• Visual Direction: Editorial Horror · Vintage Archive · 35mm Low-Key Film</li>
              <li>• Typography: Cormorant Garamond, Noto Serif Thai, IBM Plex Sans Thai & Mono</li>
              <li>• Audio Engine: Procedural Web Audio API Scenario Soundscapes & SFX</li>
              <li>• Launch Scenarios: 5 Complete Bilingual Cases (100+ Cards, 2–8 Players)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
