export type AtomicCircuitPreset = 'handheld-pcb' | 'audio-dsp' | 'motherboard' | 'none';

export type AtomicCircuit = AtomicCircuitPreset | (string & {});

export interface AtomicCircuitMeta {
  id: AtomicCircuitPreset;
  name: string;
  description: string;
}

export const ATOMIC_CIRCUIT_PRESETS: readonly AtomicCircuitMeta[] = [
  {
    id: 'handheld-pcb',
    name: 'Handheld PCB',
    description: 'Dual QFP console board, gold edge pins, quartz crystal & SMD arrays',
  },
  {
    id: 'audio-dsp',
    name: 'Audio DSP',
    description: 'DAC chip, silver aluminum capacitors, toroid coil & differential traces',
  },
  {
    id: 'motherboard',
    name: 'Logic Bus',
    description: 'Parallel address bus ribbons, PLCC socket, DIP switch & via grid',
  },
  {
    id: 'none',
    name: 'Clear Resin',
    description: 'Pure translucent molded plastic without internal board overlay',
  },
] as const;

function toSvgDataUrl(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

const HANDHELD_PCB_SVG = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="260" height="220" viewBox="0 0 260 220">
  <defs>
    <linearGradient id="ic" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2c3136"/>
      <stop offset="100%" stop-color="#0d1013"/>
    </linearGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef4f9"/>
      <stop offset="55%" stop-color="#8b96a2"/>
      <stop offset="100%" stop-color="#3a424a"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffe17d"/>
      <stop offset="100%" stop-color="#b88424"/>
    </linearGradient>
  </defs>

  <!-- Subtle dark fiberglass FR-4 ground pour islands -->
  <rect x="0" y="0" width="260" height="220" fill="#06140c" fill-opacity="0.52"/>
  <path d="M8 10h96l12 12v42H8z" fill="#0b2416" fill-opacity="0.5"/>
  <path d="M138 14h114v84l-14 14h-82l-18-18z" fill="#0a2013" fill-opacity="0.45"/>
  <path d="M10 120h116l18 18v72H10z" fill="#0a2214" fill-opacity="0.48"/>

  <!-- Dense Copper & Tinned Bus Traces -->
  <g fill="none" stroke="#d9b252" stroke-opacity="0.55" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 24h36l14 14h24"/>
    <path d="M0 29h33l14 14h27"/>
    <path d="M0 34h30l14 14h30"/>
    <path d="M0 39h27l14 14h33"/>
    <path d="M120 34h46l12-12h82"/>
    <path d="M120 40h49l12-12h79"/>
    <path d="M120 46h52l12-12h76"/>
    <path d="M120 52h44l14 14v34h82"/>
    <path d="M120 58h38l14 14v34h88"/>
    <path d="M48 76v42l14 14h48"/>
    <path d="M54 76v38l14 14h42"/>
    <path d="M60 76v34l14 14h36"/>
    <path d="M196 98v48l-18 18h-44"/>
    <path d="M202 98v52l-18 18h-50"/>
    <path d="M0 156h38l14-14h22"/>
    <path d="M0 162h41l14-14h19"/>
    <path d="M168 176l16 16v28"/>
    <path d="M174 170l16 16v34"/>
  </g>

  <!-- Silver Solder Via Rings -->
  <g fill="#0c1510" stroke="#e8eff5" stroke-opacity="0.72" stroke-width="1.2">
    <circle cx="36" cy="24" r="2.2"/><circle cx="166" cy="34" r="2.2"/>
    <circle cx="178" cy="22" r="2.2"/><circle cx="62" cy="132" r="2.2"/>
    <circle cx="178" cy="164" r="2.2"/><circle cx="196" cy="98" r="2.2"/>
    <circle cx="222" cy="64" r="2.5"/><circle cx="24" cy="192" r="2.5"/>
    <circle cx="144" cy="202" r="2.2"/><circle cx="236" cy="198" r="2.5"/>
  </g>

  <!-- Gold Edge Fingers -->
  <g fill="url(#gold)" fill-opacity="0.82">
    <rect x="136" y="4" width="4" height="10" rx="0.8"/>
    <rect x="143" y="4" width="4" height="10" rx="0.8"/>
    <rect x="150" y="4" width="4" height="10" rx="0.8"/>
    <rect x="157" y="4" width="4" height="10" rx="0.8"/>
    <rect x="164" y="4" width="4" height="10" rx="0.8"/>
    <rect x="171" y="4" width="4" height="10" rx="0.8"/>
    <rect x="178" y="4" width="4" height="10" rx="0.8"/>
    <rect x="185" y="4" width="4" height="10" rx="0.8"/>
  </g>

  <!-- Primary QFP Controller IC (U1) -->
  <g transform="translate(74, 24)">
    <g fill="#d9e3ec" fill-opacity="0.88">
      <rect x="6" y="-4" width="2.2" height="5"/><rect x="12" y="-4" width="2.2" height="5"/>
      <rect x="18" y="-4" width="2.2" height="5"/><rect x="24" y="-4" width="2.2" height="5"/>
      <rect x="30" y="-4" width="2.2" height="5"/><rect x="36" y="-4" width="2.2" height="5"/>
      <rect x="6" y="43" width="2.2" height="5"/><rect x="12" y="43" width="2.2" height="5"/>
      <rect x="18" y="43" width="2.2" height="5"/><rect x="24" y="43" width="2.2" height="5"/>
      <rect x="30" y="43" width="2.2" height="5"/><rect x="36" y="43" width="2.2" height="5"/>
      <rect x="-4" y="6" width="5" height="2.2"/><rect x="-4" y="12" width="5" height="2.2"/>
      <rect x="-4" y="18" width="5" height="2.2"/><rect x="-4" y="24" width="5" height="2.2"/>
      <rect x="-4" y="30" width="5" height="2.2"/><rect x="-4" y="36" width="5" height="2.2"/>
      <rect x="43" y="6" width="5" height="2.2"/><rect x="43" y="12" width="5" height="2.2"/>
      <rect x="43" y="18" width="5" height="2.2"/><rect x="43" y="24" width="5" height="2.2"/>
      <rect x="43" y="30" width="5" height="2.2"/><rect x="43" y="36" width="5" height="2.2"/>
    </g>
    <rect x="0" y="0" width="44" height="44" rx="2.5" fill="url(#ic)" stroke="#4c555e" stroke-width="1"/>
    <circle cx="6" cy="6" r="1.8" fill="#636d77"/>
    <text x="22" y="21" text-anchor="middle" fill="#cfd8e0" font-size="6.5" font-family="monospace" font-weight="bold">CPU-Z80</text>
    <text x="22" y="30" text-anchor="middle" fill="#8996a3" font-size="5" font-family="monospace">9842A-UK</text>
  </g>

  <!-- Secondary SOIC Memory Chip (U2) -->
  <g transform="translate(86, 134)">
    <g fill="#d9e3ec" fill-opacity="0.86">
      <rect x="5" y="-4" width="2.4" height="5"/><rect x="11" y="-4" width="2.4" height="5"/>
      <rect x="17" y="-4" width="2.4" height="5"/><rect x="23" y="-4" width="2.4" height="5"/>
      <rect x="29" y="-4" width="2.4" height="5"/><rect x="35" y="-4" width="2.4" height="5"/>
      <rect x="5" y="25" width="2.4" height="5"/><rect x="11" y="25" width="2.4" height="5"/>
      <rect x="17" y="25" width="2.4" height="5"/><rect x="23" y="25" width="2.4" height="5"/>
      <rect x="29" y="25" width="2.4" height="5"/><rect x="35" y="25" width="2.4" height="5"/>
    </g>
    <rect x="0" y="0" width="42" height="26" rx="2" fill="url(#ic)" stroke="#4c555e" stroke-width="1"/>
    <text x="21" y="15" text-anchor="middle" fill="#cfd8e0" font-size="6" font-family="monospace">SRAM-256</text>
  </g>

  <!-- Silver Quartz Crystal Can + Electrolytic Capacitors -->
  <rect x="198" y="38" width="26" height="11" rx="5" fill="url(#cap)" stroke="#232a30"/>
  <text x="211" y="45.5" text-anchor="middle" fill="#1b2126" font-size="4.8" font-family="monospace" font-weight="bold">16.0M</text>

  <circle cx="28" cy="108" r="10" fill="#14181c" stroke="#626d78"/>
  <circle cx="28" cy="108" r="7.5" fill="url(#cap)"/>
  <path d="M23 108h10M28 103v10" stroke="#424b54" stroke-width="0.9"/>

  <circle cx="228" cy="148" r="12" fill="#14181c" stroke="#626d78"/>
  <circle cx="228" cy="148" r="9" fill="url(#cap)"/>
  <path d="M222 148h12M228 142v12" stroke="#424b54" stroke-width="1"/>

  <!-- SMD Ceramic Resistors & Caps -->
  <g transform="translate(154, 118)">
    <rect x="0" y="0" width="12" height="5" rx="0.8" fill="#8b5a2b"/>
    <rect x="0" y="0" width="2.5" height="5" fill="#dfe6ec"/>
    <rect x="9.5" y="0" width="2.5" height="5" fill="#dfe6ec"/>
    <rect x="0" y="9" width="12" height="5" rx="0.8" fill="#8b5a2b"/>
    <rect x="0" y="9" width="2.5" height="5" fill="#dfe6ec"/>
    <rect x="9.5" y="9" width="2.5" height="5" fill="#dfe6ec"/>
    <rect x="0" y="18" width="12" height="5" rx="0.8" fill="#23292e"/>
    <rect x="0" y="18" width="2.5" height="5" fill="#dfe6ec"/>
    <rect x="9.5" y="18" width="2.5" height="5" fill="#dfe6ec"/>
  </g>

  <!-- Crisp Silkscreen Designators -->
  <g fill="#ffffff" fill-opacity="0.46" font-size="6" font-family="monospace">
    <text x="64" y="20">U1</text>
    <text x="74" y="130">U2</text>
    <text x="198" y="34">Y1</text>
    <text x="16" y="94">C14</text>
    <text x="212" y="132">C19</text>
    <text x="148" y="113">R102</text>
  </g>
</svg>
`);

const AUDIO_DSP_SVG = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="260" height="220" viewBox="0 0 260 220">
  <defs>
    <linearGradient id="alu" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f2f6fa"/>
      <stop offset="60%" stop-color="#96a2ae"/>
      <stop offset="100%" stop-color="#3c444d"/>
    </linearGradient>
    <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2c3238"/>
      <stop offset="100%" stop-color="#0d1013"/>
    </linearGradient>
  </defs>
  <rect width="260" height="220" fill="#07130d" fill-opacity="0.54"/>

  <!-- Symmetrical L/R Stereo Bus Traces -->
  <g fill="none" stroke="#e4be63" stroke-opacity="0.56" stroke-width="1.35">
    <path d="M0 36h44l14 14h42"/>
    <path d="M0 44h40l14 14h46"/>
    <path d="M0 176h44l14-14h42"/>
    <path d="M0 184h40l14-14h46"/>
    <path d="M148 56h42l14-14h56"/>
    <path d="M148 164h42l14 14h56"/>
    <path d="M124 84v52"/>
    <path d="M130 84v52"/>
  </g>

  <!-- Large Audio Electrolytic Filter Caps -->
  ${[
    [40, 82, 13],
    [40, 138, 13],
    [216, 74, 15],
    [216, 146, 15],
  ].map(([cx, cy, r]) =>
    `<g transform="translate(${cx},${cy})"><circle r="${r}" fill="#14191e" stroke="#626d78"/><circle r="${r - 2.5}" fill="url(#alu)"/><path d="M-${r - 5} 0h${(r - 5) * 2}M0 -${r - 5}v${(r - 5) * 2}" stroke="#444d56" stroke-width="0.9"/></g>`
  ).join('')}

  <!-- Center DAC DSP Chip -->
  <g transform="translate(100, 46)">
    <g fill="#e0e8ef" fill-opacity="0.86">
      <rect x="6" y="-4" width="2.4" height="5"/><rect x="14" y="-4" width="2.4" height="5"/>
      <rect x="22" y="-4" width="2.4" height="5"/><rect x="30" y="-4" width="2.4" height="5"/>
      <rect x="38" y="-4" width="2.4" height="5"/>
      <rect x="6" y="37" width="2.4" height="5"/><rect x="14" y="37" width="2.4" height="5"/>
      <rect x="22" y="37" width="2.4" height="5"/><rect x="30" y="37" width="2.4" height="5"/>
      <rect x="38" y="37" width="2.4" height="5"/>
    </g>
    <rect width="48" height="38" rx="3" fill="url(#chip)" stroke="#535d67"/>
    <text x="24" y="18" text-anchor="middle" fill="#d9e4ee" font-size="6.5" font-family="monospace" font-weight="bold">DAC-96K</text>
    <text x="24" y="27" text-anchor="middle" fill="#8998a6" font-size="5" font-family="monospace">STEREO</text>
  </g>

  <!-- Copper Toroidal Inductor Coil -->
  <g transform="translate(124, 152)">
    <circle r="19" fill="#1b1409" fill-opacity="0.82" stroke="#d48a3b" stroke-width="4.5" stroke-dasharray="3.2 1.6"/>
    <circle r="9" fill="#07130d" stroke="#855a26" stroke-width="1"/>
  </g>

  <!-- Twin DIP-8 Op-Amps -->
  <g transform="translate(154, 100)">
    <rect width="24" height="16" rx="1.5" fill="url(#chip)" stroke="#545e68"/>
    <text x="12" y="10" text-anchor="middle" fill="#ced9e2" font-size="5.2" font-family="monospace">OP275</text>
  </g>

  <g fill="#ffffff" fill-opacity="0.46" font-size="6" font-family="monospace">
    <text x="96" y="38">U-DAC</text>
    <text x="150" y="95">OP1</text>
    <text x="108" y="182">L1 TOROID</text>
    <text x="200" y="48">2200uF</text>
  </g>
</svg>
`);

