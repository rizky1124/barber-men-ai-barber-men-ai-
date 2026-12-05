```react
import React, { useState, useEffect, useRef, useMemo, useId, Component } from 'react';
import {
  Home,
  Compass,
  ScanFace,
  Bookmark,
  User,
  Camera,
  Upload,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Scissors,
  Share2,
  Download,
  ChevronRight,
  ChevronLeft,
  Search,
  SlidersHorizontal,
  Users,
  Award,
  Layers,
  Eye,
  EyeOff,
  Key,
  Smartphone,
  Info,
  X,
  Check,
  ShieldCheck,
  Cpu,
  ArrowRight,
  FileText,
  RotateCcw,
  Maximize2,
  History,
  Settings,
  Image as ImageIcon,
  Wand2,
  Zap,
} from 'lucide-react';

// ============================================================================
// KONFIGURASI GEMINI API (LIVE PRODUCTION & APK MANDIRI)
// ============================================================================
const GEMINI_API_KEY = '';
const VISION_MODEL = 'gemini-3-flash-preview';
const IMAGE_EDIT_MODEL = 'gemini-3.1-flash-image';

const STORAGE_KEYS = {
  ANALYSES: 'barber_men_ai_analyses_live_v2',
  PRESCRIPTIONS: 'barber_men_ai_prescriptions_live_v2',
  PROFILE: 'barber_men_ai_barber_profile_live_v2',
  API_KEY: 'barber_men_ai_custom_api_key_v1',
};

function getEffectiveApiKey() {
  try {
    const savedKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
    if (savedKey && savedKey.trim()) {
      return savedKey.trim();
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return GEMINI_API_KEY;
}

// ============================================================================
// ERROR BOUNDARY - Menjamin kestabilan aplikasi jika terjadi error runtime
// ============================================================================
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Terjadi kesalahan sistem.' };
  }

  componentDidCatch(error, info) {
    console.error('BARBER MEN AI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060B18] text-white flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 text-center shadow-2xl">
            <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-white mb-2">Terjadi Gangguan Aplikasi</h2>
            <p className="text-xs text-slate-300 mb-5">{this.state.errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-sm"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// KONSTANTA & KATALOG 10 MODEL RAMBUT PROFESIONAL
// ============================================================================
const FACE_SHAPES = ['Oval', 'Round', 'Square', 'Rectangle', 'Diamond', 'Heart', 'Oblong'];

const SCAN_ANGLES = [
  {
    id: 'front',
    title: 'Front View',
    subtitle: 'Tampak Depan',
    guide: 'Hadap lurus ke kamera, pencahayaan merata, dahi & garis rambut terlihat jelas.',
  },
  {
    id: 'side',
    title: 'Side View',
    subtitle: 'Tampak Samping',
    guide: 'Miring ke samping agar profil sisi kepala, pelipis, telinga, dan garis rahang terlihat jelas.',
  },
];

const HAIRSTYLE_CATALOG = [
  {
    id: 'hair-flow',
    name: 'Hair Flow (Bro Flow)',
    category: 'Medium & Natural',
    svgVariant: 'flow',
    suitableFaces: ['Oval', 'Square', 'Diamond', 'Heart'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'Medium',
    matchReason:
      'Menyeimbangkan proporsi tulang pipi dan rahang dengan alur jatuh rambut alami ke belakang, memberi kesan elegan dan bervolume.',
    topLength: 'Grown out, medium length (100–130 mm)',
    sidesLength: 'Natural scissor blend (25–45 mm)',
    backDetail: 'Keep full, natural tapered neckline (15–30 mm)',
    technique: 'Scissor over comb, layering diagonal belakang, point cutting ringan untuk pergerakan.',
    prescription: {
      top: 'Grown out, medium length (100–130 mm) dengan layering lembut ke belakang.',
      sides: 'Natural scissor blend (25–45 mm), tanpa clipper terlalu tipis di pelipis.',
      back: 'Keep full (20–35 mm) mengikuti bentuk oksipital, rapikan nape secara natural.',
      angles: {
        front: 'Poni panjang mencapai tulang hidung/alis saat ditarik, sisir menyamping-belakang (off-face flow).',
        left: 'Gradasi gunting menyatu ke belakang telinga, sideburn natural tapered 9–12 mm.',
        right: 'Seimbangkan bobot sisi kanan dengan point cutting agar tidak menggembung di atas telinga.',
        back: 'Pertahankan volume crown & occipital bone; bersihkan bulu halus tengkuk tanpa garis keras.',
      },
      barberInstruction:
        'Gunakan gunting secara penuh (full scissor cut). Pertahankan panjang bagian atas 10–13 cm untuk efek mengalir alami. Lakukan channel cutting tipis di area tebal agar rambut jatuh rapi ke belakang tanpa terlihat kaku.',
    },
  },
  {
    id: 'textured-crop',
    name: 'Textured French Crop',
    category: 'Short & Modern',
    svgVariant: 'crop',
    suitableFaces: ['Oval', 'Oblong', 'Rectangle', 'Diamond', 'Heart'],
    suitableHairGroups: ['Straight', 'Wavy', 'Curly'],
    suitableDensity: ['Low', 'Medium', 'High'],
    maintenance: 'Low',
    matchReason:
      'Fringe bertekstur di dahi membantu menyamarkan dahi lebar/garis rambut mundur sekaligus memperkuat struktur wajah.',
    topLength: 'Short textured crop (35–55 mm)',
    sidesLength: 'Mid skin fade atau Taper #0.5–#2 (1.5–6 mm)',
    backDetail: 'Drop fade halus mengikuti kontur tulang kepala (0.5–6 mm)',
    technique: 'Deep point cutting di bagian atas, clipper fade bertahap, razor texturizing pada fringe.',
    prescription: {
      top: 'Short textured crop (35–55 mm) dengan tekstur tajam ke arah depan.',
      sides: 'Mid fade dari 0.5 mm (no guard open) naik ke 6 mm (Guard #2).',
      back: 'Drop fade di belakang telinga menjaga kepadatan area crown.',
      angles: {
        front: 'Blunt atau choppy fringe 15–20 mm di atas garis alis untuk membingkai dahi.',
        left: 'Transisi mid fade bersih mulai 2 cm di atas telinga dengan blending tanpa garis.',
        right: 'Samakan tinggi garis fade dengan sisi kiri; jaga sudut temple tetap tajam.',
        back: 'Turunkan lengkungan fade di bawah tulang oksipital agar bentuk kepala terlihat kokoh.',
      },
      barberInstruction:
        'Arahkan potongan bagian atas ke depan (forward growth). Gunakan deep point cutting untuk menciptakan separasi tekstur. Sisi samping gunakan mid drop fade mulai 0.5 mm hingga blend ke Guard #2 (6 mm).',
    },
  },
  {
    id: 'mid-fade-pompadour',
    name: 'Modern Mid-Fade Pompadour',
    category: 'Classic & Sharp',
    svgVariant: 'pompadour',
    suitableFaces: ['Round', 'Square', 'Oval', 'Heart'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'High',
    matchReason:
      'Volume tinggi di bagian atas memanjangkan visual wajah bulat dan menegaskan sudut rahang untuk siluet maskulin premium.',
    topLength: 'Graduated long front (85–115 mm) ke crown (50–65 mm)',
    sidesLength: 'Mid skin fade (0–4.5 mm / Guard #0–#1.5)',
    backDetail: 'Tapered mid fade bersih hingga tengkuk (0–6 mm)',
    technique: 'Clipper over comb untuk koneksi weight line, graduation cut ke depan, blow-dry shaping.',
    prescription: {
      top: 'Panjang depan 90–115 mm menyusut bertahap ke crown 55 mm untuk elevasi maksimal.',
      sides: 'Mid fade bersih dari 0 mm naik ke 4.5 mm (Guard #1.5) dengan weight line terukur.',
      back: 'Mid fade simetris yang menyatu mulus ke crown tanpa membuat cowlick berdiri.',
      angles: {
        front: 'Elevasi volume 4–5 cm di garis depan dengan sudut samping rapi dan kontras.',
        left: 'Koneksi clipper-over-comb halus di parietal ridge agar rambut mudah disisir ke belakang.',
        right: 'Hard atau natural part tipis opsional di sisi kanan sesuai arah pusaran rambut.',
        back: 'Blending rapat di bawah crown; tengkuk dibersihkan hingga 0 mm skin finish.',
      },
      barberInstruction:
        'Pertahankan panjang ekstra di front hairline (minimal 9 cm) untuk membentuk gelombang pompadour. Gunakan teknik clipper-over-comb di parietal ridge agar transisi dari Guard #1.5 ke bagian atas tetap mulus.',
    },
  },
  {
    id: 'classic-side-part',
    name: 'Executive Side Part Taper',
    category: 'Classic & Gentleman',
    svgVariant: 'sidepart',
    suitableFaces: ['Oval', 'Square', 'Round', 'Rectangle'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Low', 'Medium', 'High'],
    maintenance: 'Medium',
    matchReason:
      'Belahan samping terstruktur menciptakan asimetri klasik yang rapi, cocok untuk profil profesional maupun formal.',
    topLength: 'Medium neat top (55–75 mm)',
    sidesLength: 'Classic scissor taper / Guard #1.5–#3 (4.5–10 mm)',
    backDetail: 'Tapered nape rapi natural (3–9 mm)',
    technique: 'Natural parting line, scissor over comb presisi, light thinning di sisi berat.',
    prescription: {
      top: 'Panjang 55–75 mm disisir menyamping rapi mengikuti belahan alami.',
      sides: 'Classic taper Guard #1.5 (4.5 mm) di bawah naik ke Guard #3 (10 mm).',
      back: 'Tapered classic neckline (3 mm) dengan kontur belakang rapi dan formal.',
      angles: {
        front: 'Belahan samping sejajar puncak lengkung alis; volume depan sedang dan rapi.',
        left: 'Sisi pendek rapi di bawah garis belahan, sideburn tirus natural 4.5 mm.',
        right: 'Sisi panjang menyatu dengan parietal ridge tanpa undercut ekstrem.',
        back: 'Gradasi lembut dari crown ke tengkuk; garis tepi tengkuk dibersihkan presisi.',
      },
      barberInstruction:
        'Temukan garis belahan alami mengikuti arah putaran crown. Potong bagian atas 6–7 cm menggunakan gunting dengan sedikit elevasi di depan. Sisi samping gunakan taper klasik 4.5 mm ke 10 mm dan selesaikan dengan scissor-over-comb.',
    },
  },
  {
    id: 'korean-two-block',
    name: 'Modern Two Block Cut',
    category: 'Trendy & Asian Fit',
    svgVariant: 'twoblock',
    suitableFaces: ['Oval', 'Diamond', 'Heart', 'Oblong'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'Medium',
    matchReason:
      'Kontras dua lapisan mengurangi ketebalan rambut samping yang sering mengembang, sambil menjaga tampilan atas tetap lembut dan stylish.',
    topLength: 'Layered medium-long (85–120 mm)',
    sidesLength: 'Disconnected inner taper Guard #2–#3 (6–9 mm)',
    backDetail: 'Clean tapered undercut di bawah occipital (6–10 mm)',
    technique: 'Disconnected layering, slide cutting untuk mengurangi beban ujung rambut.',
    prescription: {
      top: 'Layered panjang 85–120 mm dengan jatuhan comma atau curtain ringan.',
      sides: 'Sisi dalam dipotong pendek Guard #2–#3 (6–9 mm), tertutup layer atas.',
      back: 'Taper belakang 6–9 mm naik ke bobot penuh di occipital untuk siluet bulat rapi.',
      angles: {
        front: 'Poni menyentuh alis dengan belahan 60/40 atau 70/30 yang ringan dan bertekstur.',
        left: 'Area atas telinga rapi 6–9 mm sehingga tidak mencuat saat rambut tumbuh.',
        right: 'Layer atas jatuh mulus menutupi 50% area samping untuk efek wajah lebih tirus.',
        back: 'Bentuk siluet C-curve dari crown ke tengkuk; hindari garis undercut yang terlalu tinggi.',
      },
      barberInstruction:
        'Buat parting tapal kuda (horseshoe section) tepat di bawah parietal ridge. Potong bagian bawah dengan Guard #2.5–#3 (7.5–9 mm). Lepaskan bagian atas, potong 9–11 cm dengan slide cutting agar ujung rambut ringan dan mudah dibentuk.',
    },
  },
  {
    id: 'curly-low-taper',
    name: 'Curly Top with Low Taper',
    category: 'Curly & Textured',
    svgVariant: 'curly',
    suitableFaces: ['Oval', 'Square', 'Round', 'Diamond'],
    suitableHairGroups: ['Curly', 'Coily', 'Wavy'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'Low',
    matchReason:
      'Memaksimalkan tekstur ikal alami di bagian atas sementara low taper menjaga area pelipis dan tengkuk tetap tajam dan bersih.',
    topLength: 'Defined curls (50–80 mm stretched)',
    sidesLength: 'Low temple taper (0.5–6 mm) dengan sisi atas tetap penuh',
    backDetail: 'Low blowout nape taper (0.5–6 mm)',
    technique: 'Freehand scissor shaping pada kondisi rambut lembab, detail lineup di pelipis.',
    prescription: {
      top: 'Pertahankan panjang ikal 50–80 mm (saat ditarik) dengan bentuk bundar proporsional.',
      sides: 'Low taper di pelipis (0.5 mm ke 6 mm), sisakan volume samping natural.',
      back: 'Low taper di area tengkuk (0.5 mm ke 6 mm) menjaga kepadatan di belakang kepala.',
      angles: {
        front: 'Bentuk ikal jatuh ringan di atas dahi; rapikan garis sudut pelipis tanpa memundurkan hairline.',
        left: 'Taper rendah fokus di area sideburn 2–3 cm saja, sisanya menyatu dengan tekstur ikal.',
        right: 'Samakan ketinggian taper kanan dan kiri; bentuk siluet dengan freehand scissor.',
        back: 'Bersihkan garis tengkuk dengan low taper halus; biarkan crown penuh untuk definisi curl.',
      },
      barberInstruction:
        'Jangan gunakan thinning shears pada rambut ikal/keriting agar tidak memicu frizz. Bentuk bagian atas dengan gunting freehand. Fokuskan clipper hanya pada low taper di area pelipis dan tengkuk (0.5 mm ke 6 mm).',
    },
  },
  {
    id: 'buzz-drop-fade',
    name: 'Precision Buzz Cut + Drop Fade',
    category: 'Ultra Short & Bold',
    svgVariant: 'buzz',
    suitableFaces: ['Oval', 'Square', 'Diamond'],
    suitableHairGroups: ['Straight', 'Wavy', 'Curly', 'Coily'],
    suitableDensity: ['Low', 'Medium', 'High'],
    maintenance: 'Low',
    matchReason:
      'Tampilan minimalis berkarakter kuat yang menonjolkan struktur tulang wajah dan sangat cocok untuk rambut tipis maupun tebal.',
    topLength: 'Uniform buzz Guard #3 atau #4 (10–13 mm)',
    sidesLength: 'Skin drop fade (0–6 mm)',
    backDetail: 'Curved drop fade mengikuti garis tulang kepala belakang (0–6 mm)',
    technique: 'Uniform clipper cut, zero-gap foil shaver di base fade, razor sharp lineup.',
    prescription: {
      top: 'Potong rata menggunakan Guard #3 (10 mm) atau Guard #4 (13 mm) searah & berlawanan tumbuh.',
      sides: 'Skin drop fade mulus dari 0 mm (foil shaver) naik menyatu ke Guard #3.',
      back: 'Drop fade melengkung turun di belakang telinga untuk mempertahankan siluet kepala.',
      angles: {
        front: 'Lineup dahi tajam dan simetris tanpa mendorong hairline alami terlalu jauh.',
        left: 'Foil shaver di bagian bawah, transisi halus 0.5 mm -> 1.5 mm -> 3 mm -> 6 mm.',
        right: 'Kontrol simetri gradasi kanan dan kiri di bawah pencahayaan langsung.',
        back: 'Lengkungan drop fade di bawah tulang oksipital memberi kesan kepala proporsional.',
      },
      barberInstruction:
        'Ratakan bagian atas dengan Guard #3.5 atau #4 (11–13 mm) mengikuti kontur kepala. Buat guideline skin drop fade melengkung turun di belakang telinga, haluskan dengan lever play dan selesaikan lineup dahi dengan trimmer presisi.',
    },
  },
  {
    id: 'ivy-league',
    name: 'Ivy League Crew Cut',
    category: 'Short & Smart',
    svgVariant: 'ivyleague',
    suitableFaces: ['Oval', 'Square', 'Round', 'Oblong', 'Rectangle'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Low', 'Medium', 'High'],
    maintenance: 'Low',
    matchReason:
      'Lebih panjang di bagian depan dibanding crew cut biasa sehingga bisa dibelah samping ringan; sangat fleksibel dan rapi sepanjang hari.',
    topLength: 'Short graduated top (25–45 mm di depan, 15–20 mm di crown)',
    sidesLength: 'Low-to-mid taper Guard #1–#2 (3–6 mm)',
    backDetail: 'Clean classic taper (3–6 mm)',
    technique: 'Graduation cut ke depan, scissor over comb untuk transisi halus, tekstur ringan di depan.',
    prescription: {
      top: 'Depan 35–45 mm menyusut bertahap ke bagian crown 16–20 mm.',
      sides: 'Taper rapi Guard #1 (3 mm) di bawah naik ke Guard #2 (6 mm).',
      back: 'Gradasi lembut dari crown ke tengkuk 3 mm dengan finish natural.',
      angles: {
        front: 'Cukup panjang untuk disisir sedikit ke samping atau naik ringan di bagian depan.',
        left: 'Transisi rapat di pelipis dan atas telinga, sideburn meruncing rapi.',
        right: 'Koneksi seamless tanpa disconnection; cocok untuk tampilan eksekutif muda.',
        back: 'Crown dipotong terkontrol 16–18 mm agar tidak berdiri (anti-cowlick).',
      },
      barberInstruction:
        'Gunakan teknik graduation dari crown (16 mm) naik menuju hairline depan (40 mm). Sisi samping gunakan Guard #1 (3 mm) ke Guard #2 (6 mm) dan hubungkan ke atas dengan scissor-over-comb yang bersih.',
    },
  },
  {
    id: 'slick-back-undercut',
    name: 'Slick Back Tapered Undercut',
    category: 'Bold & Classic',
    svgVariant: 'slickback',
    suitableFaces: ['Oval', 'Square', 'Round', 'Diamond'],
    suitableHairGroups: ['Straight', 'Wavy'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'High',
    matchReason:
      'Menarik rambut ke belakang membuka keseluruhan wajah dengan tegas, memberi kesan dewasa, percaya diri, dan sangat terstruktur.',
    topLength: 'Long slicked top (110–140 mm)',
    sidesLength: 'High taper atau faded undercut Guard #0.5–#2 (1.5–6 mm)',
    backDetail: 'Disconnected atau blended high taper (1.5–6 mm)',
    technique: 'Square layering di bagian atas, high clipper fade di samping, tekstur ujung untuk fleksibilitas.',
    prescription: {
      top: 'Panjang 110–140 mm merata agar mampu mencapai crown saat disisir ke belakang.',
      sides: 'Tapered undercut dari 1.5 mm ke 6 mm dengan garis pemisah bersih di parietal.',
      back: 'Taper tinggi hingga tulang oksipital, menyatu halus dengan jatuhan rambut atas.',
      angles: {
        front: 'Garis rambut terbuka bersih ke belakang, tanpa poni jatuh ke dahi.',
        left: 'Kontras tajam antara sisi pendek dan panjang bagian atas yang licin rapi.',
        right: 'Pastikan ketinggian undercut sejajar sempurna dengan sisi kiri.',
        back: 'Sisakan panjang cukup di crown agar rambut atas menutupi transisi belakang.',
      },
      barberInstruction:
        'Pertahankan panjang penuh bagian atas (11–14 cm) agar rambut tidak terangkat di bagian tengah saat disisir ke belakang. Lakukan taper undercut Guard #0.5 hingga #2 di sisi samping dan bersihkan garis tepi.',
    },
  },
  {
    id: 'modern-mullet-taper',
    name: 'Modern Burst-Fade Mullet',
    category: 'Edgy & Contemporary',
    svgVariant: 'mullet',
    suitableFaces: ['Oval', 'Diamond', 'Heart', 'Square'],
    suitableHairGroups: ['Wavy', 'Curly', 'Straight'],
    suitableDensity: ['Medium', 'High'],
    maintenance: 'Medium',
    matchReason:
      'Burst fade melingkari telinga menonjolkan siluet dinamis sementara tekstur atas dan belakang memberi karakter modern dan artistik.',
    topLength: 'Textured choppy top (65–90 mm)',
    sidesLength: 'Burst skin fade di sekitar telinga (0.5–6 mm)',
    backDetail: 'Extended textured tail (80–110 mm) dengan layering lembut',
    technique: 'Semi-circular burst fade, razor layering di belakang, point cutting agresif di atas.',
    prescription: {
      top: 'Textured choppy layers (65–90 mm) bervolume di crown dan lembut di dahi.',
      sides: 'Burst fade setengah lingkaran di sekitar telinga (0.5 mm ke 6 mm).',
      back: 'Biarkan panjang terstruktur 80–110 mm dengan ujung melancip ringan (textured tail).',
      angles: {
        front: 'Fringe bertekstur ringan jatuh di atas alis; area pelipis sangat bersih.',
        left: 'Pola burst fade melingkar rapi dari pelipis turun tepat di belakang telinga.',
        right: 'Simetris dengan sisi kiri; jaga transisi menuju rambut belakang tetap mengalir.',
        back: 'Layering vertikal mengurangi ketebalan berlebih agar jatuhan belakang tidak mengembang.',
      },
      barberInstruction:
        'Buat burst fade setengah lingkaran fokus di sekitar telinga (0.5 mm ke 6 mm) tanpa memotong area rambut belakang. Gunakan razor atau point cutting di bagian atas (7–9 cm) dan layer bagian belakang (8–11 cm) agar jatuh bertekstur.',
    },
  },
];

const INITIAL_PROFILE = {
  barberName: 'Master Barber',
  shopName: 'BARBER MEN AI Studio',
  specialty: 'Precision Fade & Scissor Architecture',
  location: 'Indonesia',
  experienceYears: '5+ Tahun',
};

// ============================================================================
// UTILITAS GAMBAR & GEMINI API ENGINE (LIVE AI)
// ============================================================================

function compressImageDataUrl(dataUrl, maxDim = 820, quality = 0.8) {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch {
      resolve(dataUrl);
    }
  });
}

function parseDataUrl(dataUrl) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) {
    return { mimeType: 'image/jpeg', data: '' };
  }
  return { mimeType: match[1], data: match[2] };
}

async function fetchGeminiWithRetry(url, payload, maxRetries = 3) {
  let attempt = 0;
  let lastError = null;

  while (attempt <= maxRetries) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        return await response.json();
      }

      if (response.status === 429 || response.status >= 500) {
        if (attempt < maxRetries) {
          const delayMs = Math.pow(2, attempt) * 1000;
          await new Promise((r) => setTimeout(r, delayMs));
          attempt += 1;
          continue;
        }
      }

      let errMsg = `Permintaan AI gagal (HTTP ${response.status}).`;
      try {
        const errBody = await response.json();
        if (errBody?.error?.message) errMsg = errBody.error.message;
      } catch {}

      if (response.status === 400 || response.status === 401 || response.status === 403) {
        errMsg = `${errMsg} — Jika Anda menjalankan APK mandiri, pastikan Gemini API Key sudah diisi dengan benar di menu Profile.`;
      }

      throw new Error(errMsg);
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && !String(err?.message || '').includes('API Key')) {
        const delayMs = Math.pow(2, attempt) * 1000;
        await new Promise((r) => setTimeout(r, delayMs));
        attempt += 1;
        continue;
      }
      throw lastError;
    }
  }
  throw lastError || new Error('Gagal terhubung ke layanan Gemini AI.');
}

// Tes koneksi API Key (untuk mode APK Mandiri)
async function testGeminiApiKeyConnection(keyToTest) {
  const effectiveKey = (keyToTest ?? '').trim() || getEffectiveApiKey();
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${VISION_MODEL}:generateContent?key=${encodeURIComponent(effectiveKey)}`;
  const payload = {
    contents: [{ role: 'user', parts: [{ text: 'Balas singkat dengan satu kata: SIAP' }] }],
  };
  const result = await fetchGeminiWithRetry(apiUrl, payload, 1);
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Tidak ada respons dari Gemini AI.');
  }
  return text.trim();
}

