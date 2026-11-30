export function AmbientAgriBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Soft Nature Gradient Mesh */}
      <div
        className="animate-rv-gradient absolute -top-28 -left-24 w-[42rem] h-[42rem] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(167, 243, 208, 0.65) 0%, rgba(220, 252, 231, 0.25) 55%, transparent 75%)',
        }}
      />
      <div
        className="animate-rv-gradient absolute top-1/3 -right-24 w-[36rem] h-[36rem] rounded-full opacity-40 blur-3xl"
        style={{
          animationDelay: '-6s',
          background:
            'radial-gradient(circle at center, rgba(254, 240, 138, 0.48) 0%, rgba(187, 247, 208, 0.28) 55%, transparent 75%)',
        }}
      />
      <div
        className="animate-rv-gradient absolute -bottom-32 left-1/4 w-[40rem] h-[40rem] rounded-full opacity-35 blur-3xl"
        style={{
          animationDelay: '-11s',
          background:
            'radial-gradient(circle at center, rgba(134, 239, 172, 0.45) 0%, transparent 72%)',
        }}
      />

      {/* Soft Drifting Horizon Clouds */}
      <svg
        className="animate-rv-cloud absolute top-8 left-[8%] w-72 h-24 text-white/75"
        viewBox="0 0 240 80"
        fill="currentColor"
      >
        <path d="M48 64h140a20 20 0 0 0 4-39.6A32 32 0 0 0 130 14a26 26 0 0 0-48 8A21 21 0 0 0 48 64Z" />
      </svg>
      <svg
        className="animate-rv-cloud absolute top-20 right-[10%] w-64 h-20 text-white/65"
        style={{ animationDelay: '-14s' }}
        viewBox="0 0 240 80"
        fill="currentColor"
      >
        <path d="M52 64h136a18 18 0 0 0 2-35.8A28 28 0 0 0 138 18a22 22 0 0 0-42 6A20 20 0 0 0 52 64Z" />
      </svg>

      {/* Slowly Floating Botanical Leaves */}
      <svg
        className="animate-rv-leaf absolute top-28 left-[14%] w-10 h-10 text-[#22C55E]/20"
        viewBox="0 0 48 48"
        fill="currentColor"
      >
        <path d="M40 8C22 8 10 18 10 34c0 2 .3 4 .8 5.8C27 38 38 26 40 8Zm-24 26c4-8 11-15 20-20-6 9-12 16-20 20Z" />
      </svg>
      <svg
        className="animate-rv-leaf absolute top-64 right-[16%] w-12 h-12 text-[#14532D]/15"
        style={{ animationDelay: '-3.5s' }}
        viewBox="0 0 48 48"
        fill="currentColor"
      >
        <path d="M40 8C22 8 10 18 10 34c0 2 .3 4 .8 5.8C27 38 38 26 40 8Z" />
      </svg>
      <svg
        className="animate-rv-leaf absolute bottom-32 left-[22%] w-9 h-9 text-[#16A34A]/18"
        style={{ animationDelay: '-6s' }}
        viewBox="0 0 48 48"
        fill="currentColor"
      >
        <path d="M40 8C22 8 10 18 10 34c0 2 .3 4 .8 5.8C27 38 38 26 40 8Z" />
      </svg>

      {/* Subtle Swaying Paddy / Wheat Stalks along Bottom Horizon */}
      <svg
        className="animate-rv-sway absolute -bottom-2 left-4 w-44 h-44 text-[#14532D]/12"
        viewBox="0 0 160 160"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M42 158 C46 112, 54 78, 66 36" />
        <ellipse cx="56" cy="64" rx="7" ry="3.5" transform="rotate(-30 56 64)" fill="currentColor" />
        <ellipse cx="68" cy="54" rx="7" ry="3.5" transform="rotate(28 68 54)" fill="currentColor" />
        <ellipse cx="60" cy="46" rx="6.5" ry="3" transform="rotate(-25 60 46)" fill="currentColor" />
        <path d="M88 158 C86 122, 92 92, 102 58" />
        <ellipse cx="91" cy="86" rx="6.5" ry="3" transform="rotate(-28 91 86)" fill="currentColor" />
        <ellipse cx="103" cy="76" rx="6.5" ry="3" transform="rotate(28 103 76)" fill="currentColor" />
      </svg>

      <svg
        className="animate-rv-sway absolute -bottom-2 right-6 w-48 h-48 text-[#16A34A]/12"
        style={{ animationDelay: '-2.2s' }}
        viewBox="0 0 160 160"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M116 158 C112 114, 104 82, 92 40" />
        <ellipse cx="104" cy="68" rx="7" ry="3.5" transform="rotate(30 104 68)" fill="currentColor" />
        <ellipse cx="92" cy="58" rx="7" ry="3.5" transform="rotate(-28 92 58)" fill="currentColor" />
        <ellipse cx="99" cy="48" rx="6.5" ry="3" transform="rotate(25 99 48)" fill="currentColor" />
        <path d="M68 158 C72 126, 66 96, 56 66" />
        <ellipse cx="66" cy="92" rx="6" ry="3" transform="rotate(28 66 92)" fill="currentColor" />
        <ellipse cx="55" cy="82" rx="6" ry="3" transform="rotate(-28 55 82)" fill="currentColor" />
      </svg>
    </div>
  );
}