const MOTHERBOARD_SVG = toSvgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="260" height="220" viewBox="0 0 260 220">
  <rect width="260" height="220" fill="#06120c" fill-opacity="0.54"/>

  <!-- Parallel Data & Address Bus Ribbons -->
  <g fill="none" stroke="#d8b454" stroke-opacity="0.54" stroke-width="1.2">
    ${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${18 + i * 5}h64l18 18v128"/>`).join('')}
    ${Array.from({ length: 8 }, (_, i) => `<path d="M126 ${24 + i * 5}h66l16 16h52"/>`).join('')}
    ${Array.from({ length: 7 }, (_, i) => `<path d="M126 ${136 + i * 5}h72l14-14h48"/>`).join('')}
  </g>

  <!-- Large Square PLCC Socketed Processor -->
  <g transform="translate(86, 68)">
    <rect x="-5" y="-5" width="60" height="60" rx="3" fill="#1b2025" stroke="#5c6670" stroke-width="1.5"/>
    <rect x="2" y="2" width="46" height="46" rx="2" fill="#0d1013" stroke="#3c444d"/>
    <text x="25" y="24" text-anchor="middle" fill="#dde6ee" font-size="7" font-family="monospace" font-weight="bold">BUS-68K</text>
    <text x="25" y="33" text-anchor="middle" fill="#8896a4" font-size="5" font-family="monospace">PLCC-68</text>
  </g>

  <!-- Header Pin Array & DIP Switch Bank -->
  <g transform="translate(174, 72)">
    <rect width="46" height="22" rx="2" fill="#1b2a1f" stroke="#c8d6cc" stroke-opacity="0.4"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${4 + i * 6.5}" y="4" width="4" height="14" rx="0.6" fill="#eef4f9" fill-opacity="0.82"/>`).join('')}
  </g>

  <!-- Silver Via Grid -->
  <g fill="#08130d" stroke="#e4edf5" stroke-opacity="0.68" stroke-width="1">
    ${Array.from({ length: 6 }, (_, i) => `<circle cx="${164 + i * 14}" cy="194" r="2.1"/>`).join('')}
    ${Array.from({ length: 6 }, (_, i) => `<circle cx="${164 + i * 14}" cy="204" r="2.1"/>`).join('')}
  </g>

  <g fill="#ffffff" fill-opacity="0.48" font-size="6" font-family="monospace">
    <text x="86" y="58">SOCKET-U1</text>
    <text x="174" y="66">SW1 DIP</text>
    <text x="164" y="186">JTAG-HDR</text>
  </g>
</svg>
`);

const PRESET_MAP: Record<AtomicCircuitPreset, string> = {
  'handheld-pcb': HANDHELD_PCB_SVG,
  'audio-dsp': AUDIO_DSP_SVG,
  motherboard: MOTHERBOARD_SVG,
  none: 'none',
};

/**
 * Resolves a preset circuit identifier (`'handheld-pcb'`, `'audio-dsp'`, `'motherboard'`, `'none'`)
 * or custom image URL / CSS `url(...)` string into a CSS `background-image` token value.
 */
export function resolveAtomicCircuitCss(circuit?: AtomicCircuit): {
  preset: string;
  cssImage: string;
} {
  if (!circuit || circuit === 'handheld-pcb') {
    return { preset: 'handheld-pcb', cssImage: HANDHELD_PCB_SVG };
  }
  if (circuit in PRESET_MAP) {
    const key = circuit as AtomicCircuitPreset;
    return { preset: key, cssImage: PRESET_MAP[key] };
  }
  const trimmed = circuit.trim();
  if (!trimmed || trimmed === 'none') {
    return { preset: 'none', cssImage: 'none' };
  }
  const cssUrl = trimmed.startsWith('url(') ? trimmed : `url("${trimmed.replace(/"/g, '\\"')}")`;
  return { preset: 'custom', cssImage: cssUrl };
}