// Analisis 2 foto wajah & rambut (Depan & Samping) menggunakan Gemini Vision API
async function runGeminiFaceHairAnalysis({ photos, clientNotes }) {
  const apiKey = getEffectiveApiKey();
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${VISION_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const sidePhotoSource = photos.side || photos.right || photos.left;
  if (!photos?.front || !sidePhotoSource) {
    throw new Error('Foto tampak depan dan tampak samping wajib tersedia sebelum analisis dimulai.');
  }

  const [frontCmp, sideCmp] = await Promise.all([
    compressImageDataUrl(photos.front, 768, 0.8),
    compressImageDataUrl(sidePhotoSource, 768, 0.8),
  ]);

  const frontPart = parseDataUrl(frontCmp);
  const sidePart = parseDataUrl(sideCmp);

  if (!frontPart.data || !sidePart.data) {
    throw new Error('Format foto tidak valid. Silakan unggah ulang foto JPG atau PNG.');
  }

  const catalogListText = HAIRSTYLE_CATALOG.map(
    (h) => `- "${h.id}": ${h.name} (${h.category}, cocok untuk: ${h.suitableFaces.join('/')}, rambut: ${h.suitableHairGroups.join('/')})`
  ).join('\n');

  const systemInstruction = `Anda adalah Master Barber Senior, Trichologist, dan Spesialis Geometri Wajah di BARBER MEN AI.
Tugas Anda menganalisis 2 foto pelanggan (1. Front View / Tampak Depan, 2. Side View / Tampak Samping) secara akurat dan profesional dalam Bahasa Indonesia (tetap gunakan istilah barbershop internasional seperti Fade, Taper, Crown, Hairline, Scissor over comb).
Jawab HANYA sesuai skema JSON yang diminta.`;

  const userPrompt = `Analisis 2 foto pelanggan ini secara menyeluruh:
- Foto 1: Front View (Tampak Depan)
- Foto 2: Side View (Tampak Samping)
${clientNotes ? `\nCatatan keinginan pelanggan: "${clientNotes}"` : ''}

Identifikasi:
1. faceShape: pilih tepat satu dari [Oval, Round, Square, Rectangle, Diamond, Heart, Oblong]
2. faceShapeConfidence: tingkat keyakinan persentase mis. "92%"
3. hairType: pilih tepat satu dari [1A, 1B, 1C, 2A, 2B, 2C, 3A, 3B, 3C, 4A, 4B, 4C]
4. hairTypeLabel: label lengkap mis. "2A Wavy (Gelombang Halus)"
5. hairDensity: pilih tepat satu dari [Low, Medium, High]
6. hairline, forehead, faceProportions, hairTexture, crownCondition, hairGrowthDirection (jelaskan observasi nyata dari foto depan dan samping secara spesifik dan ringkas dalam Bahasa Indonesia; untuk crownCondition berikan estimasi proporsional berdasarkan profil samping-atas dan kepadatan rambut yang terlihat).
7. aiSummary: ringkasan konsultasi barber 2 kalimat.
8. recommendations: pilih 6 sampai 8 gaya rambut terbaik yang PALING COCOK dari daftar catalogId berikut (urutkan dari paling cocok #1):
${catalogListText}

Untuk setiap rekomendasi, isi catalogId persis sesuai daftar di atas, matchScore (75-99), personalizedReason (alasan spesifik untuk wajah & rambut pelanggan pada foto ini), dan tailoredBarberTip (saran teknis potong khusus untuk kondisi rambut/kepala pelanggan ini).`;

  const payload = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [
      {
        role: 'user',
        parts: [
          { text: userPrompt },
          { inlineData: { mimeType: frontPart.mimeType, data: frontPart.data } },
          { inlineData: { mimeType: sidePart.mimeType, data: sidePart.data } },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          faceShape: { type: 'STRING' },
          faceShapeConfidence: { type: 'STRING' },
          hairType: { type: 'STRING' },
          hairTypeLabel: { type: 'STRING' },
          hairDensity: { type: 'STRING' },
          hairline: { type: 'STRING' },
          forehead: { type: 'STRING' },
          faceProportions: { type: 'STRING' },
          hairTexture: { type: 'STRING' },
          crownCondition: { type: 'STRING' },
          hairGrowthDirection: { type: 'STRING' },
          aiSummary: { type: 'STRING' },
          recommendations: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                catalogId: { type: 'STRING' },
                matchScore: { type: 'INTEGER' },
                personalizedReason: { type: 'STRING' },
                tailoredBarberTip: { type: 'STRING' },
              },
              required: ['catalogId', 'matchScore', 'personalizedReason', 'tailoredBarberTip'],
            },
          },
        },
        required: [
          'faceShape',
          'faceShapeConfidence',
          'hairType',
          'hairTypeLabel',
          'hairDensity',
          'hairline',
          'forehead',
          'faceProportions',
          'hairTexture',
          'crownCondition',
          'hairGrowthDirection',
          'aiSummary',
          'recommendations',
        ],
      },
    },
  };

  const result = await fetchGeminiWithRetry(apiUrl, payload);
  const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('AI tidak mengembalikan hasil analisis. Pastikan foto wajah terlihat jelas.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const cleaned = rawText.replace(/`{3}json|`{3}/g, '').trim();
    parsed = JSON.parse(cleaned);
  }

  const validIds = new Set(HAIRSTYLE_CATALOG.map((h) => h.id));
  const seen = new Set();
  const normalizedRecs = [];

  (parsed.recommendations || []).forEach((rec) => {
    if (validIds.has(rec.catalogId) && !seen.has(rec.catalogId)) {
      seen.add(rec.catalogId);
      normalizedRecs.push({
        catalogId: rec.catalogId,
        matchScore: Math.min(99, Math.max(70, Number(rec.matchScore) || 88)),
        personalizedReason: rec.personalizedReason || '',
        tailoredBarberTip: rec.tailoredBarberTip || '',
      });
    }
  });

  if (normalizedRecs.length < 6) {
    for (const item of HAIRSTYLE_CATALOG) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        normalizedRecs.push({
          catalogId: item.id,
          matchScore: 82,
          personalizedReason: item.matchReason,
          tailoredBarberTip: item.prescription.barberInstruction,
        });
      }
      if (normalizedRecs.length >= 6) break;
    }
  }

  return {
    metrics: {
      faceShape: FACE_SHAPES.includes(parsed.faceShape) ? parsed.faceShape : parsed.faceShape || 'Oval',
      faceShapeConfidence: parsed.faceShapeConfidence || '90%',
      hairType: parsed.hairType || '2A',
      hairTypeLabel: parsed.hairTypeLabel || `${parsed.hairType || '2A'} Hair`,
      hairDensity: ['Low', 'Medium', 'High'].includes(parsed.hairDensity)
        ? parsed.hairDensity
        : 'Medium',
      hairline: parsed.hairline || 'Natural hairline terdeteksi.',
      forehead: parsed.forehead || 'Proporsional dengan wajah.',
      faceProportions: parsed.faceProportions || 'Proporsi wajah seimbang.',
      hairTexture: parsed.hairTexture || 'Tekstur alami sesuai klasifikasi.',
      crownCondition: parsed.crownCondition || 'Kondisi crown terpantau baik.',
      hairGrowthDirection: parsed.hairGrowthDirection || 'Arah tumbuh alami terdeteksi.',
      aiSummary: parsed.aiSummary || 'Analisis AI selesai berdasarkan foto depan & samping pelanggan.',
    },
    recommendations: normalizedRecs.slice(0, 8),
  };
}

