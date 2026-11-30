import {
  Calculator,
  CloudSun,
  FlaskConical,
  Leaf,
  LogOut,
  Mic,
  Presentation,
  Sprout,
  TrendingUp,
  X,
} from 'lucide-react';

export function HackathonDemoModal({
  open,
  onClose,
  language,
  isDemoMode,
  onActivateFullDemo,
  onExitDemo,
  onDemoVoice,
  onDemoCropDoctor,
  onDemoWeather,
  onDemoCropPlan,
  onDemoProfit,
  onDemoMandi,
}) {
  if (!open) return null;

  const copy =
    language === 'te'
      ? {
          title: 'హ్యాకథాన్ డెమోన్షన్ మోడ్',
          subtitle: 'ఒక క్లిక్‌తో వాస్తవిక రైతు డేటా మరియు లైవ్ AI వర్క్‌ఫ్లోలను పరీక్షించండి.',
          exitBtn: 'డెమో మోడ్ నుండి నిష్క్రమించండి',
        }
      : language === 'hi'
        ? {
            title: 'हैकाथॉन डेमो शोकेस मोड',
            subtitle: 'एक क्लिक में वास्तविक किसान डेटा और लाइव AI वर्कफ़्लो का परीक्षण करें।',
            exitBtn: 'डेमो मोड से बाहर निकलें',
          }
        : {
            title: 'Hackathon Demonstration Mode',
            subtitle: 'One-click guided showcase with realistic Guntur farmer data and live AI workflows.',
            exitBtn: 'Exit Demonstration Mode',
          };

  const demos = [
    {
      id: 'full',
      icon: Sprout,
      title: 'Load Full Farmer Profile & Dashboard Demo',
      desc: 'Activates Ramesh Reddy (Mangalagiri, AP — Chilli, Tomato, Paddy) profile, crops, weather alerts, and reminders.',
      action: () => {
        onActivateFullDemo();
        onClose();
      },
    },
    {
      id: 'voice',
      icon: Mic,
      title: 'Telugu Voice Assistant Demo Conversation',
      desc: 'Opens Voice AI Agent with a loaded Telugu Chilli leaf-curl & rain safety conversation ready to play aloud.',
      action: () => {
        onDemoVoice();
        onClose();
      },
    },
    {
      id: 'doctor',
      icon: Leaf,
      title: 'Live Crop Doctor Sample Leaf Analysis',
      desc: 'Uploads the sample chilli/tomato leaf photograph and runs real Gemini AI plant inspection.',
      action: () => {
        onDemoCropDoctor();
        onClose();
      },
    },
    {
      id: 'weather',
      icon: CloudSun,
      title: 'Smart Weather Intelligence (Vijayawada / Guntur)',
      desc: 'Fetches live Open-Meteo 7-day weather & evaluates crop heat/rain stress alerts.',
      action: () => {
        onDemoWeather();
        onClose();
      },
    },
    {
      id: 'crop-plan',
      icon: FlaskConical,
      title: 'AI Crop Planning & Soil Advisor',
      desc: 'Pre-loads farm soil & irrigation conditions for AI crop recommendation & Soil Health analysis.',
      action: () => {
        onDemoCropPlan();
        onClose();
      },
    },
    {
      id: 'profit',
      icon: Calculator,
      title: 'Farm Profit & Break-Even Preset (Chilli Teja)',
      desc: 'Loads a 2-acre Chilli cost breakdown, break-even calculator, and sensitivity scenarios.',
      action: () => {
        onDemoProfit();
        onClose();
      },
    },
    {
      id: 'mandi',
      icon: TrendingUp,
      title: 'Mandi Price Intelligence Comparison',
      desc: 'Opens Smart Mandi Price tracker to compare regional APMC market rates.',
      action: () => {
        onDemoMandi();
        onClose();
      },
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto glass-panel bg-white/95 rounded-3xl p-6 space-y-5 shadow-2xl border border-[#14532D]/20">
        <div className="flex items-start justify-between gap-3 border-b border-[#14532D]/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
              <Presentation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#14532D]">
                {copy.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2937]/75">{copy.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close demonstration launcher"
            className="min-w-[40px] min-h-[40px] rounded-xl border border-[#14532D]/15 text-[#1F2937] hover:bg-[#14532D]/5 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {demos.map((demo) => {
            const Icon = demo.icon;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={demo.action}
                className="text-left rounded-2xl bg-[#F8FAF0] hover:bg-[#DCFCE7]/60 border border-[#14532D]/15 hover:border-[#14532D]/40 p-4 space-y-1.5 transition-colors"
              >
                <div className="flex items-center gap-2 text-[#14532D]">
                  <Icon className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span className="font-display font-bold text-sm">{demo.title}</span>
                </div>
                <p className="text-xs text-[#1F2937]/75 leading-relaxed">{demo.desc}</p>
              </button>
            );
          })}
        </div>

        {isDemoMode && (
          <div className="pt-3 border-t border-[#14532D]/10 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onExitDemo();
                onClose();
              }}
              className="min-h-[42px] px-4 rounded-xl border border-red-300 bg-red-50 text-red-800 text-xs font-bold inline-flex items-center gap-2 hover:bg-red-100"
            >
              <LogOut className="w-4 h-4" />
              <span>{copy.exitBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
