// Ilustrasi SVG buatan sendiri. Warnanya tetap (seperti gambar), terbaca di tema terang maupun gelap.
const Tooth = ({ x = 0, y = 0, s = 1, mood = 'happy' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M30 4C18-4 0 2 0 24c0 14 7 20 9 33 2 12 4 23 11 23 8 0 5-22 14-22s6 22 14 22c7 0 9-11 11-23 2-13 9-19 9-33C68 2 50-4 38 4q-4 2.500-8 0z" fill="#fff" stroke="#14555c" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="23" cy="28" r="3.500" fill="#14555c" /><circle cx="45" cy="28" r="3.500" fill="#14555c" />
    <circle cx="15" cy="37" r="4" fill="#ffb4ac" /><circle cx="53" cy="37" r="4" fill="#ffb4ac" />
    <path d={mood === 'happy' ? 'M25 37q9 10 18 0' : 'M27 43q7-6 14 0'} fill="none" stroke="#14555c" strokeWidth="3" strokeLinecap="round" />
  </g>
)
const Plus = ({ x, y, s = 1, c = '#fff' }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-3-9h6v6h6v6H3v6h-6V3h-6v-6h6z" fill={c} />
const Drop = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-12C0-12 9 0 9 5A9 9 0 0 1-9 5C-9 0 0-12 0-12z" fill="#5cc6e8" stroke="#14555c" strokeWidth="1.500" />

export function Hero() {
  return (
    <svg className="art" viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="390" height="230" fill="#cdeff0" />
      <circle cx="332" cy="55" r="27" fill="#ffe3a8" />
      <g fill="#fff"><ellipse cx="70" cy="62" rx="34" ry="12" /><ellipse cx="92" cy="54" rx="22" ry="12" /><ellipse cx="250" cy="36" rx="30" ry="9" /></g>
      <path d="M0 165Q80 112 175 160T390 140v90H0z" fill="#9fdccf" />
      <g stroke="#14555c" strokeWidth="2.500" strokeLinejoin="round">
        <rect x="232" y="108" width="112" height="82" rx="6" fill="#fff" />
        <path d="M224 112l64-36 64 36z" fill="#12969c" />
        <rect x="274" y="148" width="28" height="42" rx="4" fill="#bfe8ea" />
        <rect x="244" y="128" width="20" height="18" rx="3" fill="#bfe8ea" /><rect x="312" y="128" width="20" height="18" rx="3" fill="#bfe8ea" />
        <circle cx="288" cy="101" r="11" fill="#fff" />
      </g>
      <Plus x={288} y={101} s={0.75} c="#e5636f" />
      <path d="M0 196Q110 162 220 190T390 182v48H0z" fill="#5fc0a8" />
      <Tooth x={52} y={118} s={1.05} />
      <g stroke="#14555c" strokeWidth="3" strokeLinecap="round"><path d="M140 198l24-48" /><circle cx="169" cy="139" r="14" fill="#e8fbff" /></g>
      <Drop x={34} y={150} /><Drop x={142} y={112} s={0.7} />
      <Plus x={196} y={78} s={0.9} /><Plus x={36} y={104} s={0.6} />
    </svg>
  )
}

export function Spot({ kind }) {
  const body = {
    gejala: <><Tooth x={36} y={14} s={0.95} mood="worry" /><circle cx="112" cy="30" r="19" fill="#fff" stroke="#14555c" strokeWidth="2.500" /><text x="112" y="39" textAnchor="middle" fontSize="26" fontWeight="800" fill="#e5636f">?</text></>,
    saliva: <><g stroke="#14555c" strokeWidth="3" strokeLinejoin="round"><path d="M58 22h40v56a20 20 0 0 1-40 0z" fill="#fff" /><path d="M58 60h40v18a20 20 0 0 1-40 0z" fill="#5cc6e8" /><path d="M52 22h52M58 40h12M58 51h8" fill="none" /></g><Drop x={122} y={40} /><Drop x={34} y={64} s={0.8} /></>,
    foto: <><g stroke="#14555c" strokeWidth="3" strokeLinejoin="round"><rect x="30" y="28" width="96" height="66" rx="14" fill="#fff" /><path d="M56 28l8-13h28l8 13" fill="#12969c" /><circle cx="78" cy="61" r="23" fill="#bfe8ea" /></g><Tooth x={65} y={47} s={0.38} /><circle cx="112" cy="42" r="5" fill="#e5636f" /></>,
    periksa: <><Tooth x={30} y={18} s={0.95} /><g stroke="#14555c" strokeWidth="6" strokeLinecap="round"><path d="M134 92l-20-26" /><circle cx="105" cy="54" r="19" fill="#e8fbff" strokeWidth="3" /></g></>,
    lab: <><g stroke="#14555c" strokeWidth="3" strokeLinejoin="round"><path d="M64 16v26L40 84q-6 12 8 12h60q14 0 8-12L92 42V16" fill="#fff" /><path d="M52 64h52l12 22q4 8-6 8H48q-10 0-6-8z" fill="#8fd9c4" /><path d="M56 16h44" /></g><Plus x={128} y={34} c="#e5636f" /></>,
    hasil: <><g stroke="#14555c" strokeWidth="3" strokeLinejoin="round"><rect x="42" y="16" width="72" height="84" rx="10" fill="#fff" /><rect x="62" y="8" width="32" height="16" rx="6" fill="#12969c" /><path d="M54 44l6 6 11-12M54 68l6 6 11-12" fill="none" strokeLinecap="round" /><path d="M80 46h22M80 70h22" strokeLinecap="round" /></g><Plus x={130} y={36} c="#e5636f" /></>,
  }[kind]
  return <svg className="spot" viewBox="0 0 156 108" aria-hidden="true"><ellipse cx="78" cy="58" rx="74" ry="48" fill="#cdeff0" />{body}</svg>
}

export function Avatar({ sex }) {
  const hair = '#3d2b2b'
  return (
    <svg className="avatar" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill={sex === 'P' ? '#ffd9d3' : '#cdeff0'} />
      {sex === 'P' && <path d="M11 36V22a13 13 0 0 1 26 0v14z" fill={hair} />}
      <path d="M9 45c2-9 8-12 15-12s13 3 15 12a24 24 0 0 1-30 0z" fill="#12969c" />
      <circle cx="24" cy="22" r="10" fill="#f3c6a5" />
      <path d={sex === 'P' ? 'M14 21c1-8 5-10 10-10s9 2 10 10c-5 0-9-2-11-5-2 3-5 5-9 5z' : 'M14 20c0-7 5-10 10-10s11 2 10 10c-2-4-5-4-10-4s-8 0-10 4z'} fill={hair} />
      <circle cx="20.500" cy="23" r="1.300" fill={hair} /><circle cx="27.500" cy="23" r="1.300" fill={hair} />
      <path d="M21 27q3 2.500 6 0" fill="none" stroke={hair} strokeWidth="1.300" strokeLinecap="round" />
    </svg>
  )
}

export function Icon({ name }) {
  const d = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    plus: 'M12 5v14M5 12h14',
    book: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14',
    search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm5 12l4 4',
    back: 'M15 5l-7 7 7 7',
    out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9',
  }[name]
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
}