// Simulasi Gaya Rambut Photorealistic menggunakan Gemini Image Editing
const SIMULATOR_ANGLES = [
  {
    id: 'three-quarter-right',
    label: '3/4 Samping Kanan + Wajah',
    shortLabel: '3/4 Kanan',
    badge: '3/4 SAMPING KANAN',
    description: 'Menampilkan detail fade/taper sisi kanan sambil tetap memperlihatkan wajah dengan jelas.',
  },
  {
    id: 'three-quarter-left',
    label: '3/4 Samping Kiri + Wajah',
    shortLabel: '3/4 Kiri',
    badge: '3/4 SAMPING KIRI',
    description: 'Menampilkan detail fade/taper sisi kiri sambil tetap memperlihatkan wajah dengan jelas.',
  },
  {
    id: 'front',
    label: 'Tampak Depan (Pose Asli)',
    shortLabel: 'Depan',
    badge: 'TAMPAK DEPAN',
    description: 'Mempertahankan sudut kamera depan persis seperti foto asli pelanggan.',
  },
];

async function runGeminiHairstyleSimulation({
  sourcePhoto,
  sideRefPhoto = null,
  style,
  customNotes,
  viewAngle = 'three-quarter-right',
}) {
  const apiKey = getEffectiveApiKey();
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_EDIT_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const compressedMain = await compressImageDataUrl(sourcePhoto, 900, 0.85);
  const mainImg = parseDataUrl(compressedMain);
  if (!mainImg.data) {
    throw new Error('Foto sumber tidak valid. Silakan unggah ulang foto pelanggan.');
  }

  const parts = [];
  let angleInstruction = '';

  if (viewAngle === 'three-quarter-right') {
    angleInstruction = `CAMERA ANGLE & POSE (CRITICAL):
- Render the person in a natural THREE-QUARTER (3/4) RIGHT SIDE-PROFILE PORTRAIT (head gently angled ~35–45 degrees so the RIGHT side of the head, right temple, ear, sideburn, fade/taper graduation, and back-crown silhouette are clearly visible, WHILE the person's full face—both eyes, nose, mouth, jawline, and expression—remains clearly visible and unmistakably recognizable).
- This 3/4 angle is specifically so the customer and barber can judge BOTH how the hairstyle frames the face AND how the side fade/taper looks from the side.`;
  } else if (viewAngle === 'three-quarter-left') {
    angleInstruction = `CAMERA ANGLE & POSE (CRITICAL):
- Render the person in a natural THREE-QUARTER (3/4) LEFT SIDE-PROFILE PORTRAIT (head gently angled ~35–45 degrees so the LEFT side of the head, left temple, ear, sideburn, fade/taper graduation, and back-crown silhouette are clearly visible, WHILE the person's full face—both eyes, nose, mouth, jawline, and expression—remains clearly visible and unmistakably recognizable).
- This 3/4 angle is specifically so the customer and barber can judge BOTH how the hairstyle frames the face AND how the side fade/taper looks from the side.`;
  } else {
    angleInstruction = `CAMERA ANGLE & POSE:
- Keep the exact same front-facing camera angle and head pose as the original photo.`;
  }

  const hasSideRef = Boolean(sideRefPhoto && viewAngle !== 'front');

  const editPrompt = `Generate a photorealistic professional barbershop portrait of THIS EXACT PERSON with a new haircut: "${style.name}" (${style.category}).

Haircut specifications:
- Top: ${style.topLength}
- Sides: ${style.sidesLength}
- Back/Neckline: ${style.backDetail}
- Styling technique: ${style.technique}
${customNotes ? `- Additional customer preference: ${customNotes}` : ''}

${angleInstruction}

STRICT IDENTITY & REALISM REQUIREMENTS:
- Preserve the person's EXACT facial identity, eyes, eyebrows, nose, mouth, skin tone, facial hair (if any), age, and clothing style from the reference photo${hasSideRef ? 's (Image 1 is Front View, Image 2 is Side Profile reference for accurate jawline/ear/head shape)' : ''}.
- Make the new haircut blend seamlessly with natural scalp hairline, realistic individual hair strands, clean barbershop fade/taper transition on the side, and natural matching hair color and studio lighting.
- Keep a clean, natural barbershop or studio background consistent with the original lighting.
- Photorealistic result, sharp focus on face and side hair details, no distortion, no text, no watermarks.`;

  parts.push({ text: editPrompt });
  parts.push({
    inlineData: {
      mimeType: mainImg.mimeType,
      data: mainImg.data,
    },
  });

  if (hasSideRef) {
    const compressedSide = await compressImageDataUrl(sideRefPhoto, 768, 0.8);
    const sideImg = parseDataUrl(compressedSide);
    if (sideImg.data) {
      parts.push({
        inlineData: {
          mimeType: sideImg.mimeType,
          data: sideImg.data,
        },
      });
    }
  }

  const payload = {
    contents: [
      {
        role: 'user',
        parts,
      },
    ],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  };

  const result = await fetchGeminiWithRetry(apiUrl, payload);
  const responseParts = result?.candidates?.[0]?.content?.parts || [];
  const imagePart = responseParts.find((p) => p.inlineData && p.inlineData.data);

  if (!imagePart) {
    const textFeedback = responseParts.find((p) => p.text)?.text;
    throw new Error(
      textFeedback ||
        'Model tidak dapat menghasilkan gambar simulasi dari foto ini. Coba gunakan foto wajah yang lebih terang dan jelas.'
    );
  }

  const outMime = imagePart.inlineData.mimeType || 'image/png';
  return `data:${outMime};base64,${imagePart.inlineData.data}`;
}

