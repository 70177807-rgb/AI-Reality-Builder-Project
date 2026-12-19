'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  Mic,
  MicOff,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  computeApproximatePlotCorners,
  VERIFIED_PAKISTANI_SOCIETIES,
} from '@/lib/geospatial/lahore-places';
import { formatPKR, formatPKRCompact, PAKISTAN_PLOT_PRESETS } from '@/lib/utils';
import type { ValidatedBudgetAllocation } from '@/lib/ai/services';

const LivePlotMap = dynamic(() => import('@/components/map/LivePlotMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[390px] items-center justify-center rounded-3xl border border-charcoal/10 bg-ivory text-xs font-semibold text-charcoal-slate">
      Loading Interactive Lahore Geospatial Map...
    </div>
  ),
});

export function ProjectWizardClient({
  initialStep = 1,
  initialBudget,
}: {
  initialStep?: 1 | 2 | 3;
  initialBudget: ValidatedBudgetAllocation;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);

  // Roman Urdu & Voice AI State
  const [voiceInput, setVoiceInput] = useState(
    'Mujhe DHA Phase 6 Lahore mein 10 Marla plot par modern 4 bedroom ghar chahiye, lawn aur solar ke sath, budget 3.5 crore hai'
  );
  const [isListening, setIsListening] = useState(false);
  const [parsingAi, setParsingAi] = useState(false);
  const [aiParseBanner, setAiParseBanner] = useState<string | null>(null);

  // Step 1 — Land & Plot Information
  const [title, setTitle] = useState('DHA Phase 6 Signature Villa');
  const [city, setCity] = useState('Lahore');
  const [societyArea, setSocietyArea] = useState('DHA Phase 6, Lahore');
  const [address, setAddress] = useState('Sector D, Near Bedian Road, DHA Phase 6, Lahore');
  const [plotSizeLabel, setPlotSizeLabel] = useState<
    '3 Marla' | '5 Marla' | '7 Marla' | '10 Marla' | '1 Kanal' | 'Custom'
  >('10 Marla');
  const [widthFt, setWidthFt] = useState(35);
  const [lengthFt, setLengthFt] = useState(65);
  const [orientation, setOrientation] = useState<
    'North' | 'South' | 'East' | 'West' | 'North-East' | 'South-West'
  >('North');
  const [roadFacing, setRoadFacing] = useState('50 ft Carpeted Residential Street');
  const [isCornerPlot, setIsCornerPlot] = useState(false);
  const [latitude, setLatitude] = useState(31.4739);
  const [longitude, setLongitude] = useState(74.4485);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{ id: string; name: string; category: string }>
  >([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Step 2 — All 15 Home Requirements + Architectural Style
  const [bedrooms, setBedrooms] = useState(4);
  const [bathrooms, setBathrooms] = useState(5);
  const [kitchens, setKitchens] = useState(2);
  const [garageCars, setGarageCars] = useState(2);
  const [drawingRoom, setDrawingRoom] = useState(true);
  const [diningRoom, setDiningRoom] = useState(true);
  const [tvLounge, setTvLounge] = useState(true);
  const [storeRoom, setStoreRoom] = useState(true);
  const [servantRoom, setServantRoom] = useState(true);
  const [laundry, setLaundry] = useState(true);
  const [terrace, setTerrace] = useState(true);
  const [balcony, setBalcony] = useState(true);
  const [lawn, setLawn] = useState(true);
  const [homeOffice, setHomeOffice] = useState(true);
  const [basement, setBasement] = useState(false);
  const [architecturalStyle, setArchitecturalStyle] = useState<
    | 'Modern'
    | 'Contemporary'
    | 'Minimalist'
    | 'Traditional Pakistani'
    | 'Mediterranean'
    | 'Spanish'
    | 'Luxury'
    | 'Custom'
  >('Modern');
  const [customNotes, setCustomNotes] = useState('');

  // Step 3 — PKR Budget Allocations
  const [budgetTier, setBudgetTier] = useState<
    'Economy' | 'Standard' | 'Premium' | 'Luxury' | 'Custom'
  >('Premium');
  const [liveAlloc, setLiveAlloc] = useState<ValidatedBudgetAllocation>(initialBudget);
  const [greyPkr, setGreyPkr] = useState(initialBudget.greyStructurePkr);
  const [finishingPkr, setFinishingPkr] = useState(initialBudget.finishingPkr);
  const [interiorPkr, setInteriorPkr] = useState(initialBudget.interiorDesignPkr);
  const [furniturePkr, setFurniturePkr] = useState(initialBudget.furniturePkr);
  const [decorationPkr, setDecorationPkr] = useState(initialBudget.decorationPkr);
  const [landscapingPkr, setLandscapingPkr] = useState(initialBudget.landscapingPkr);

  const [savingProject, setSavingProject] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recalculate live DB PKR allocations when plot size or tier changes
  useEffect(() => {
    if (budgetTier === 'Custom') return;
    const refPlot = plotSizeLabel === 'Custom' ? '10 Marla' : plotSizeLabel;
    fetch(`/api/catalog?plotSize=${encodeURIComponent(refPlot)}&tier=${budgetTier}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.liveBudget) {
          const b: ValidatedBudgetAllocation = data.liveBudget;
          // Scale proportionally if custom plot dimensions differ from preset
          const presetSqft =
            PAKISTAN_PLOT_PRESETS[refPlot]?.areaSqft || 2275;
          const ratio =
            plotSizeLabel === 'Custom'
              ? Math.max(0.3, (widthFt * lengthFt) / presetSqft)
              : 1;
          setLiveAlloc(b);
          setGreyPkr(Math.round(b.greyStructurePkr * ratio));
          setFinishingPkr(Math.round(b.finishingPkr * ratio));
          setInteriorPkr(Math.round(b.interiorDesignPkr * ratio));
          setFurniturePkr(Math.round(b.furniturePkr * ratio));
          setDecorationPkr(Math.round(b.decorationPkr * ratio));
          setLandscapingPkr(Math.round(b.landscapingPkr * ratio));
        }
      })
      .catch(() => {});
  }, [plotSizeLabel, budgetTier, widthFt, lengthFt]);

  function handlePlotPresetSelect(
    nextLabel: '3 Marla' | '5 Marla' | '7 Marla' | '10 Marla' | '1 Kanal' | 'Custom'
  ) {
    setPlotSizeLabel(nextLabel);
    if (nextLabel !== 'Custom' && PAKISTAN_PLOT_PRESETS[nextLabel]) {
      setWidthFt(PAKISTAN_PLOT_PRESETS[nextLabel].widthFt);
      setLengthFt(PAKISTAN_PLOT_PRESETS[nextLabel].lengthFt);
    }
  }

  function handleToggleVoiceMic() {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setAiParseBanner(
        'Voice recognition is not supported in this browser — type your Roman Urdu or English prompt directly.'
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new SpeechRec() as any;
    recognition.lang = 'en-PK';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event: { results: Array<Array<{ transcript: string }>> }) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        setVoiceInput(spoken);
        handleRunAiParser(spoken);
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  }

  async function handleRunAiParser(overrideText?: string) {
    const transcript = (overrideText ?? voiceInput).trim();
    if (!transcript) return;
    setParsingAi(true);
    setAiParseBanner(null);
    try {
      const res = await fetch('/api/ai/parse-requirements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json();
      if (res.ok && data.parsed) {
        const p = data.parsed;
        setPlotSizeLabel(p.plotSizeLabel);
        setWidthFt(p.widthFt);
        setLengthFt(p.lengthFt);
        setSocietyArea(p.societyArea);
        setCity(p.city);
        setAddress(`${p.societyArea}`);
        setLatitude(p.latitude);
        setLongitude(p.longitude);
        setOrientation(p.orientation);
        setIsCornerPlot(p.isCornerPlot);
        setBedrooms(p.bedrooms);
        setBathrooms(p.bathrooms);
        setKitchens(p.kitchens);
        setGarageCars(p.garageCars);
        setDrawingRoom(p.drawingRoom);
        setDiningRoom(p.diningRoom);
        setTvLounge(p.tvLounge);
        setStoreRoom(p.storeRoom);
        setServantRoom(p.servantRoom);
        setLaundry(p.laundry);
        setTerrace(p.terrace);
        setBalcony(p.balcony);
        setLawn(p.lawn);
        setHomeOffice(p.homeOffice);
        setBasement(p.basement);
        setArchitecturalStyle(p.architecturalStyle);
        setTitle(`${p.societyArea.split(',')[0]} ${p.plotSizeLabel} ${p.architecturalStyle} Home`);
        setCustomNotes(transcript);

        if (p.parsedBudgetPkr) {
          setBudgetTier('Custom');
          const total = p.parsedBudgetPkr;
          setGreyPkr(Math.round(total * 0.36));
          setFinishingPkr(Math.round(total * 0.31));
          setInteriorPkr(Math.round(total * 0.1));
          setFurniturePkr(Math.round(total * 0.15));
          setDecorationPkr(Math.round(total * 0.05));
          setLandscapingPkr(Math.round(total * 0.03));
        } else {
          setBudgetTier(p.budgetTier);
        }

        setAiParseBanner(`AI Populated Steps 1–3: ${p.summaryExplanation}`);
      }
    } finally {
      setParsingAi(false);
    }
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    category: 'plot_photo' | 'survey_plan'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('fileCategory', category);
      const res = await fetch('/api/uploads', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.file) {
        setUploadedFiles((prev) => [
          ...prev,
          { id: data.file.id, name: data.file.file_name, category },
        ]);
      } else {
        setError(data.error || 'Upload failed.');
      }
    } finally {
      setUploadingFile(false);
    }
  }

  const totalAllocatedPkr =
    greyPkr + finishingPkr + interiorPkr + furniturePkr + decorationPkr + landscapingPkr;

  async function handleFinalizeWizard() {
    setSavingProject(true);
    setError(null);
    try {
      const corners = computeApproximatePlotCorners(
        latitude,
        longitude,
        widthFt,
        lengthFt,
        orientation
      );
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          address,
          city,
          societyArea,
          plotSizeLabel,
          widthFt,
          lengthFt,
          orientation,
          roadFacing,
          isCornerPlot,
          latitude,
          longitude,
          boundaryGeojson: JSON.stringify({ type: 'Polygon', coordinates: [corners] }),
          bedrooms,
          bathrooms,
          kitchens,
          drawingRoom,
          diningRoom,
          tvLounge,
          garageCars,
          storeRoom,
          servantRoom,
          laundry,
          terrace,
          balcony,
          lawn,
          homeOffice,
          basement,
          architecturalStyle,
          budgetTier,
          customBudgetPkr: totalAllocatedPkr,
          greyStructurePkr: greyPkr,
          finishingPkr,
          interiorDesignPkr: interiorPkr,
          furniturePkr,
          decorationPkr,
          landscapingPkr,
          romanUrduOrNotes: customNotes || voiceInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save project.');
      } else {
        router.push(`/studio/architecture?projectId=${encodeURIComponent(data.projectId)}`);
        router.refresh();
      }
    } catch {
      setError('Network error while creating project.');
    } finally {
      setSavingProject(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* ROMAN URDU & VOICE AI AUTO-POPULATE BAR */}
      <div className="rounded-3xl border border-gold/45 bg-charcoal p-6 text-white shadow-luxury">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-light">
            <Wand2 className="h-4 w-4" />
            Roman Urdu & Voice AI Auto-Fill (Populates Steps 1–3)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              'Mujhe 5 Marla plot mein modern 3 bedroom ghar chahiye, DHA Phase 7 mein, budget 1.6 crore hai',
              '1 Kanal Spanish 5 bedroom house in Bahria Town Lahore with basement, home office and lawn, budget 6.5 crore',
            ].map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setVoiceInput(sample);
                  handleRunAiParser(sample);
                }}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] text-white/85 hover:border-gold"
              >
                Try Prompt #{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={voiceInput}
            onChange={(e) => setVoiceInput(e.target.value)}
            placeholder='Speak or type in English / Roman Urdu: e.g. "Mujhe 5 Marla plot mein modern 3 bedroom ghar chahiye..."'
            className="flex-1 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleToggleVoiceMic}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-semibold transition-all ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'border border-white/20 bg-white/10 text-white hover:border-gold'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-gold" />}
              {isListening ? 'Listening...' : 'Voice Mic'}
            </button>
            <button
              type="button"
              disabled={parsingAi}
              onClick={() => handleRunAiParser()}
              className="inline-flex items-center gap-2 rounded-2xl bg-gold px-5 py-3 text-xs font-bold text-charcoal hover:bg-gold-light"
            >
              <Sparkles className="h-4 w-4" />
              {parsingAi ? 'Parsing...' : 'Parse with AI'}
            </button>
          </div>
        </div>

        {aiParseBanner && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{aiParseBanner}</span>
          </div>
        )}
      </div>

      {/* WIZARD STEP PROGRESS BAR */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { num: 1 as const, title: 'Step 1: Land & Live Map', sub: `${plotSizeLabel} • ${widthFt}×${lengthFt} ft` },
          { num: 2 as const, title: 'Step 2: Home Requirements', sub: `${bedrooms} Bed • ${bathrooms} Bath • ${architecturalStyle}` },
          { num: 3 as const, title: 'Step 3: PKR Budget Plan', sub: `${budgetTier} • ${formatPKRCompact(totalAllocatedPkr)}` },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`rounded-2xl border p-4 text-left transition-all ${
              step === s.num
                ? 'border-gold bg-charcoal text-white shadow-sm'
                : 'border-charcoal/10 bg-white text-charcoal hover:border-gold'
            }`}
          >
            <span
              className={`block text-xs font-bold ${
                step === s.num ? 'text-gold' : 'text-charcoal'
              }`}
            >
              {s.title}
            </span>
            <span
              className={`mt-0.5 block text-[11px] truncate ${
                step === s.num ? 'text-white/75' : 'text-charcoal-slate'
              }`}
            >
              {s.sub}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* STEP 1: LAND & PLOT INFORMATION WITH LIVE MAP */}
      {step === 1 && (
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Project Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-luxury"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Society / Sector
              </label>
              <select
                value={societyArea}
                onChange={(e) => {
                  const val = e.target.value;
                  setSocietyArea(val);
                  const found = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.name === val);
                  if (found) {
                    setLatitude(found.latitude);
                    setLongitude(found.longitude);
                    setAddress(found.name);
                  }
                }}
                className="input-luxury"
              >
                {VERIFIED_PAKISTANI_SOCIETIES.map((soc) => (
                  <option key={soc.id} value={soc.name}>
                    {soc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Plot Number / Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot 142, Block D, Phase 6..."
                className="input-luxury"
              />
            </div>
          </div>

          {/* Plot Size Selector & Exact Manual Dimensions */}
          <div className="grid gap-4 lg:grid-cols-12 items-end">
            <div className="lg:col-span-6">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal-slate">
                Standard Pakistani Plot Size (or Custom Dimensions)
              </label>
              <div className="flex flex-wrap gap-2">
                {(['3 Marla', '5 Marla', '7 Marla', '10 Marla', '1 Kanal', 'Custom'] as const).map(
                  (sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handlePlotPresetSelect(sz)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                        plotSizeLabel === sz
                          ? 'bg-charcoal text-gold border border-gold/40'
                          : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
                      }`}
                    >
                      {sz}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Front Width (ft)
              </label>
              <input
                type="number"
                min={12}
                max={250}
                step={0.5}
                value={widthFt}
                onChange={(e) => {
                  setWidthFt(Number(e.target.value));
                  setPlotSizeLabel('Custom');
                }}
                className="input-luxury font-bold"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Plot Depth (ft)
              </label>
              <input
                type="number"
                min={20}
                max={350}
                step={0.5}
                value={lengthFt}
                onChange={(e) => {
                  setLengthFt(Number(e.target.value));
                  setPlotSizeLabel('Custom');
                }}
                className="input-luxury font-bold"
              />
            </div>

            <div className="lg:col-span-2 rounded-xl bg-alabaster px-3.5 py-2.5 border border-charcoal/10 text-xs">
              <span className="block text-[10px] text-charcoal-slate">Plot Area</span>
              <strong className="text-sm text-charcoal">
                {Math.round(widthFt * lengthFt).toLocaleString()} sq.ft.
              </strong>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Plot Orientation (Sun & Breeze)
              </label>
              <select
                value={orientation}
                onChange={(e) =>
                  setOrientation(
                    e.target.value as
                      | 'North'
                      | 'South'
                      | 'East'
                      | 'West'
                      | 'North-East'
                      | 'South-West'
                  )
                }
                className="input-luxury"
              >
                <option value="North">North-Facing</option>
                <option value="South">South-Facing</option>
                <option value="East">East-Facing (Morning Sun)</option>
                <option value="West">West-Facing</option>
                <option value="North-East">North-East</option>
                <option value="South-West">South-West</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Road-Facing Width & Type
              </label>
              <input
                type="text"
                value={roadFacing}
                onChange={(e) => setRoadFacing(e.target.value)}
                className="input-luxury"
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full items-center gap-2.5 rounded-xl border border-charcoal/15 bg-alabaster px-4 py-3 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCornerPlot}
                  onChange={(e) => setIsCornerPlot(e.target.checked)}
                  className="h-4 w-4 accent-charcoal"
                />
                Corner Plot (Dual Road Access)
              </label>
            </div>
          </div>

          {/* LIVE INTERACTIVE MAPPING MODULE */}
          <LivePlotMap
            latitude={latitude}
            longitude={longitude}
            widthFt={widthFt}
            lengthFt={lengthFt}
            orientation={orientation}
            societyArea={societyArea}
            onLocationChange={(next) => {
              setLatitude(next.latitude);
              setLongitude(next.longitude);
              if (next.societyArea) setSocietyArea(next.societyArea);
              if (next.address) setAddress(next.address);
            }}
          />

          {/* Plot Photographs & Site Survey Upload */}
          <div className="grid gap-4 sm:grid-cols-2 border-t border-charcoal/10 pt-5">
            <label className="flex items-center justify-between rounded-2xl border border-dashed border-charcoal/25 bg-alabaster p-4 cursor-pointer hover:border-gold">
              <div className="text-xs">
                <p className="font-bold text-charcoal">Upload Plot Photographs</p>
                <p className="text-[11px] text-charcoal-slate">JPG / PNG / WEBP up to 8 MB</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold border border-charcoal/15">
                <FileUp className="h-3.5 w-3.5 text-gold-dark" />
                {uploadingFile ? 'Uploading...' : 'Select Photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'plot_photo')}
              />
            </label>

            <label className="flex items-center justify-between rounded-2xl border border-dashed border-charcoal/25 bg-alabaster p-4 cursor-pointer hover:border-gold">
              <div className="text-xs">
                <p className="font-bold text-charcoal">Upload Society Site Plan / Survey</p>
                <p className="text-[11px] text-charcoal-slate">PDF or Image Demarcation Sheet</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold border border-charcoal/15">
                <FileUp className="h-3.5 w-3.5 text-gold-dark" />
                {uploadingFile ? 'Uploading...' : 'Select Plan'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'survey_plan')}
              />
            </label>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {uploadedFiles.map((f) => (
                <span
                  key={f.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {f.name} ({f.category})
                </span>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-luxury-primary"
            >
              Continue to Step 2: Home Requirements
              <ArrowRight className="h-4 w-4 text-gold" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: HOME REQUIREMENTS */}
      {step === 2 && (
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Bedrooms
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="input-luxury font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Bathrooms
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="input-luxury font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Kitchens (Dirty + Display)
              </label>
              <input
                type="number"
                min={1}
                max={4}
                value={kitchens}
                onChange={(e) => setKitchens(Number(e.target.value))}
                className="input-luxury font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Garage Car Capacity
              </label>
              <input
                type="number"
                min={0}
                max={6}
                value={garageCars}
                onChange={(e) => setGarageCars(Number(e.target.value))}
                className="input-luxury font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Architectural Style
              </label>
              <select
                value={architecturalStyle}
                onChange={(e) =>
                  setArchitecturalStyle(
                    e.target.value as typeof architecturalStyle
                  )
                }
                className="input-luxury font-semibold"
              >
                {[
                  'Modern',
                  'Contemporary',
                  'Minimalist',
                  'Traditional Pakistani',
                  'Mediterranean',
                  'Spanish',
                  'Luxury',
                  'Custom',
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
              Select Spaces & Architectural Features
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { label: 'Formal Drawing Room', val: drawingRoom, set: setDrawingRoom },
                { label: 'Formal Dining Room', val: diningRoom, set: setDiningRoom },
                { label: 'Family TV Lounge', val: tvLounge, set: setTvLounge },
                { label: 'Pantry / Store Room', val: storeRoom, set: setStoreRoom },
                { label: 'Servant Quarter + Bath', val: servantRoom, set: setServantRoom },
                { label: 'Laundry & Drying Area', val: laundry, set: setLaundry },
                { label: 'Upper Open Terrace', val: terrace, set: setTerrace },
                { label: 'Bedroom Balconies', val: balcony, set: setBalcony },
                { label: 'Front Landscaped Lawn', val: lawn, set: setLawn },
                { label: 'Executive Home Office', val: homeOffice, set: setHomeOffice },
                { label: 'Full / Partial Basement', val: basement, set: setBasement },
              ].map((feat) => (
                <label
                  key={feat.label}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-xs font-semibold cursor-pointer transition-all ${
                    feat.val
                      ? 'border-gold bg-ivory text-charcoal'
                      : 'border-charcoal/10 bg-alabaster text-charcoal-slate'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={feat.val}
                    onChange={(e) => feat.set(e.target.checked)}
                    className="h-4 w-4 accent-charcoal"
                  />
                  {feat.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
              Describe Your Ideal Home in Natural Language (English or Roman Urdu)
            </label>
            <textarea
              rows={3}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder='e.g. "Separate entrance for drawing room guests, double-height ceiling in TV lounge, prayer corner, and rooftop solar setup"'
              className="input-luxury"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-luxury-outline !py-2.5 !px-5 !text-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Step 1
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="btn-luxury-primary"
            >
              Continue to Step 3: PKR Budget Selection
              <ArrowRight className="h-4 w-4 text-gold" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PKR BUDGET SELECTION & CHEAPER ALTERNATIVES */}
      {step === 3 && (
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal/10 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
                All Calculations in Pakistani Rupees (PKR)
              </span>
              <h2 className="font-serif text-2xl font-bold text-charcoal">
                Select Specification Tier or Customize Allocations
              </h2>
            </div>
            <div className="text-right">
              <span className="text-[11px] uppercase tracking-wider text-charcoal-slate block">
                Total Planned Budget (±{liveAlloc.uncertaintyPct}%)
              </span>
              <span className="font-serif text-3xl font-bold text-charcoal">
                {formatPKRCompact(totalAllocatedPkr)}
              </span>
              <span className="block text-[11px] text-charcoal-slate">
                ({formatPKR(totalAllocatedPkr)})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Economy', 'Standard', 'Premium', 'Luxury', 'Custom'] as const).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBudgetTier(t)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                    budgetTier === t
                      ? 'bg-charcoal text-gold border border-gold/40'
                      : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
                  }`}
                >
                  {t} Budget
                </button>
              )
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: '1. Grey Structure (PKR)', val: greyPkr, set: setGreyPkr },
              { label: '2. Finishing & MEP (PKR)', val: finishingPkr, set: setFinishingPkr },
              { label: '3. Interior Design & Joinery (PKR)', val: interiorPkr, set: setInteriorPkr },
              { label: '4. Fantac Furniture (PKR)', val: furniturePkr, set: setFurniturePkr },
              { label: '5. Wall Murals & Decoration (PKR)', val: decorationPkr, set: setDecorationPkr },
              { label: '6. Lawn & Landscaping (PKR)', val: landscapingPkr, set: setLandscapingPkr },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-charcoal/10 bg-alabaster p-4"
              >
                <label className="block text-xs font-semibold text-charcoal">
                  {item.label}
                </label>
                <input
                  type="number"
                  step={100000}
                  value={item.val}
                  onChange={(e) => {
                    setBudgetTier('Custom');
                    item.set(Number(e.target.value));
                  }}
                  className="input-luxury mt-2 font-bold"
                />
              </div>
            ))}
          </div>

          {/* Cheaper Alternatives & Assumptions */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-950">
              AI Cost-Saving Alternatives (Respecting Your PKR Budget)
            </p>
            <div className="grid gap-3 md:grid-cols-3">
              {liveAlloc.cheaperAlternatives.map((alt) => (
                <div
                  key={alt.title}
                  className="rounded-xl bg-white p-3.5 border border-emerald-200/70 text-xs"
                >
                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    Save ~{formatPKRCompact(alt.estimatedSavingsPkr)}
                  </span>
                  <p className="mt-2 font-bold text-charcoal">{alt.title}</p>
                  <p className="mt-1 text-[11px] text-charcoal-slate">
                    {alt.description}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-charcoal-slate pt-1">
              <strong>Price Reference Date:</strong> {liveAlloc.priceReferenceDate} •{' '}
              {liveAlloc.assumptionsNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-luxury-outline !py-2.5 !px-5 !text-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Step 2
            </button>
            <button
              type="button"
              disabled={savingProject}
              onClick={handleFinalizeWizard}
              className="btn-luxury-gold"
            >
              <Sparkles className="h-4 w-4" />
              {savingProject
                ? 'Generating 3 Floor Plan Concepts & Grey BOQ...'
                : 'Generate Complete AI Home Plan & Open Studio'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
