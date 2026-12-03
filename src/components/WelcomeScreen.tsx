import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HeartSyncLogo } from './HeartSyncLogo';
import welcomeLogoUrl from '../../Logo.png';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <main className="min-h-dvh bg-[#F8F7FC] text-[#1F2430] flex flex-col justify-between px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-12 md:py-12 lg:px-10">
      <div className="mx-auto w-full max-w-6xl xl:max-w-[1200px] flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-14 xl:gap-16 items-center">
          {/* Prominent HeartSync AI Logo Image (Exact Uploaded File, Unaltered Proportions) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[240px] min-[380px]:max-w-[290px] sm:max-w-[360px] lg:max-w-[410px] xl:max-w-[440px] [@media(max-height:560px)]:max-w-[200px] rounded-3xl overflow-hidden border border-[#1F2430]/10 bg-[#FAF7F2] card-elevated flex items-center justify-center">
              {!imageFailed ? (
                <img
                  src={welcomeLogoUrl}
                  alt="HeartSync AI — A space to feel heard."
                  width={1254}
                  height={1254}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-auto object-contain block"
                />
              ) : (
                <div
                  aria-label="HeartSync AI emblem"
                  className="w-full aspect-square bg-[#EAE8F7]/65 flex flex-col items-center justify-center gap-3 p-6"
                >
                  <HeartSyncLogo size={148} />
                  <span className="font-display text-lg font-semibold text-[#4A437A]">
                    HeartSync AI
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Name, Tagline & Get Started CTA */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5 sm:space-y-6 lg:space-y-7">
            <div className="space-y-2.5 sm:space-y-3">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#4A437A]">
                Student Wellbeing Companion
              </p>
              <h1 className="font-display text-3xl min-[380px]:text-4xl sm:text-5xl xl:text-[56px] font-semibold tracking-tight text-[#1F2430] leading-[1.1]">
                HeartSync AI
              </h1>
              <p className="font-display text-lg min-[380px]:text-xl sm:text-2xl xl:text-[26px] text-[#4A437A] leading-snug">
                A space to express. A companion to reflect.
              </p>
            </div>

            <p className="text-sm sm:text-base lg:text-[17px] text-[#555B6E] leading-relaxed max-w-lg lg:max-w-xl">
              A welcoming, non-judgmental space for college students to share everyday thoughts,
              explore calming grounding tools, and unwind at your own pace—with no login and
              session-only memory.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={onGetStarted}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[50px] lg:min-h-[52px] px-8 py-3.5 rounded-2xl bg-[#4A437A] text-white font-semibold text-base shadow-sm hover:bg-[#3C3665] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A437A]"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs sm:text-sm text-[#555B6E]">
                No login required · Takes under a minute
              </span>
            </div>
          </div>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-6xl xl:max-w-[1200px] pt-6 sm:pt-8 mt-6 border-t border-[#1F2430]/10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs text-[#555B6E]">
        <span>HeartSync AI · Student Wellbeing Companion</span>
        <span>Temporary browser session memory · Not a clinical service</span>
      </footer>
    </main>
  );
};