// ============================================================================
// KOMPONEN LOGO & ILUSTRASI SVG REFERENSI
// ============================================================================
function BrandLogo({ size = 'md' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `goldGrad-${uid}`;
  const dim = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dim} rounded-2xl bg-gradient-to-br from-[#162756] via-[#0E1A3B] to-[#070D1F] border border-amber-400/40 flex items-center justify-center shadow-lg shadow-blue-950/60 relative overflow-hidden shrink-0`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(245,158,11,0.28),transparent_65%)]" />
      <svg viewBox="0 0 48 48" className="w-7 h-7 relative z-10" fill="none">
        <path
          d="M24 4L40 12V25C40 34.5 33 41.2 24 44C15 41.2 8 34.5 8 25V12L24 4Z"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          fill="rgba(37, 99, 235, 0.14)"
        />
        <circle cx="18" cy="30" r="3" stroke="#FBBF24" strokeWidth="2" />
        <circle cx="30" cy="30" r="3" stroke="#FBBF24" strokeWidth="2" />
        <path d="M20.2 27.8L29.5 14.5" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M27.8 27.8L18.5 14.5" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="11" r="1.8" fill="#FBBF24" />
        <defs>
          <linearGradient id={gradId} x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE68A" />
            <stop offset="0.5" stopColor="#D97706" />
            <stop offset="1" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function HairstyleIllustration({ variant, className = 'w-full h-36' }) {
  const uid = useId().replace(/:/g, '');
  const gridId = `grid-${variant}-${uid}`;
  const goldId = `hairFillGold-${uid}`;
  const blueId = `hairFillBlue-${uid}`;

  const renderHairPath = () => {
    switch (variant) {
      case 'flow':
        return (
          <>
            <path
              d="M36 52 C32 30, 48 16, 72 18 C92 19, 108 32, 104 54 C99 44, 88 38, 72 39 C58 39, 46 43, 36 52 Z"
              fill={`url(#${goldId})`}
              stroke="#FCD34D"
              strokeWidth="1.5"
            />
            <path d="M46 31 Q72 22 96 34" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <path d="M42 39 Q70 29 99 42" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            <path d="M35 52 C33 62, 36 72, 41 75" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M105 52 C107 62, 104 72, 99 75" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'crop':
        return (
          <>
            <path
              d="M40 48 C40 26, 52 19, 70 19 C88 19, 100 26, 100 48 L95 45 L89 49 L82 44 L74 49 L66 44 L58 49 L51 44 L45 48 Z"
              fill={`url(#${blueId})`}
              stroke="#93C5FD"
              strokeWidth="1.5"
            />
            <path d="M46 32 L54 27 M60 31 L70 25 M76 31 L86 26 M88 35 L95 31" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M40 50 L42 64 M100 50 L98 64" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="2 3" />
          </>
        );
      case 'pompadour':
        return (
          <>
            <path
              d="M41 48 C38 22, 54 10, 74 12 C95 14, 103 27, 99 48 C93 38, 84 34, 70 35 C56 36, 47 40, 41 48 Z"
              fill={`url(#${goldId})`}
              stroke="#FBBF24"
              strokeWidth="1.6"
            />
            <path d="M48 27 C60 17, 80 17, 93 26" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M51 34 C64 26, 80 26, 91 33" stroke="#93C5FD" strokeWidth="1.2" strokeLinecap="round" />
          </>
        );
      case 'sidepart':
        return (
          <>
            <path
              d="M40 50 C40 27, 54 18, 72 19 C89 20, 100 29, 100 50 C92 40, 82 37, 56 38 L50 45 Z"
              fill={`url(#${blueId})`}
              stroke="#FBBF24"
              strokeWidth="1.5"
            />
            <path d="M52 24 L56 42" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M58 29 Q78 24 94 34" stroke="#BFDBFE" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
      case 'twoblock':
        return (
          <>
            <path
              d="M37 54 C36 28, 52 17, 70 17 C88 17, 104 28, 103 54 C96 47, 88 45, 76 46 L70 37 L64 47 C52 46, 44 48, 37 54 Z"
              fill={`url(#${blueId})`}
              stroke="#93C5FD"
              strokeWidth="1.5"
            />
            <path d="M48 33 Q60 25 69 36" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M92 33 Q80 25 71 36" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
      case 'curly':
        return (
          <>
            <path
              d="M41 47 C36 39, 41 29, 48 26 C51 18, 62 15, 70 18 C78 14, 90 18, 93 26 C101 29, 104 40, 98 48 C91 42, 83 41, 70 42 C57 41, 48 42, 41 47 Z"
              fill={`url(#${goldId})`}
              stroke="#FBBF24"
              strokeWidth="1.5"
            />
            <circle cx="55" cy="30" r="5" stroke="#FEF3C7" strokeWidth="1.2" opacity="0.8" />
            <circle cx="70" cy="26" r="5.5" stroke="#FEF3C7" strokeWidth="1.2" opacity="0.8" />
            <circle cx="85" cy="30" r="5" stroke="#FEF3C7" strokeWidth="1.2" opacity="0.8" />
            <circle cx="62" cy="36" r="4" stroke="#93C5FD" strokeWidth="1.1" opacity="0.7" />
            <circle cx="78" cy="36" r="4" stroke="#93C5FD" strokeWidth="1.1" opacity="0.7" />
          </>
        );
      case 'buzz':
        return (
          <>
            <path
              d="M43 49 C43 29, 55 21, 70 21 C85 21, 97 29, 97 49 C88 43, 52 43, 43 49 Z"
              fill="rgba(59,130,246,0.28)"
              stroke="#FBBF24"
              strokeWidth="1.5"
            />
            <path d="M47 45 L93 45" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M45 51 L45 62 M95 51 L95 62" stroke="#60A5FA" strokeWidth="1.2" strokeDasharray="2 2" />
          </>
        );
      case 'ivyleague':
        return (
          <>
            <path
              d="M42 49 C42 28, 54 20, 70 20 C86 20, 98 28, 98 49 C90 42, 78 39, 55 41 L47 46 Z"
              fill={`url(#${blueId})`}
              stroke="#FBBF24"
              strokeWidth="1.4"
            />
            <path d="M54 28 Q72 24 90 31" stroke="#FDE68A" strokeWidth="1.4" strokeLinecap="round" />
          </>
        );
      case 'slickback':
        return (
          <>
            <path
              d="M41 47 C40 24, 54 16, 70 16 C86 16, 100 24, 99 47 C93 38, 82 34, 70 34 C58 34, 47 38, 41 47 Z"
              fill={`url(#${goldId})`}
              stroke="#F59E0B"
              strokeWidth="1.6"
            />
            <path d="M52 24 L56 35 M64 21 L66 34 M76 21 L74 34 M88 24 L84 35" stroke="#FEF3C7" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
      case 'mullet':
      default:
        return (
          <>
            <path
              d="M34 86 C35 72, 37 64, 40 52 C39 29, 52 17, 70 17 C88 17, 101 29, 100 52 C103 64, 105 72, 106 86 C99 82, 95 75, 94 64 L92 48 C83 41, 57 41, 48 48 L46 64 C45 75, 41 82, 34 86 Z"
              fill={`url(#${blueId})`}
              stroke="#FBBF24"
              strokeWidth="1.5"
            />
            <path d="M50 32 L62 26 L70 32 L78 26 L90 32" stroke="#FDE68A" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <div
      className={`${className} rounded-2xl bg-gradient-to-br from-[#0F1E46] via-[#09122B] to-[#060B18] border border-white/10 relative overflow-hidden flex items-center justify-center`}
    >
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#60A5FA" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      </svg>

      <svg viewBox="0 0 140 112" className="w-full h-full max-w-[180px] relative z-10" fill="none">
        <defs>
          <linearGradient id={goldId} x1="35" y1="15" x2="105" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" stopOpacity="0.48" />
            <stop offset="1" stopColor="#1D4ED8" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={blueId} x1="35" y1="15" x2="105" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" stopOpacity="0.52" />
            <stop offset="1" stopColor="#D97706" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        <line x1="70" y1="10" x2="70" y2="102" stroke="#60A5FA" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.45" />
        <line x1="32" y1="58" x2="108" y2="58" stroke="#FBBF24" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.35" />

        <path
          d="M57 86 L56 97 C46 99, 36 103, 30 110 L110 110 C104 103, 94 99, 84 97 L83 86"
          stroke="#475569"
          strokeWidth="1.5"
          fill="rgba(15, 23, 42, 0.7)"
        />
        <path d="M42 54 C38 55, 38 66, 43 68" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M98 54 C102 55, 102 66, 97 68" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
        <path
          d="M44 46 C43 66, 49 82, 70 88 C91 82, 97 66, 96 46 C96 31, 85 23, 70 23 C55 23, 44 31, 44 46 Z"
          fill="#0F172A"
          stroke="#94A3B8"
          strokeWidth="1.6"
        />
        <path d="M54 55 Q60 53 64 55" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M76 55 Q80 53 86 55" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M70 57 L69 68 L72 68" stroke="#64748B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M63 76 Q70 79 77 76" stroke="#94A3B8" strokeWidth="1.3" strokeLinecap="round" />

        {renderHairPath()}
      </svg>

      <span className="absolute top-2 right-2 text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-slate-950/75 border border-amber-400/30 text-amber-300">
        STYLE GUIDE
      </span>
    </div>
  );
}

// ============================================================================
// KOMPONEN MODAL KAMERA (LIVE WEBCAM / ANDROID CAMERA)
// ============================================================================
function CameraCaptureModal({ isOpen, angleInfo, onCapture, onClose, onFallbackUpload }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('environment');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setCameraError('');
    setIsReady(false);

    async function startCamera() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Browser tidak mendukung akses kamera langsung.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 720 }, height: { ideal: 960 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // Abaikan error AbortError jika modal ditutup cepat
          }
          if (active) setIsReady(true);
        }
      } catch {
        if (active) {
          setCameraError(
            'Akses kamera tidak tersedia atau izin ditolak. Gunakan tombol di bawah untuk mengambil foto dari Galeri atau Kamera Perangkat.'
          );
        }
      }
    }

    startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, facingMode]);

  if (!isOpen || !angleInfo) return null;

  const handleTakeSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 800;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    onCapture(dataUrl);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#0B132B] border border-amber-400/30 rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Kamera AI Scanner</p>
            <h3 className="text-base font-bold text-white">
              {angleInfo.title} ({angleInfo.subtitle})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
            aria-label="Tutup kamera"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative bg-slate-950 aspect-[3/4] flex items-center justify-center overflow-hidden">
          {cameraError ? (
            <div className="p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
                <Camera className="w-7 h-7 text-amber-400" />
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{cameraError}</p>
              <button
                onClick={() => {
                  onClose();
                  onFallbackUpload();
                }}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg"
              >
                <Upload className="w-4 h-4" />
                Pilih Foto dari Perangkat
              </button>
            </div>
          ) : (
            <>
              <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-56 h-72 rounded-[50%] border-2 border-dashed border-amber-400/75 shadow-[0_0_0_9999px_rgba(6,11,24,0.45)]" />
              </div>
              <div className="absolute bottom-3 left-4 right-4 bg-slate-950/75 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10">
                <p className="text-[11px] text-slate-200 text-center">{angleInfo.guide}</p>
              </div>
            </>
          )}
        </div>

        <div className="p-4 flex items-center justify-between gap-3 bg-[#080F24]">
          <button
            onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
            disabled={!!cameraError}
            className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs font-medium text-slate-200 flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Balik Kamera
          </button>

          <button
            onClick={handleTakeSnapshot}
            disabled={!isReady || !!cameraError}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg shadow-amber-500/20"
          >
            <Camera className="w-4 h-4" />
            Ambil Foto
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN KONFIRMASI MODAL
// ============================================================================
function ConfirmDialog({ dialog, onClose }) {
  if (!dialog) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5">
      <div className="w-full max-w-sm bg-[#0E1730] border border-white/15 rounded-3xl p-6 shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6 text-rose-400" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">{dialog.title}</h3>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">{dialog.message}</p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 text-sm font-semibold transition"
          >
            Batal
          </button>
          <button
            onClick={() => {
              dialog.onConfirm();
              onClose();
            }}
            className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition shadow-lg shadow-rose-900/30"
          >
            {dialog.confirmLabel || 'Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN BARBER PRESCRIPTION CARD
// ============================================================================
function BarberPrescriptionCard({
  hairstyle,
  clientName = 'Pelanggan',
  analysisMetrics,
  tailoredTip,
  isSaved,
  onSave,
  onShare,
  onOpenSimulator,
  onClose,
}) {
  const [clientViewMode, setClientViewMode] = useState(false);

  if (!hairstyle) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#040814]/95 backdrop-blur-xl overflow-y-auto p-4 flex items-start justify-center">
      <div className="w-full max-w-md my-2 bg-gradient-to-b from-[#0E1938] to-[#080F24] border border-amber-400/35 rounded-3xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-gradient-to-r from-[#132352] via-[#0F1B3F] to-[#132352] border-b border-amber-400/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                BARBER PRESCRIPTION CARD
              </p>
              <p className="text-xs text-slate-300">Untuk: {clientName}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setClientViewMode((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition ${
                clientViewMode
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
              title="Mode Presentasi ke Pelanggan"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {clientViewMode ? 'Normal' : 'Client View'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
              aria-label="Tutup Prescription Card"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="space-y-3">
            <HairstyleIllustration variant={hairstyle.svgVariant} className="w-full h-40" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-1.5">
                  {hairstyle.category}
                </span>
                <h2 className="text-xl font-extrabold text-white tracking-tight">
                  HAIRSTYLE: {hairstyle.name.toUpperCase()}
                </h2>
              </div>
              <span className="shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/30">
                Care: {hairstyle.maintenance}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#070D1F] border border-amber-400/25 p-4 space-y-2.5 font-mono text-xs">
            <div className="flex items-start gap-2">
              <span className="text-amber-400 font-bold w-14 shrink-0">TOP:</span>
              <span className="text-slate-100 leading-relaxed">{hairstyle.prescription.top}</span>
            </div>
            <div className="h-px bg-white/5" />
            <div className="flex items-start gap-2">
              <span className="text-amber-400 font-bold w-14 shrink-0">SIDES:</span>
              <span className="text-slate-100 leading-relaxed">{hairstyle.prescription.sides}</span>
            </div>
            <div className="h-px bg-white/5" />
            <div className="flex items-start gap-2">
              <span className="text-amber-400 font-bold w-14 shrink-0">BACK:</span>
              <span className="text-slate-100 leading-relaxed">{hairstyle.prescription.back}</span>
            </div>
          </div>

          {analysisMetrics && (
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 text-center">
                <p className="text-[10px] text-slate-400 uppercase">Face Shape</p>
                <p className="text-xs font-bold text-white mt-0.5">{analysisMetrics.faceShape}</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 text-center">
                <p className="text-[10px] text-slate-400 uppercase">Hair Type</p>
                <p className="text-xs font-bold text-blue-300 mt-0.5">{analysisMetrics.hairType}</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 text-center">
                <p className="text-[10px] text-slate-400 uppercase">Density</p>
                <p className="text-xs font-bold text-amber-300 mt-0.5">{analysisMetrics.hairDensity}</p>
              </div>
            </div>
          )}

          {tailoredTip && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3.5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Catatan AI Khusus Pelanggan Ini
              </p>
              <p className="text-xs text-amber-50 leading-relaxed">{tailoredTip}</p>
            </div>
          )}

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Panduan Potongan 4 Sudut (mm & Guard)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                { key: 'front', label: '1. Front View (Depan)' },
                { key: 'left', label: '2. Left Side (Samping Kiri)' },
                { key: 'right', label: '3. Right Side (Samping Kanan)' },
                { key: 'back', label: '4. Back View (Belakang)' },
              ].map((item) => (
                <div
                  key={item.key}
                  className="rounded-xl bg-white/[0.04] border border-white/10 p-3"
                >
                  <p className="text-[11px] font-bold text-blue-300 mb-1">{item.label}</p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {hairstyle.prescription.angles[item.key]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {!clientViewMode && (
            <div className="rounded-2xl bg-blue-950/50 border border-blue-500/30 p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Instruksi Teknis untuk Barber
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">
                {hairstyle.prescription.barberInstruction}
              </p>
              <p className="text-[11px] text-amber-300/90 pt-1">
                Teknik Utama: <span className="text-slate-200">{hairstyle.technique}</span>
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={onSave}
              className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                isSaved
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20'
              }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {isSaved ? 'Tersimpan' : 'Save Card'}
            </button>

            <button
              onClick={onShare}
              className="py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-blue-900/30"
            >
              <Share2 className="w-4 h-4" />
              Share / Salin
            </button>
          </div>

          {onOpenSimulator && (
            <button
              onClick={() => {
                onClose();
                onOpenSimulator(hairstyle);
              }}
              className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <Wand2 className="w-4 h-4 text-amber-400" />
              Coba Simulasi Foto AI (Live)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN AI HAIRSTYLE SIMULATOR (3/4 SAMPING + WAJAH)
// ============================================================================
function HairstyleSimulatorView({
  initialPhoto,
  initialAllPhotos,
  initialStyle,
  analyses,
  onBack,
  onOpenPrescription,
  onOpenApiSettings,
  showToast,
}) {
  const [sourcePhoto, setSourcePhoto] = useState(initialPhoto || null);
  const [clientAllPhotos, setClientAllPhotos] = useState(initialAllPhotos || null);
  const [selectedStyleId, setSelectedStyleId] = useState(initialStyle?.id || HAIRSTYLE_CATALOG[0].id);
  const [selectedAngle, setSelectedAngle] = useState('three-quarter-right');
  const [customStyleNotes, setCustomStyleNotes] = useState('');
  const [simulatedPhoto, setSimulatedPhoto] = useState(null);
  const [simulatedStyleName, setSimulatedStyleName] = useState('');
  const [simulatedAngleId, setSimulatedAngleId] = useState('three-quarter-right');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [compareSplit, setCompareSplit] = useState(50);
  const [viewMode, setViewMode] = useState('side-by-side');
  const [beforeSourceType, setBeforeSourceType] = useState('front');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialPhoto) setSourcePhoto(initialPhoto);
    if (initialAllPhotos) setClientAllPhotos(initialAllPhotos);
    if (initialStyle?.id) setSelectedStyleId(initialStyle.id);
    setBeforeSourceType('front');
  }, [initialPhoto, initialAllPhotos, initialStyle]);

  const sideAvailablePhoto =
    clientAllPhotos?.side || clientAllPhotos?.right || clientAllPhotos?.left || null;
  const displayedBeforePhoto =
    beforeSourceType === 'side' && sideAvailablePhoto ? sideAvailablePhoto : sourcePhoto;

  const selectedStyle = useMemo(
    () => HAIRSTYLE_CATALOG.find((h) => h.id === selectedStyleId) || HAIRSTYLE_CATALOG[0],
    [selectedStyleId]
  );

  const activeAngleObj = useMemo(
    () => SIMULATOR_ANGLES.find((a) => a.id === selectedAngle) || SIMULATOR_ANGLES[0],
    [selectedAngle]
  );

  const simulatedAngleObj = useMemo(
    () => SIMULATOR_ANGLES.find((a) => a.id === simulatedAngleId) || SIMULATOR_ANGLES[0],
    [simulatedAngleId]
  );

  const availableClientPhotos = useMemo(() => {
    return analyses
      .filter((a) => a.photos && a.photos.front)
      .map((a) => ({ id: a.id, name: a.clientName, photo: a.photos.front, allPhotos: a.photos }));
  }, [analyses]);

  const handleUploadPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (JPG/PNG/WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSourcePhoto(reader.result);
      setClientAllPhotos(null);
      setBeforeSourceType('front');
      setSimulatedPhoto(null);
      setGenError('');
      showToast('Foto pelanggan berhasil dimuat.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateSimulation = async (overrideAngle = null) => {
    const angleToUse = overrideAngle || selectedAngle;
    if (overrideAngle) {
      setSelectedAngle(overrideAngle);
    }

    if (!sourcePhoto) {
      showToast('Silakan upload atau pilih foto asli pelanggan terlebih dahulu.', 'error');
      return;
    }

    const sideRefPhoto =
      angleToUse === 'front'
        ? null
        : clientAllPhotos?.side ||
          (angleToUse === 'three-quarter-right'
            ? clientAllPhotos?.right || clientAllPhotos?.left
            : clientAllPhotos?.left || clientAllPhotos?.right) ||
          null;

    setIsGenerating(true);
    setGenError('');
    try {
      const outputUrl = await runGeminiHairstyleSimulation({
        sourcePhoto,
        sideRefPhoto,
        style: selectedStyle,
        customNotes: customStyleNotes.trim(),
        viewAngle: angleToUse,
      });
      setSimulatedPhoto(outputUrl);
      setSimulatedStyleName(selectedStyle.name);
      setSimulatedAngleId(angleToUse);
      setCompareSplit(50);
      setViewMode(angleToUse === 'front' ? 'split' : 'side-by-side');
      showToast(`Simulasi "${selectedStyle.name}" berhasil dibuat!`);
    } catch (err) {
      const msg = err?.message || 'Gagal menghasilkan simulasi gambar AI.';
      setGenError(msg);
      showToast('Gagal membuat simulasi AI. Coba lagi.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadResult = () => {
    if (!simulatedPhoto) return;
    const a = document.createElement('a');
    a.href = simulatedPhoto;
    a.download = `barber-men-ai-${selectedStyle.id}-${simulatedAngleId}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Hasil simulasi diunduh.');
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          Kembali
        </button>
        <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 tracking-wider uppercase flex items-center gap-1">
          <Zap className="w-3 h-3" />
          LIVE AI SIMULATOR
        </span>
      </div>

      <div>
        <h1 className="text-xl font-extrabold text-white">AI Hairstyle Simulator</h1>
        <p className="text-xs text-slate-400 mt-1">
          Lihat hasil potongan dari sudut <strong className="text-amber-300">3/4 Samping + Wajah</strong> agar detail fade samping sekaligus kecocokan wajah terlihat jelas.
        </p>
      </div>

      <div className="rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            1. Foto Pelanggan & Hasil Simulasi
          </h2>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/35 text-[11px] font-semibold text-blue-200 flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            {sourcePhoto ? 'Ganti Foto' : 'Upload Foto'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadPhoto}
            className="hidden"
          />
        </div>

        {availableClientPhotos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {availableClientPhotos.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSourcePhoto(item.photo);
                  setClientAllPhotos(item.allPhotos || null);
                  setBeforeSourceType('front');
                  setSimulatedPhoto(null);
                  setGenError('');
                }}
                className={`shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs transition ${
                  sourcePhoto === item.photo
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <img src={item.photo} alt={item.name} className="w-6 h-6 rounded-lg object-cover" />
                <span className="max-w-[110px] truncate">{item.name}</span>
              </button>
            ))}
          </div>
        )}

        {simulatedPhoto && viewMode === 'side-by-side' && !isGenerating ? (
          <div className="grid grid-cols-2 gap-2">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#060B18] aspect-[3/4]">
              <img
                src={displayedBeforePhoto}
                alt="Foto Asli Before"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/85 border border-white/20 text-[9px] font-bold text-white uppercase">
                BEFORE • {beforeSourceType === 'side' && sideAvailablePhoto ? 'Samping' : 'Depan'}
              </span>
              {sideAvailablePhoto && (
                <button
                  onClick={() =>
                    setBeforeSourceType((prev) => (prev === 'front' ? 'side' : 'front'))
                  }
                  className="absolute bottom-2 inset-x-2 py-1 px-2 rounded-lg bg-slate-950/85 border border-white/20 text-[9px] font-bold text-blue-200 hover:text-white transition"
                >
                  Ganti Before: {beforeSourceType === 'front' ? 'Lihat Samping' : 'Lihat Depan'}
                </button>
              )}
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-amber-400/50 bg-[#060B18] aspect-[3/4] shadow-lg shadow-amber-500/10">
              <img
                src={simulatedPhoto}
                alt={`Simulasi ${simulatedStyleName}`}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-400/45 text-[9px] font-bold text-emerald-200 uppercase">
                AFTER • {simulatedAngleObj.shortLabel}
              </span>
              <span className="absolute bottom-2 inset-x-2 px-2 py-1 rounded-lg bg-slate-950/80 backdrop-blur text-[10px] font-bold text-amber-300 text-center truncate">
                {simulatedStyleName}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#060B18] aspect-[4/5]">
            {!sourcePhoto ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Upload Foto Wajah Pelanggan</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Gunakan foto wajah yang jelas. AI akan merender tampilan 3/4 samping agar wajah & potongan samping terlihat bersamaan.
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-bold text-white"
                >
                  Pilih Foto dari Galeri
                </button>
              </div>
            ) : (
              <>
                {simulatedPhoto ? (
                  <>
                    <img
                      src={simulatedPhoto}
                      alt={`Simulasi ${simulatedStyleName}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />

                    {viewMode === 'split' && (
                      <>
                        <div
                          className="absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                        >
                          <img
                            src={displayedBeforePhoto}
                            alt="Foto Asli Before"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/20 text-[10px] font-bold text-white uppercase">
                            BEFORE
                          </span>
                        </div>

                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.95)] pointer-events-none"
                          style={{ left: `${compareSplit}%` }}
                        >
                          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-xs shadow-lg">
                            ⇄
                          </div>
                        </div>
                      </>
                    )}

                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-emerald-950/85 border border-emerald-400/40 text-[10px] font-bold text-emerald-200 uppercase">
                      AFTER • {simulatedAngleObj.badge}
                    </span>
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-amber-400/35 text-[10px] font-bold text-amber-300">
                      {simulatedStyleName}
                    </span>
                  </>
                ) : (
                  <>
                    <img
                      src={sourcePhoto}
                      alt="Foto Asli Pelanggan"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/20 text-[10px] font-bold text-white uppercase">
                      FOTO ASLI (SIAP SIMULASI)
                    </span>
                  </>
                )}

                {isGenerating && (
                  <div className="absolute inset-0 bg-[#050A18]/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center mb-4 relative">
                      <Wand2 className="w-8 h-8 text-amber-400 animate-pulse" />
                    </div>
                    <p className="text-sm font-extrabold text-white">
                      Merender {selectedStyle.name}...
                    </p>
                    <p className="text-[11px] font-semibold text-amber-300 mt-1">
                      Sudut: {activeAngleObj.label}
                    </p>
                    <p className="text-xs text-slate-300 mt-1.5 max-w-[240px] leading-relaxed">
                      AI sedang memproses tampilan rambut samping & wajah secara realistis tanpa mengubah identitas pelanggan.
                    </p>
                    <div className="w-44 h-1.5 rounded-full bg-slate-800 overflow-hidden mt-4">
                      <div className="h-full w-2/3 bg-gradient-to-r from-blue-500 via-amber-400 to-blue-500 animate-pulse rounded-full" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {simulatedPhoto && !isGenerating && (
          <div className="space-y-2.5 pt-1">
            {viewMode === 'split' && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-medium text-slate-300">
                  <span>Before (Asli)</span>
                  <span className="text-amber-400 font-bold">
                    {compareSplit}% / {100 - compareSplit}%
                  </span>
                  <span>After (AI)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={compareSplit}
                  onChange={(e) => setCompareSplit(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-white/10">
              {[
                { id: 'side-by-side', label: 'Bersebelahan' },
                { id: 'after', label: 'Full After' },
                { id: 'split', label: 'Slider' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id)}
                  className={`py-2 rounded-lg text-[11px] font-bold transition ${
                    viewMode === m.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SIMULATOR_ANGLES.filter((a) => a.id !== simulatedAngleId).map((altAngle) => (
                <button
                  key={altAngle.id}
                  onClick={() => handleGenerateSimulation(altAngle.id)}
                  className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-200 flex items-center justify-center gap-1 transition"
                >
                  <RefreshCw className="w-3 h-3 text-amber-400" />
                  Coba {altAngle.shortLabel}
                </button>
              ))}
            </div>

            <button
              onClick={handleDownloadResult}
              className="w-full py-2.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-400/35 text-xs font-bold text-emerald-200 flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Simpan Gambar After ({simulatedAngleObj.shortLabel})
            </button>
          </div>
        )}
      </div>

      <div className="rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            2. Sudut Gambar After
          </h2>
          {clientAllPhotos && selectedAngle !== 'front' && (
            <span className="text-[10px] font-semibold text-emerald-300">
              + Ref Samping Aktif
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SIMULATOR_ANGLES.map((angle) => {
            const active = selectedAngle === angle.id;
            return (
              <button
                key={angle.id}
                onClick={() => setSelectedAngle(angle.id)}
                className={`py-2.5 px-2 rounded-xl border text-center transition ${
                  active
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                }`}
              >
                <p className="text-[11px] font-extrabold">{angle.shortLabel}</p>
                <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                  {angle.id === 'front' ? 'Pose Asli' : 'Samping + Wajah'}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-950/60 border border-white/5 rounded-xl px-3 py-2">
          {activeAngleObj.description}
        </p>
      </div>

      <div className="rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          3. Pilih Target Model Rambut
        </h2>
        <div className="grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
          {HAIRSTYLE_CATALOG.map((style) => {
            const active = style.id === selectedStyleId;
            return (
              <button
                key={style.id}
                onClick={() => setSelectedStyleId(style.id)}
                className={`p-2.5 rounded-2xl border text-left transition ${
                  active
                    ? 'bg-blue-600/25 border-amber-400 shadow-lg shadow-blue-950/40'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                }`}
              >
                <HairstyleIllustration variant={style.svgVariant} className="w-full h-20 mb-2" />
                <p className="text-xs font-bold text-white line-clamp-1">{style.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{style.category}</p>
              </button>
            );
          })}
        </div>

        <div>
          <label className="text-[10px] font-semibold text-slate-400 block mb-1">
            Instruksi Tambahan (Opsional)
          </label>
          <input
            type="text"
            value={customStyleNotes}
            onChange={(e) => setCustomStyleNotes(e.target.value)}
            placeholder="Mis: fade samping sedikit lebih tinggi, poni tetap natural"
            className="w-full px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 focus:border-amber-400/60 focus:outline-none text-xs text-white placeholder-slate-500"
          />
        </div>
      </div>

      {genError && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/40 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-xs text-rose-200 leading-relaxed">{genError}</p>
          </div>
          {genError.toLowerCase().includes('api key') && onOpenApiSettings && (
            <button
              onClick={onOpenApiSettings}
              className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              Atur Gemini API Key di Profile
            </button>
          )}
        </div>
      )}

      <div className="space-y-2.5">
        <button
          onClick={() => handleGenerateSimulation()}
          disabled={isGenerating || !sourcePhoto}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-400 disabled:opacity-45 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition active:scale-[0.98]"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Sedang Merender {activeAngleObj.shortLabel}...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              {simulatedPhoto
                ? `Render Ulang (${activeAngleObj.shortLabel})`
                : `Generate After (${activeAngleObj.shortLabel} + Wajah)`}
            </>
          )}
        </button>

        <button
          onClick={() => onOpenPrescription(selectedStyle)}
          className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2"
        >
          <Scissors className="w-4 h-4 text-amber-400" />
          Buka Prescription Card: {selectedStyle.name}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN UTAMA APLIKASI: BARBER MEN AI (LIVE AI & APK READY EDITION)
// ============================================================================
function BarberMenAIApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [subView, setSubView] = useState(null);

  const [analyses, setAnalyses] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ANALYSES);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [savedPrescriptions, setSavedPrescriptions] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [barberProfile, setBarberProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object'
        ? { ...INITIAL_PROFILE, ...parsed }
        : INITIAL_PROFILE;
    } catch {
      return INITIAL_PROFILE;
    }
  });

  // State Pengaturan API Key Mandiri (Untuk APK / Deploy Pribadi)
  const [customApiKey, setCustomApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    } catch {
      return '';
    }
  });
  const [apiKeyDraft, setApiKeyDraft] = useState(customApiKey);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState(null);

  // State Scanner 2 Sudut (Depan & Samping)
  const [scanPhotos, setScanPhotos] = useState({ front: null, side: null });
  const [clientNameInput, setClientNameInput] = useState('');
  const [clientNotesInput, setClientNotesInput] = useState('');
  const [scanError, setScanError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStatusText, setAnalyzeStatusText] = useState('');

  const [cameraAngle, setCameraAngle] = useState(null);
  const fileInputsRef = useRef({});

  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [prescriptionModal, setPrescriptionModal] = useState(null);
  const [simulatorContext, setSimulatorContext] = useState({
    photo: null,
    allPhotos: null,
    style: null,
  });

  const [exploreSearch, setExploreSearch] = useState('');
  const [exploreFaceFilter, setExploreFaceFilter] = useState('All');
  const [exploreHairFilter, setExploreHairFilter] = useState('All');
  const [exploreCareFilter, setExploreCareFilter] = useState('All');
  const [savedSubTab, setSavedSubTab] = useState('analyses');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(barberProfile);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, subView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(analyses));
    } catch {
      try {
        const trimmed = analyses.map((item, idx) =>
          idx < 4 ? item : { ...item, photos: null }
        );
        localStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(trimmed));
      } catch {
        // Abaikan jika penyimpanan browser benar-benar dibatasi
      }
    }
  }, [analyses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(savedPrescriptions));
    } catch {
      // Abaikan jika kapasitas penyimpanan lokal browser penuh
    }
  }, [savedPrescriptions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(barberProfile));
    } catch {
      // Abaikan jika kapasitas penyimpanan lokal browser penuh
    }
  }, [barberProfile]);

  const handleSaveApiKey = () => {
    const trimmed = apiKeyDraft.trim();
    try {
      if (trimmed) {
        localStorage.setItem(STORAGE_KEYS.API_KEY, trimmed);
      } else {
        localStorage.removeItem(STORAGE_KEYS.API_KEY);
      }
      setCustomApiKey(trimmed);
      setApiTestResult(null);
      showToast(
        trimmed
          ? 'Gemini API Key pribadi berhasil disimpan di perangkat!'
          : 'API Key pribadi dihapus (kembali ke default).'
      );
    } catch {
      showToast('Gagal menyimpan API Key ke penyimpanan lokal.', 'error');
    }
  };

  const handleClearApiKey = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.API_KEY);
    } catch {}
    setCustomApiKey('');
    setApiKeyDraft('');
    setApiTestResult(null);
    showToast('API Key pribadi dihapus.', 'info');
  };

  const handleTestApiKey = async () => {
    setIsTestingApi(true);
    setApiTestResult(null);
    try {
      const reply = await testGeminiApiKeyConnection(apiKeyDraft);
      setApiTestResult({
        ok: true,
        message: `Terhubung ke Gemini AI! Respons: "${reply.slice(0, 30)}"`,
      });
      showToast('Koneksi Gemini AI berhasil diverifikasi!');
    } catch (err) {
      setApiTestResult({
        ok: false,
        message: err?.message || 'Koneksi gagal. Periksa API Key dan koneksi internet.',
      });
      showToast('Tes koneksi Gemini AI gagal.', 'error');
    } finally {
      setIsTestingApi(false);
    }
  };

  const storageStats = useMemo(() => {
    try {
      const aSize = new Blob([JSON.stringify(analyses)]).size;
      const pSize = new Blob([JSON.stringify(savedPrescriptions)]).size;
      const profSize = new Blob([JSON.stringify(barberProfile)]).size;
      const totalBytes = aSize + pSize + profSize;
      const photoCount = analyses.reduce((acc, item) => {
        if (!item?.photos) return acc;
        return acc + Object.values(item.photos).filter(Boolean).length;
      }, 0);
      const formattedSize =
        totalBytes >= 1024 * 1024
          ? `${(totalBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.max(1, Math.round(totalBytes / 1024))} KB`;
      return { totalBytes, formattedSize, photoCount };
    } catch {
      return { totalBytes: 0, formattedSize: '0 KB', photoCount: 0 };
    }
  }, [analyses, savedPrescriptions, barberProfile]);

  const uploadedPhotoCount = useMemo(
    () => SCAN_ANGLES.filter((a) => Boolean(scanPhotos[a.id])).length,
    [scanPhotos]
  );

  const clientsList = useMemo(() => {
    const map = new Map();
    analyses.forEach((a) => {
      if (!a || !a.clientName) return;
      const key = a.clientName.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: a.clientName,
          totalVisits: 1,
          lastVisit: a.date,
          lastFaceShape: a.metrics?.faceShape || '-',
          lastHairType: a.metrics?.hairType || '-',
          latestAnalysis: a,
        });
      } else {
        const existing = map.get(key);
        existing.totalVisits += 1;
        if (new Date(a.date) > new Date(existing.lastVisit)) {
          existing.lastVisit = a.date;
          existing.lastFaceShape = a.metrics?.faceShape || '-';
          existing.lastHairType = a.metrics?.hairType || '-';
          existing.latestAnalysis = a;
        }
      }
    });
    return Array.from(map.values());
  }, [analyses]);

  const dashboardStats = useMemo(() => {
    const faceCount = {};
    analyses.forEach((a) => {
      const f = a.metrics?.faceShape;
      if (f) faceCount[f] = (faceCount[f] || 0) + 1;
    });
    const topFace = Object.entries(faceCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
    return {
      totalClients: clientsList.length,
      totalAnalyses: analyses.length,
      totalPrescriptions: savedPrescriptions.length,
      topFace,
    };
  }, [analyses, clientsList, savedPrescriptions]);

  const filteredExploreStyles = useMemo(() => {
    return HAIRSTYLE_CATALOG.filter((item) => {
      const matchSearch =
        !exploreSearch.trim() ||
        item.name.toLowerCase().includes(exploreSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(exploreSearch.toLowerCase()) ||
        item.technique.toLowerCase().includes(exploreSearch.toLowerCase());
      const matchFace =
        exploreFaceFilter === 'All' || item.suitableFaces.includes(exploreFaceFilter);
      const matchHair =
        exploreHairFilter === 'All' || item.suitableHairGroups.includes(exploreHairFilter);
      const matchCare = exploreCareFilter === 'All' || item.maintenance === exploreCareFilter;
      return matchSearch && matchFace && matchHair && matchCare;
    });
  }, [exploreSearch, exploreFaceFilter, exploreHairFilter, exploreCareFilter]);

  const handleFileChange = (angleId, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (JPG/PNG/WebP).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setScanPhotos((prev) => ({ ...prev, [angleId]: reader.result }));
      setScanError('');
      showToast(`Foto ${angleId.toUpperCase()} berhasil diunggah.`);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleRemovePhoto = (angleId) => {
    setScanPhotos((prev) => ({ ...prev, [angleId]: null }));
    showToast(`Foto ${angleId.toUpperCase()} dihapus.`, 'info');
  };

  const handleStartLiveAnalysis = async () => {
    if (uploadedPhotoCount < 2) {
      const missing = SCAN_ANGLES.filter((a) => !scanPhotos[a.id])
        .map((a) => `${a.title} (${a.subtitle})`)
        .join(', ');
      setScanError(`Lengkapi 2 foto (Depan & Samping) sebelum analisis dimulai. Belum terisi: ${missing}.`);
      showToast(`Progres foto ${uploadedPhotoCount}/2 — lengkapi foto depan & samping.`, 'error');
      return;
    }

    setScanError('');
    setIsAnalyzing(true);
    setAnalyzeStatusText('Mengoptimalkan 2 sudut foto (Depan & Samping)...');

    const statusTimer = setTimeout(() => {
      setAnalyzeStatusText('Menganalisis bentuk wajah, hairline & tipe rambut via Gemini AI...');
    }, 600);

    try {
      const aiOutput = await runGeminiFaceHairAnalysis({
        photos: scanPhotos,
        clientNotes: clientNotesInput.trim(),
      });

      clearTimeout(statusTimer);
      setAnalyzeStatusText('Menyimpan thumbnail & menyusun Barber Prescription...');

      const [frontThumb, sideThumb] = await Promise.all([
        compressImageDataUrl(scanPhotos.front, 520, 0.72),
        compressImageDataUrl(scanPhotos.side, 480, 0.7),
      ]);

      const newRecord = {
        id: `anl-${Date.now()}`,
        clientName:
          clientNameInput.trim() || `Pelanggan #${String(analyses.length + 1).padStart(2, '0')}`,
        date: new Date().toISOString(),
        notes: clientNotesInput.trim() || 'Analisis 2 sudut (Depan & Samping) via Gemini Vision AI.',
        photos: {
          front: frontThumb,
          side: sideThumb,
        },
        metrics: aiOutput.metrics,
        recommendations: aiOutput.recommendations,
        selectedHairstyleId: aiOutput.recommendations[0]?.catalogId || HAIRSTYLE_CATALOG[0].id,
      };

      setAnalyses((prev) => [newRecord, ...prev]);
      setActiveAnalysis(newRecord);
      setSubView('result');
      setScanPhotos({ front: null, side: null });
      setClientNameInput('');
      setClientNotesInput('');
      showToast('Analisis AI selesai & tersimpan!');
    } catch (err) {
      const msg = err?.message || 'Gagal menjalankan analisis AI. Periksa koneksi & coba lagi.';
      setScanError(msg);
      showToast('Analisis AI gagal diproses.', 'error');
    } finally {
      clearTimeout(statusTimer);
      setIsAnalyzing(false);
      setAnalyzeStatusText('');
    }
  };

  const handleSavePrescription = (hairstyle, clientName, metrics, tailoredTip = '') => {
    const exists = savedPrescriptions.some(
      (p) => p.hairstyleId === hairstyle.id && p.clientName === clientName
    );
    if (exists) {
      showToast('Prescription Card ini sudah tersimpan.', 'info');
      return;
    }
    const entry = {
      id: `rx-${Date.now()}`,
      savedAt: new Date().toISOString(),
      clientName: clientName || 'Pelanggan Studio',
      hairstyleId: hairstyle.id,
      metrics: metrics || null,
      tailoredTip: tailoredTip || '',
    };
    setSavedPrescriptions((prev) => [entry, ...prev]);
    showToast(`Prescription "${hairstyle.name}" disimpan.`);
  };

  const handleSharePrescription = async (hairstyle, clientName, tailoredTip = '') => {
    const shareText = [
      `BARBER MEN AI — PRESCRIPTION CARD`,
      `Client: ${clientName || 'Pelanggan'}`,
      `HAIRSTYLE: ${hairstyle.name.toUpperCase()}`,
      `TOP: ${hairstyle.prescription.top}`,
      `SIDES: ${hairstyle.prescription.sides}`,
      `BACK: ${hairstyle.prescription.back}`,
      `1. FRONT: ${hairstyle.prescription.angles.front}`,
      `2. LEFT: ${hairstyle.prescription.angles.left}`,
      `3. RIGHT: ${hairstyle.prescription.angles.right}`,
      `4. BACK: ${hairstyle.prescription.angles.back}`,
      tailoredTip ? `AI CLIENT TIP: ${tailoredTip}` : null,
      `BARBER NOTE: ${hairstyle.prescription.barberInstruction}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (navigator.share) {
        await navigator.share({
          title: `BARBER MEN AI - ${hairstyle.name}`,
          text: shareText,
        });
        showToast('Prescription Card dibagikan.');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast('Instruksi Prescription Card disalin ke clipboard!');
        return;
      }
      showToast('Teks Prescription siap dibagikan.', 'info');
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('Instruksi disalin ke clipboard!');
      } catch {
        showToast('Berbagi dibatalkan.', 'info');
      }
    }
  };

  const handleDeleteAnalysis = (id) => {
    setConfirmDialog({
      title: 'Hapus Riwayat Analisis?',
      message: 'Data analisis pelanggan ini akan dihapus permanen dari penyimpanan lokal perangkat.',
      confirmLabel: 'Ya, Hapus',
      onConfirm: () => {
        setAnalyses((prev) => prev.filter((item) => item.id !== id));
        if (activeAnalysis?.id === id) {
          setActiveAnalysis(null);
          setSubView(null);
        }
        showToast('Riwayat analisis dihapus.', 'info');
      },
    });
  };

  const handleCleanOldPhotos = () => {
    if (storageStats.photoCount === 0) {
      showToast('Tidak ada file foto lama yang tersimpan.', 'info');
      return;
    }
    setConfirmDialog({
      title: 'Bersihkan File Foto Lama?',
      message: `Sebanyak ${storageStats.photoCount} file foto pada riwayat akan dihapus untuk menghemat memori perangkat. Catatan teks hasil analisis & rekomendasi tetap aman.`,
      confirmLabel: 'Bersihkan Foto',
      onConfirm: () => {
        setAnalyses((prev) => prev.map((item) => ({ ...item, photos: null })));
        setActiveAnalysis((prev) => (prev ? { ...prev, photos: null } : null));
        showToast('File foto lama berhasil dibersihkan. Penyimpanan jauh lebih lega!');
      },
    });
  };

  const handleTrimOldAnalyses = (keepCount = 3) => {
    if (analyses.length <= keepCount) {
      showToast(
        `Saat ini hanya ada ${analyses.length} riwayat (belum ada riwayat lama berlebih).`,
        'info'
      );
      return;
    }
    const removeCount = analyses.length - keepCount;
    setConfirmDialog({
      title: `Hapus ${removeCount} Riwayat Lama?`,
      message: `Aplikasi akan mempertahankan ${keepCount} riwayat analisis terbaru dan menghapus ${removeCount} riwayat terlama beserta fotonya.`,
      confirmLabel: 'Hapus Riwayat Lama',
      onConfirm: () => {
        setAnalyses((prev) => {
          const kept = prev.slice(0, keepCount);
          if (activeAnalysis && !kept.some((a) => a.id === activeAnalysis.id)) {
            setActiveAnalysis(null);
            setSubView(null);
          }
          return kept;
        });
        showToast(`${removeCount} riwayat lama berhasil dibersihkan.`);
      },
    });
  };

  const handleDeletePrescription = (id) => {
    setConfirmDialog({
      title: 'Hapus Prescription Card?',
      message: 'Kartu instruksi potongan ini akan dihapus dari daftar tersimpan.',
      confirmLabel: 'Hapus',
      onConfirm: () => {
        setSavedPrescriptions((prev) => prev.filter((item) => item.id !== id));
        showToast('Prescription Card dihapus.', 'info');
      },
    });
  };

  const handleClearAllData = () => {
    setConfirmDialog({
      title: 'Hapus Semua Data Lokal?',
      message: 'Seluruh riwayat analisis, file foto, dan prescription tersimpan akan dikosongkan.',
      confirmLabel: 'Kosongkan Semua',
      onConfirm: () => {
        setAnalyses([]);
        setSavedPrescriptions([]);
        setScanPhotos({ front: null, side: null });
        setActiveAnalysis(null);
        setSubView(null);
        localStorage.removeItem(STORAGE_KEYS.ANALYSES);
        localStorage.removeItem(STORAGE_KEYS.PRESCRIPTIONS);
        showToast('Seluruh data lokal telah dibersihkan.', 'info');
      },
    });
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'BARBER MEN AI',
      exportedAt: new Date().toISOString(),
      barberProfile,
      analysesCount: analyses.length,
      prescriptionsCount: savedPrescriptions.length,
      analyses: analyses.map(({ photos, ...rest }) => rest),
      savedPrescriptions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barber-men-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON berhasil diunduh.');
  };

  const openPrescription = (
    hairstyle,
    clientName = 'Pelanggan Studio',
    metrics = null,
    tailoredTip = ''
  ) => {
    setPrescriptionModal({ hairstyle, clientName, metrics, tailoredTip });
  };

  const openSimulator = (style = null, photo = null, allPhotos = null) => {
    setSimulatorContext({
      style: style || HAIRSTYLE_CATALOG[0],
      photo: photo || activeAnalysis?.photos?.front || scanPhotos.front || null,
      allPhotos: allPhotos || activeAnalysis?.photos || (scanPhotos.front ? scanPhotos : null),
    });
    setSubView('simulator');
  };

  const navigateTab = (tab) => {
    setSubView(null);
    setActiveTab(tab);
  };

  const formatDate = (iso) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '-';
    }
  };

  // ==========================================================================
  // RENDER HALAMAN: 1. HOME DASHBOARD
  // ==========================================================================
  const renderHome = () => (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo size="md" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                BARBER <span className="text-amber-400">MEN AI</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[9px] font-bold text-emerald-300 uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Professional AI Hairstyle Analyzer</p>
          </div>
        </div>

        <button
          onClick={() => navigateTab('profile')}
          className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-amber-400 transition"
          aria-label="Profil & API Key"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      <div className="relative rounded-3xl p-5 overflow-hidden bg-gradient-to-br from-[#162B66] via-[#0E1A3D] to-[#081026] border border-amber-400/30 shadow-2xl shadow-blue-950/60">
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-8 -bottom-10 w-36 h-36 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-blue-200">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Welcome, {barberProfile.barberName}
            </span>
            <span className="text-[10px] font-semibold text-emerald-300">
              {customApiKey ? 'Mode APK Mandiri' : 'AI Vision Aktif'}
            </span>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-white leading-snug">
              Analisis Wajah & Rambut Presisi dengan AI Nyata
            </h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Potret cukup 2 foto (Depan & Samping), jalankan analisis AI langsung, dapatkan Prescription Card, dan simulasikan potongan rambut secara fotorealistik.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              onClick={() => navigateTab('scan')}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-400 text-slate-950 font-extrabold text-xs tracking-wide uppercase flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-[0.98] transition"
            >
              <ScanFace className="w-4 h-4" />
              START AI ANALYSIS
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => openSimulator()}
              className="py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <Wand2 className="w-4 h-4 text-amber-400" />
              AI Simulator
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-3.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center mb-2">
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xl font-extrabold text-white">{dashboardStats.totalClients}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Total Pelanggan</p>
        </div>

        <div className="rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-3.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center mb-2">
            <ScanFace className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-extrabold text-white">{dashboardStats.totalAnalyses}</p>
          <p className="text-[10px] text-slate-400 font-medium mt-0.5">Analisis Selesai</p>
        </div>

        <div className="rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-3.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center mb-2">
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-extrabold text-white truncate pt-1">
            {dashboardStats.topFace}
          </p>
          <p className="text-[10px] text-slate-400 font-medium mt-1">Wajah Terbanyak</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Hairstyle Collection</h3>
            <p className="text-[11px] text-slate-400">Referensi potongan & kartu instruksi cepat</p>
          </div>
          <button
            onClick={() => navigateTab('explore')}
            className="text-xs font-semibold text-amber-400 flex items-center gap-0.5 hover:text-amber-300"
          >
            Semua ({HAIRSTYLE_CATALOG.length})
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
          {HAIRSTYLE_CATALOG.slice(0, 5).map((style) => (
            <button
              key={style.id}
              onClick={() => openPrescription(style, 'Referensi Cepat')}
              className="w-40 shrink-0 rounded-2xl bg-slate-900/70 border border-white/10 hover:border-amber-400/40 p-2.5 text-left transition group"
            >
              <HairstyleIllustration variant={style.svgVariant} className="w-full h-24 mb-2.5" />
              <p className="text-xs font-bold text-white group-hover:text-amber-300 transition line-clamp-1">
                {style.name}
              </p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-slate-400">{style.maintenance} Care</span>
                <span className="text-[10px] text-blue-300 font-semibold">Card →</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Riwayat Analisis Pelanggan</h3>
            <p className="text-[11px] text-slate-400">Hasil analisis tersimpan otomatis di perangkat</p>
          </div>
          {analyses.length > 0 && (
            <button
              onClick={() => navigateTab('saved')}
              className="text-xs font-semibold text-blue-300 hover:text-blue-200"
            >
              Kelola / Hapus
            </button>
          )}
        </div>

        {analyses.length === 0 ? (
          <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center mx-auto">
              <ScanFace className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Belum Ada Analisis Pelanggan</p>
              <p className="text-xs text-slate-400 mt-1">
                Mulai scan 2 foto (Depan & Samping) pelanggan pertama Anda untuk mendapatkan analisis wajah & rekomendasi AI langsung.
              </p>
            </div>
            <button
              onClick={() => navigateTab('scan')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <ScanFace className="w-4 h-4" />
              Mulai AI Scan Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {analyses.slice(0, 4).map((item) => {
              const topStyle =
                HAIRSTYLE_CATALOG.find((h) => h.id === item.selectedHairstyleId) ||
                HAIRSTYLE_CATALOG[0];
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setActiveAnalysis(item);
                    setSubView('result');
                  }}
                  className="rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 hover:border-blue-400/40 p-3.5 flex items-center gap-3 cursor-pointer transition active:scale-[0.99]"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-900/80 to-slate-900 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.photos?.front ? (
                      <img
                        src={item.photos.front}
                        alt={item.clientName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ScanFace className="w-5 h-5 text-amber-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{item.clientName}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                      {item.metrics?.faceShape || '-'} • {item.metrics?.hairType || '-'} • Density{' '}
                      {item.metrics?.hairDensity || '-'}
                    </p>
                    <p className="text-[10px] text-blue-300 mt-0.5 truncate">
                      Top Match: {topStyle.name} • {formatDate(item.date)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  // ==========================================================================
  // RENDER HALAMAN: 2. EXPLORE HAIRSTYLE COLLECTION
  // ==========================================================================
  const renderExplore = () => (
    <div className="space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-extrabold text-white">Hairstyle Collection</h1>
        <p className="text-xs text-slate-400 mt-1">
          Jelajahi {HAIRSTYLE_CATALOG.length} model rambut profesional lengkap dengan panduan potongan & simulasi AI.
        </p>
      </div>

      <div className="space-y-3 rounded-3xl bg-slate-900/65 border border-white/10 p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={exploreSearch}
            onChange={(e) => setExploreSearch(e.target.value)}
            placeholder="Cari gaya rambut, fade, crop, teknik..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 focus:border-amber-400/60 focus:outline-none text-xs text-white placeholder-slate-500"
          />
          {exploreSearch && (
            <button
              onClick={() => setExploreSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" />
            Filter Bentuk Wajah
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {['All', ...FACE_SHAPES].map((face) => (
              <button
                key={face}
                onClick={() => setExploreFaceFilter(face)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                  exploreFaceFilter === face
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {face === 'All' ? 'Semua' : face}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Tipe Rambut</label>
            <select
              value={exploreHairFilter}
              onChange={(e) => setExploreHairFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="All">Semua Tipe</option>
              <option value="Straight">Straight (1A–1C)</option>
              <option value="Wavy">Wavy (2A–2C)</option>
              <option value="Curly">Curly (3A–3C)</option>
              <option value="Coily">Coily (4A–4C)</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Perawatan</label>
            <select
              value={exploreCareFilter}
              onChange={(e) => setExploreCareFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="All">Semua Level</option>
              <option value="Low">Low Maintenance</option>
              <option value="Medium">Medium Maintenance</option>
              <option value="High">High Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      {filteredExploreStyles.length === 0 ? (
        <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-white">Gaya Rambut Tidak Ditemukan</p>
          <p className="text-xs text-slate-400">
            Coba ubah kata kunci atau reset filter bentuk wajah dan tipe rambut.
          </p>
          <button
            onClick={() => {
              setExploreSearch('');
              setExploreFaceFilter('All');
              setExploreHairFilter('All');
              setExploreCareFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredExploreStyles.map((style) => (
            <div
              key={style.id}
              className="rounded-3xl bg-slate-900/70 border border-white/10 p-4 space-y-3"
            >
              <HairstyleIllustration variant={style.svgVariant} className="w-full h-36" />

              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                    {style.category}
                  </span>
                  <h3 className="text-base font-extrabold text-white">{style.name}</h3>
                </div>
                <span className="shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  {style.maintenance} Care
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{style.matchReason}</p>

              <div className="flex flex-wrap gap-1.5">
                {style.suitableFaces.map((face) => (
                  <span
                    key={face}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                  >
                    {face}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => openPrescription(style, 'Referensi Katalog')}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
                >
                  <Scissors className="w-3.5 h-3.5" />
                  Prescription Card
                </button>
                <button
                  onClick={() => openSimulator(style)}
                  className="py-2.5 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/35 text-blue-200 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Simulasi AI
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ==========================================================================
  // RENDER HALAMAN: 3. AI FACE & HAIR SCANNER (2 SUDUT: DEPAN & SAMPING)
  // ==========================================================================
  const renderScanner = () => (
    <div className="space-y-5 pb-24">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-white">AI Face & Hair Scanner</h1>
          <p className="text-xs text-slate-400 mt-1">
            Potret atau unggah 2 foto pelanggan (Depan & Samping) untuk dianalisis langsung oleh Gemini Vision AI.
          </p>
        </div>
        <span
          className={`shrink-0 px-3 py-1 rounded-full border text-xs font-extrabold ${
            uploadedPhotoCount === 2
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
              : 'bg-amber-500/20 border-amber-400/40 text-amber-300'
          }`}
        >
          {uploadedPhotoCount}/2
        </span>
      </div>

      <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Progres Pengambilan Foto</span>
          <span
            className={`font-bold ${
              uploadedPhotoCount === 2 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {uploadedPhotoCount === 2 ? 'Lengkap • Siap Dianalisis AI' : `${uploadedPhotoCount} dari 2 Foto`}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              uploadedPhotoCount === 2
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-blue-600 via-indigo-500 to-amber-400'
            }`}
            style={{ width: `${(uploadedPhotoCount / 2) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] text-emerald-300 flex items-center gap-1 font-medium">
            <Zap className="w-3.5 h-3.5" />
            Gemini Vision Live Engine Aktif
          </span>
          {uploadedPhotoCount > 0 && (
            <button
              onClick={() => {
                setScanPhotos({ front: null, side: null });
                setScanError('');
                showToast('Semua foto scanner dikosongkan.', 'info');
              }}
              className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Foto
            </button>
          )}
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900/65 border border-white/10 p-4 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-blue-300">
          Profil Pelanggan
        </h2>
        <input
          type="text"
          value={clientNameInput}
          onChange={(e) => setClientNameInput(e.target.value)}
          placeholder="Nama Pelanggan (mis. Andi Wijaya)"
          className="w-full px-3.5 py-3 rounded-xl bg-slate-950/70 border border-white/10 focus:border-amber-400/60 focus:outline-none text-xs text-white placeholder-slate-500"
        />
        <textarea
          rows={2}
          value={clientNotesInput}
          onChange={(e) => setClientNotesInput(e.target.value)}
          placeholder="Preferensi pelanggan (opsional, mis. ingin gaya rapi untuk kantor / perawatan mudah)"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-white/10 focus:border-amber-400/60 focus:outline-none text-xs text-white placeholder-slate-500 resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {SCAN_ANGLES.map((angle, index) => {
          const photo = scanPhotos[angle.id];
          return (
            <div
              key={angle.id}
              className={`rounded-3xl border overflow-hidden flex flex-col transition ${
                photo
                  ? 'bg-slate-900/80 border-emerald-500/40'
                  : 'bg-slate-900/55 border-white/10'
              }`}
            >
              <div className="relative aspect-[3/4] bg-[#070D1F] flex items-center justify-center overflow-hidden">
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={angle.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <button
                      onClick={() => handleRemovePhoto(angle.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white shadow-lg"
                      aria-label={`Hapus foto ${angle.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="p-3 text-center space-y-2">
                    <div className="w-11 h-11 rounded-2xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center mx-auto text-blue-300 font-bold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-[11px] font-bold text-white">{angle.title}</p>
                    <p className="text-[10px] text-slate-400 leading-snug">{angle.subtitle}</p>
                  </div>
                )}
              </div>

              <div className="p-2.5 space-y-1.5 bg-[#0A1229]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-200 truncate">
                    {angle.title}
                  </span>
                  <span className="text-[9px] text-slate-400">{photo ? 'Terisi' : 'Wajib'}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setCameraAngle(angle)}
                    disabled={isAnalyzing}
                    className="py-2 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 disabled:opacity-40 border border-blue-400/30 text-[10px] font-bold text-blue-200 flex items-center justify-center gap-1"
                  >
                    <Camera className="w-3 h-3" />
                    Kamera
                  </button>
                  <button
                    onClick={() => fileInputsRef.current[angle.id]?.click()}
                    disabled={isAnalyzing}
                    className="py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-[10px] font-bold text-slate-200 flex items-center justify-center gap-1"
                  >
                    <Upload className="w-3 h-3" />
                    {photo ? 'Ganti' : 'Galeri'}
                  </button>
                </div>
                <input
                  ref={(el) => (fileInputsRef.current[angle.id] = el)}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(angle.id, e)}
                  className="hidden"
                />
              </div>
            </div>
          );
        })}
      </div>

      {scanError && (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/40 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-xs text-rose-200 leading-relaxed">{scanError}</p>
          </div>
          {scanError.toLowerCase().includes('api key') && (
            <button
              onClick={() => navigateTab('profile')}
              className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              Buka Pengaturan API Key di Profile
            </button>
          )}
        </div>
      )}

      {isAnalyzing && (
        <div className="rounded-2xl bg-blue-950/70 border border-amber-400/35 p-4 flex items-center gap-3">
          <RefreshCw className="w-5 h-5 text-amber-400 animate-spin shrink-0" />
          <div>
            <p className="text-xs font-bold text-white">Analisis AI Sedang Berjalan</p>
            <p className="text-[11px] text-blue-200 mt-0.5">{analyzeStatusText}</p>
          </div>
        </div>
      )}

      <button
        onClick={handleStartLiveAnalysis}
        disabled={isAnalyzing}
        className={`w-full py-4 rounded-2xl font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition shadow-xl active:scale-[0.99] ${
          uploadedPhotoCount === 2
            ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-400 text-slate-950 shadow-amber-500/25'
            : 'bg-slate-800 text-slate-300 border border-white/10'
        }`}
      >
        {isAnalyzing ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            Menganalisis 2 Foto via Gemini AI...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            ANALISIS AI SEKARANG ({uploadedPhotoCount}/2)
          </>
        )}
      </button>
    </div>
  );

  // ==========================================================================
  // RENDER SUB-HALAMAN: HASIL ANALISIS LIVE AI & 6-8 REKOMENDASI HAIRSTYLE
  // ==========================================================================
  const renderAnalysisResult = () => {
    if (!activeAnalysis) return null;
    const { metrics } = activeAnalysis;

    const recommendationItems = (activeAnalysis.recommendations || [])
      .map((rec) => {
        const style = HAIRSTYLE_CATALOG.find((h) => h.id === rec.catalogId);
        if (!style) return null;
        return { ...style, aiRec: rec };
      })
      .filter(Boolean);

    return (
      <div className="space-y-5 pb-24">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSubView(null)}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali
          </button>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 uppercase flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            AI VERIFIED • {metrics.faceShapeConfidence}
          </span>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#142557] to-[#091128] border border-amber-400/30 p-5 space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
              AI FACE & HAIR ANALYSIS REPORT
            </p>
            <h1 className="text-xl font-extrabold text-white mt-0.5">
              {activeAnalysis.clientName}
            </h1>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
              {formatDate(activeAnalysis.date)} • {metrics.aiSummary || activeAnalysis.notes}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <p className="text-[10px] text-slate-400 uppercase">Face Shape</p>
              <p className="text-base font-extrabold text-amber-400 mt-1">{metrics.faceShape}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <p className="text-[10px] text-slate-400 uppercase">Hair Type</p>
              <p className="text-base font-extrabold text-blue-300 mt-1">{metrics.hairType}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-center">
              <p className="text-[10px] text-slate-400 uppercase">Density</p>
              <p className="text-base font-extrabold text-emerald-300 mt-1">
                {metrics.hairDensity}
              </p>
            </div>
          </div>

          {Object.values(activeAnalysis.photos || {}).some(Boolean) && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {SCAN_ANGLES.map((a) => {
                const imgSrc =
                  activeAnalysis.photos?.[a.id] ||
                  (a.id === 'side'
                    ? activeAnalysis.photos?.right || activeAnalysis.photos?.left
                    : null);
                return (
                  <div
                    key={a.id}
                    className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-950 border border-white/10 relative"
                  >
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={a.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-500">
                        {a.subtitle}
                      </div>
                    )}
                    <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] font-bold text-center text-white py-1 uppercase">
                      {a.subtitle}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-slate-900/70 border border-white/10 p-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Analisis Karakteristik Detail
          </h2>
          <div className="space-y-2.5 text-xs">
            {[
              { label: 'Klasifikasi Rambut', value: metrics.hairTypeLabel },
              { label: 'Hairline', value: metrics.hairline },
              { label: 'Forehead (Dahi)', value: metrics.forehead },
              { label: 'Face Proportions', value: metrics.faceProportions },
              { label: 'Hair Texture', value: metrics.hairTexture },
              { label: 'Crown Condition', value: metrics.crownCondition },
              { label: 'Hair Growth Direction', value: metrics.hairGrowthDirection },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-xl bg-white/[0.03] border border-white/5 p-3"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  {row.label}
                </p>
                <p className="text-xs text-slate-100 mt-1 leading-relaxed">{row.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <h2 className="text-base font-extrabold text-white">
              Rekomendasi Model Rambut AI ({recommendationItems.length})
            </h2>
            <p className="text-[11px] text-slate-400">
              Dipersonalisasi untuk wajah {metrics.faceShape} & rambut {metrics.hairType}
            </p>
          </div>

          <div className="space-y-3.5">
            {recommendationItems.map((style, idx) => (
              <div
                key={style.id}
                className={`rounded-3xl border p-4 space-y-3 transition ${
                  idx === 0
                    ? 'bg-gradient-to-b from-[#13224E] to-[#0B132B] border-amber-400/50 shadow-xl'
                    : 'bg-slate-900/70 border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                      idx === 0
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                    }`}
                  >
                    {idx === 0
                      ? `★ BEST MATCH #1 • ${style.aiRec.matchScore}%`
                      : `REKOMENDASI #${idx + 1} • ${style.aiRec.matchScore}%`}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300">
                    Perawatan: <strong className="text-amber-300">{style.maintenance}</strong>
                  </span>
                </div>

                <HairstyleIllustration variant={style.svgVariant} className="w-full h-36" />

                <div>
                  <h3 className="text-base font-extrabold text-white">{style.name}</h3>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                    {style.aiRec.personalizedReason || style.matchReason}
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] bg-slate-950/70 rounded-2xl p-3 border border-white/10">
                  <p className="text-slate-200">
                    <strong className="text-amber-400">Top:</strong> {style.topLength}
                  </p>
                  <p className="text-slate-200">
                    <strong className="text-amber-400">Sides:</strong> {style.sidesLength}
                  </p>
                  <p className="text-slate-200">
                    <strong className="text-amber-400">Back:</strong> {style.backDetail}
                  </p>
                  <p className="text-slate-200">
                    <strong className="text-blue-300">Teknik:</strong> {style.technique}
                  </p>
                  {style.aiRec.tailoredBarberTip && (
                    <p className="text-amber-200 pt-1 border-t border-white/5">
                      <strong className="text-amber-400">Tips Khusus AI:</strong>{' '}
                      {style.aiRec.tailoredBarberTip}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() =>
                      openPrescription(
                        style,
                        activeAnalysis.clientName,
                        metrics,
                        style.aiRec?.tailoredBarberTip || ''
                      )
                    }
                    className="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    Prescription Card
                  </button>
                  <button
                    onClick={() =>
                      openSimulator(
                        style,
                        activeAnalysis.photos?.front || null,
                        activeAnalysis.photos || null
                      )
                    }
                    className="py-3 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/35 text-blue-200 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Simulasi Foto AI
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // RENDER HALAMAN: 4. SAVED (RIWAYAT, PRESCRIPTION, PROFIL PELANGGAN)
  // ==========================================================================
  const renderSaved = () => (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-white">Saved & History</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Kelola riwayat analisis & bersihkan file lama.
          </p>
        </div>
        {(analyses.length > 0 || savedPrescriptions.length > 0) && (
          <button
            onClick={handleClearAllData}
            className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-[11px] font-bold text-rose-300 flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus Semua
          </button>
        )}
      </div>

      {(analyses.length > 0 || storageStats.photoCount > 0) && (
        <div className="rounded-3xl bg-slate-900/75 border border-amber-400/25 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Pembersih File & Memori Lokal
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                Terpakai: <strong className="text-white">{storageStats.formattedSize}</strong> •{' '}
                <strong className="text-blue-300">{storageStats.photoCount} file foto</strong>
              </p>
            </div>
            <button
              onClick={handleExportBackup}
              className="p-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/30 text-blue-200"
              title="Backup JSON sebelum menghapus"
              aria-label="Backup JSON"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCleanOldPhotos}
              disabled={storageStats.photoCount === 0}
              className="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/30 text-[11px] font-bold text-amber-200 flex items-center justify-center gap-1.5 transition"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Bersihkan Foto ({storageStats.photoCount})
            </button>
            <button
              onClick={() => handleTrimOldAnalyses(3)}
              disabled={analyses.length <= 3}
              className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/15 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              Sisakan 3 Terbaru
            </button>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Tip: <strong className="text-slate-300">Bersihkan Foto</strong> menghapus file gambar lama agar memori lega, tetapi catatan teks hasil analisis tetap aman.
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-900/80 border border-white/10">
        {[
          { id: 'analyses', label: `Analisis (${analyses.length})` },
          { id: 'prescriptions', label: `Resep (${savedPrescriptions.length})` },
          { id: 'clients', label: `Klien (${clientsList.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSavedSubTab(tab.id)}
            className={`py-2.5 rounded-xl text-[11px] font-bold transition ${
              savedSubTab === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {savedSubTab === 'analyses' && (
        <div className="space-y-3">
          {analyses.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-8 text-center space-y-3">
              <History className="w-9 h-9 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-white">Riwayat Analisis Kosong</p>
              <p className="text-xs text-slate-400">
                Lakukan scan 2 foto (Depan & Samping) pelanggan untuk menyimpan hasil analisis AI pertama Anda.
              </p>
              <button
                onClick={() => navigateTab('scan')}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
              >
                Mulai AI Scan
              </button>
            </div>
          ) : (
            analyses.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-blue-950 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.photos?.front ? (
                        <img
                          src={item.photos.front}
                          alt={item.clientName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ScanFace className="w-5 h-5 text-amber-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{item.clientName}</p>
                      <p className="text-[11px] text-slate-400">
                        {formatDate(item.date)} •{' '}
                        {item.photos?.front ? 'Dengan Foto' : 'Teks Saja (Hemat Memori)'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteAnalysis(item.id)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition"
                    aria-label="Hapus analisis"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-semibold">
                    Face: {item.metrics?.faceShape || '-'}
                  </span>
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 font-semibold">
                    Hair: {item.metrics?.hairType || '-'}
                  </span>
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-semibold">
                    Density: {item.metrics?.hairDensity || '-'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setActiveAnalysis(item);
                    setSubView('result');
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  Buka Hasil & Rekomendasi
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {savedSubTab === 'prescriptions' && (
        <div className="space-y-3">
          {savedPrescriptions.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-8 text-center space-y-3">
              <Bookmark className="w-9 h-9 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-white">Belum Ada Prescription Card</p>
              <button
                onClick={() => navigateTab('explore')}
                className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-bold text-white"
              >
                Jelajahi Gaya Rambut
              </button>
            </div>
          ) : (
            savedPrescriptions.map((rx) => {
              const style =
                HAIRSTYLE_CATALOG.find((h) => h.id === rx.hairstyleId) || HAIRSTYLE_CATALOG[0];
              return (
                <div
                  key={rx.id}
                  className="rounded-2xl bg-slate-900/70 border border-amber-400/20 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        PRESCRIPTION • {rx.clientName}
                      </p>
                      <h3 className="text-sm font-extrabold text-white mt-0.5">{style.name}</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Disimpan: {formatDate(rx.savedAt)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeletePrescription(rx.id)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-300 line-clamp-2 font-mono bg-slate-950/70 p-2.5 rounded-xl border border-white/5">
                    TOP: {style.prescription.top}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        openPrescription(style, rx.clientName, rx.metrics, rx.tailoredTip)
                      }
                      className="py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      Tampilkan Kartu
                    </button>
                    <button
                      onClick={() => handleSharePrescription(style, rx.clientName, rx.tailoredTip)}
                      className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Share
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {savedSubTab === 'clients' && (
        <div className="space-y-3">
          {clientsList.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-8 text-center space-y-2">
              <Users className="w-9 h-9 text-slate-500 mx-auto" />
              <p className="text-sm font-bold text-white">Belum Ada Profil Pelanggan</p>
              <p className="text-xs text-slate-400">
                Profil pelanggan otomatis terbentuk setiap kali Anda menyelesaikan AI Scan.
              </p>
            </div>
          ) : (
            clientsList.map((client) => (
              <div
                key={client.name}
                className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    {client.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{client.name}</p>
                    <p className="text-[11px] text-slate-300">
                      {client.lastFaceShape} • Hair {client.lastHairType} • {client.totalVisits}x kunjungan
                    </p>
                    <p className="text-[10px] text-slate-400">Terakhir: {formatDate(client.lastVisit)}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActiveAnalysis(client.latestAnalysis);
                    setSubView('result');
                  }}
                  className="px-3 py-2 rounded-xl bg-blue-600/25 border border-blue-400/30 text-[11px] font-bold text-blue-200 shrink-0"
                >
                  Detail
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  // ==========================================================================
  // RENDER HALAMAN: 5. PROFILE BARBER, API KEY APK MANDIRI & PENYIMPANAN
  // ==========================================================================
  const renderProfile = () => (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-white">Barber Profile</h1>
        <button
          onClick={() => {
            if (isEditingProfile) {
              setBarberProfile(profileDraft);
              setIsEditingProfile(false);
              showToast('Profil barber berhasil diperbarui.');
            } else {
              setProfileDraft(barberProfile);
              setIsEditingProfile(true);
            }
          }}
          className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
        >
          {isEditingProfile ? 'Simpan Profil' : 'Edit Profil'}
        </button>
      </div>

      {/* Kartu Identitas Barber */}
      <div className="rounded-3xl bg-gradient-to-br from-[#142557] via-[#0E1938] to-[#080F24] border border-amber-400/30 p-5 space-y-4">
        <div className="flex items-center gap-4">
          <BrandLogo size="lg" />
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-white truncate">{barberProfile.barberName}</h2>
            <p className="text-xs text-amber-300 font-semibold truncate">{barberProfile.shopName}</p>
            <p className="text-[11px] text-slate-300 mt-0.5">{barberProfile.specialty}</p>
          </div>
        </div>

        {isEditingProfile ? (
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            {[
              { key: 'barberName', label: 'Nama Barber' },
              { key: 'shopName', label: 'Nama Barbershop' },
              { key: 'specialty', label: 'Spesialisasi' },
              { key: 'location', label: 'Lokasi' },
              { key: 'experienceYears', label: 'Pengalaman' },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-[10px] text-slate-400 block mb-1">{field.label}</label>
                <input
                  type="text"
                  value={profileDraft[field.key] || ''}
                  onChange={(e) =>
                    setProfileDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            ))}
            <button
              onClick={() => setIsEditingProfile(false)}
              className="w-full py-2.5 rounded-xl bg-white/10 text-xs font-semibold text-slate-300 mt-1"
            >
              Batal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10 text-xs">
            <div className="rounded-xl bg-slate-950/50 p-3">
              <p className="text-[10px] text-slate-400">Lokasi Studio</p>
              <p className="font-bold text-white mt-0.5">{barberProfile.location}</p>
            </div>
            <div className="rounded-xl bg-slate-950/50 p-3">
              <p className="text-[10px] text-slate-400">Pengalaman</p>
              <p className="font-bold text-white mt-0.5">{barberProfile.experienceYears}</p>
            </div>
          </div>
        )}
      </div>

      {/* Pengaturan Gemini API Key (Untuk APK Android Mandiri) */}
      <div className="rounded-3xl bg-slate-900/75 border border-amber-400/35 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4" />
            Pengaturan APK Mandiri (API Key)
          </h3>
          <span
            className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
              customApiKey
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
            }`}
          >
            {customApiKey ? 'Key Pribadi Aktif' : 'Mode Default'}
          </span>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          Jika aplikasi sudah diinstal sebagai <strong className="text-white">.APK sendiri di HP Android</strong>, masukkan Gemini API Key dari{' '}
          <span className="text-amber-300 font-semibold">aistudio.google.com</span> di bawah ini agar AI Scan & AI Simulator berjalan mandiri tanpa edit kode lagi.
        </p>

        <div className="relative">
          <Key className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type={showApiKey ? 'text' : 'password'}
            value={apiKeyDraft}
            onChange={(e) => setApiKeyDraft(e.target.value)}
            placeholder="Tempel Gemini API Key (AIzaSy...)"
            className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950/85 border border-white/15 focus:border-amber-400 focus:outline-none text-xs text-white font-mono placeholder-slate-500"
          />
          <button
            type="button"
            onClick={() => setShowApiKey((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
            aria-label="Tampilkan atau sembunyikan API Key"
          >
            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSaveApiKey}
            className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            Simpan Key
          </button>
          <button
            onClick={handleTestApiKey}
            disabled={isTestingApi}
            className="py-2.5 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 disabled:opacity-50 border border-blue-400/35 text-blue-200 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isTestingApi ? 'animate-spin' : ''}`} />
            {isTestingApi ? 'Menguji...' : 'Tes Koneksi'}
          </button>
        </div>

        {customApiKey && (
          <button
            onClick={handleClearApiKey}
            className="w-full py-2 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 text-[11px] font-semibold text-slate-300 hover:text-rose-300 transition"
          >
            Hapus API Key Pribadi
          </button>
        )}

        {apiTestResult && (
          <div
            className={`rounded-xl p-3 border text-[11px] flex items-start gap-2 ${
              apiTestResult.ok
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
            }`}
          >
            {apiTestResult.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span className="leading-relaxed">{apiTestResult.message}</span>
          </div>
        )}
      </div>

      {/* Status Sistem & Engine AI */}
      <div className="rounded-3xl bg-slate-900/70 border border-white/10 p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
          <Cpu className="w-4 h-4" />
          Status Engine AI
        </h3>
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-slate-300">2-Angle Scanner & Prescription</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
              AKTIF
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-slate-300">Gemini Vision Face/Hair Analysis</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
              LIVE
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-slate-300">Gemini Image Hairstyle Simulator</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
              LIVE
            </span>
          </div>
        </div>
      </div>

      {/* Manajemen Penyimpanan Lokal & Pembersihan File Lama */}
      <div className="rounded-3xl bg-slate-900/70 border border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300">
            Penyimpanan Lokal & Pembersihan
          </h3>
          <span className="text-[11px] font-bold text-amber-300">
            {storageStats.formattedSize}
          </span>
        </div>

        <p className="text-[11px] text-slate-400">
          {analyses.length} riwayat analisis • {storageStats.photoCount} file foto •{' '}
          {savedPrescriptions.length} prescription card tersimpan di perangkat ini.
        </p>

        <button
          onClick={handleExportBackup}
          className="w-full py-3 px-3 rounded-xl bg-blue-600/25 hover:bg-blue-600/40 border border-blue-400/30 text-xs font-bold text-blue-200 flex items-center justify-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          Export Backup Data (JSON)
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCleanOldPhotos}
            disabled={storageStats.photoCount === 0}
            className="py-3 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/30 text-xs font-bold text-amber-200 flex items-center justify-center gap-1.5"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Bersihkan Foto
          </button>
          <button
            onClick={() => handleTrimOldAnalyses(3)}
            disabled={analyses.length <= 3}
            className="py-3 px-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/15 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            Sisakan 3 Baru
          </button>
        </div>

        <button
          onClick={handleClearAllData}
          className="w-full py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-bold text-rose-300 flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          Hapus Seluruh Data Lokal
        </button>
      </div>
    </div>
  );

  const renderMainContent = () => {
    if (subView === 'result' && activeAnalysis) {
      return renderAnalysisResult();
    }
    if (subView === 'simulator') {
      return (
        <HairstyleSimulatorView
          initialPhoto={simulatorContext.photo}
          initialAllPhotos={simulatorContext.allPhotos}
          initialStyle={simulatorContext.style}
          analyses={analyses}
          onBack={() => setSubView(null)}
          onOpenPrescription={(style) =>
            openPrescription(
              style,
              activeAnalysis?.clientName || 'Simulator Client',
              activeAnalysis?.metrics
            )
          }
          onOpenApiSettings={() => navigateTab('profile')}
          showToast={showToast}
        />
      );
    }

    switch (activeTab) {
      case 'explore':
        return renderExplore();
      case 'scan':
        return renderScanner();
      case 'saved':
        return renderSaved();
      case 'profile':
        return renderProfile();
      case 'home':
      default:
        return renderHome();
    }
  };

  return (
    <div className="min-h-screen bg-[#040814] text-slate-100 flex justify-center selection:bg-amber-400 selection:text-slate-950">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[360px] rounded-full bg-blue-700/15 blur-[110px]" />
        <div className="absolute bottom-0 right-0 w-[340px] h-[340px] rounded-full bg-amber-500/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-md min-h-screen relative bg-gradient-to-b from-[#070E22] via-[#060B18] to-[#050914] sm:border-x sm:border-white/10 shadow-2xl flex flex-col">
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm">
            <div
              className={`rounded-2xl px-4 py-3 backdrop-blur-xl border shadow-2xl flex items-center gap-2.5 text-xs font-semibold ${
                toast.type === 'error'
                  ? 'bg-rose-950/90 border-rose-400/40 text-rose-100'
                  : toast.type === 'info'
                  ? 'bg-blue-950/90 border-blue-400/40 text-blue-100'
                  : 'bg-emerald-950/90 border-emerald-400/40 text-emerald-100'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 text-blue-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 pt-5 overflow-x-hidden">{renderMainContent()}</main>

        <nav
          aria-label="Navigasi Utama"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-[#080F24]/92 backdrop-blur-2xl border-t border-white/10 px-2 pt-2 pb-3"
        >
          <div className="grid grid-cols-5 items-end gap-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'explore', label: 'Explore', icon: Compass },
              { id: 'scan', label: 'AI Scan', icon: ScanFace, center: true },
              { id: 'saved', label: 'Saved', icon: Bookmark },
              { id: 'profile', label: 'Profile', icon: User },
            ].map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id && !subView;

              if (item.center) {
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTab(item.id)}
                    className="flex flex-col items-center justify-center -mt-6 group"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition active:scale-95 border-2 ${
                        isActive
                          ? 'bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 text-slate-950 border-amber-200 shadow-amber-500/35'
                          : 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-amber-400/50 shadow-blue-900/50'
                      }`}
                    >
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[10px] font-bold mt-1 ${
                        isActive ? 'text-amber-400' : 'text-slate-300'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => navigateTab(item.id)}
                  className="flex flex-col items-center justify-center py-1.5 rounded-xl transition active:scale-95"
                >
                  <IconComp
                    className={`w-5 h-5 transition ${
                      isActive ? 'text-amber-400' : 'text-slate-400'
                    }`}
                  />
                  <span
                    className={`text-[10px] mt-1 font-semibold ${
                      isActive ? 'text-amber-400 font-bold' : 'text-slate-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        <CameraCaptureModal
          isOpen={Boolean(cameraAngle)}
          angleInfo={cameraAngle}
          onCapture={(dataUrl) => {
            if (cameraAngle) {
              setScanPhotos((prev) => ({ ...prev, [cameraAngle.id]: dataUrl }));
              setScanError('');
              showToast(`Foto ${cameraAngle.title} berhasil diambil.`);
            }
          }}
          onClose={() => setCameraAngle(null)}
          onFallbackUpload={() => {
            if (cameraAngle) {
              fileInputsRef.current[cameraAngle.id]?.click();
            }
          }}
        />

        {prescriptionModal && (
          <BarberPrescriptionCard
            hairstyle={prescriptionModal.hairstyle}
            clientName={prescriptionModal.clientName}
            analysisMetrics={prescriptionModal.metrics}
            tailoredTip={prescriptionModal.tailoredTip}
            isSaved={savedPrescriptions.some(
              (p) =>
                p.hairstyleId === prescriptionModal.hairstyle.id &&
                p.clientName === prescriptionModal.clientName
            )}
            onSave={() =>
              handleSavePrescription(
                prescriptionModal.hairstyle,
                prescriptionModal.clientName,
                prescriptionModal.metrics,
                prescriptionModal.tailoredTip
              )
            }
            onShare={() =>
              handleSharePrescription(
                prescriptionModal.hairstyle,
                prescriptionModal.clientName,
                prescriptionModal.tailoredTip
              )
            }
            onOpenSimulator={(style) => openSimulator(style)}
            onClose={() => setPrescriptionModal(null)}
          />
        )}

        <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BarberMenAIApp />
    </AppErrorBoundary>
  );
}
```
