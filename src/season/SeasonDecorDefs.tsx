/**
 * SeasonDecorDefs — global SVG symbol definitions, mounted once in App.tsx.
 * Every decoration in SeasonDecor references these via <use href="#sd-...">.
 * Symbols use currentColor (inherits from <use> color style).
 * viewBox: 0 0 24 24
 */
export const SeasonDecorDefs = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    width={0}
    height={0}
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      {/* Hujan: raindrop */}
      <symbol id="sd-hujan-drop" viewBox="0 0 24 24">
        <path
          d="M12 3 C12 3 20.5 12.5 20.5 18.5 C20.5 23.3 16.8 27 12 27 C7.2 27 3.5 23.3 3.5 18.5 C3.5 12.5 12 3 12 3 Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M10 16.5 C10 18.5 11 19.5 13 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
      </symbol>

      {/* Hujan: puddle ripple */}
      <symbol id="sd-hujan-puddle" viewBox="0 0 24 24">
        <ellipse
          cx="12"
          cy="12"
          rx="10.5"
          ry="4.8"
          fill="currentColor"
          fillOpacity="0.15"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="6.5"
          ry="2.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="2.2"
          ry="1"
          fill="currentColor"
          fillOpacity="0.45"
        />
      </symbol>

      {/* Hujan: bead drop (small rounded bead) */}
      <symbol id="sd-hujan-bead" viewBox="0 0 24 24">
        <path
          d="M12 6 C7.586 6 4 9.586 4 13 C4 16.414 7.586 20 12 20 C16.414 20 20 16.414 20 13 C20 9.586 16.414 6 12 6 Z"
          fill="currentColor"
          fillOpacity="0.26"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M12 6 C14.761 6 17 8.239 17 11 C17 13.761 14.761 16 12 16 C9.239 16 7 13.761 7 11 C7 8.239 9.239 6 12 6 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
      </symbol>

      {/* Hujan: hanging drop (teardrop hanging from top edge) */}
      <symbol id="sd-hujan-hanging" viewBox="0 0 24 24">
        <path
          d="M12 6 C8 6 6 9 6 13 C6 17 8 21 12 21 C16 21 18 17 18 13 C18 9 16 6 12 6 Z"
          fill="currentColor"
          fillOpacity="0.24"
          stroke="currentColor"
          strokeWidth="1"
        />
        <line x1="12" y1="5" x2="12" y2="6" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.5" />
      </symbol>

      {/* Hujan: streak (slanted rain line) */}
      <symbol id="sd-hujan-streak" viewBox="0 0 24 24">
        <line
          x1="10"
          y1="4"
          x2="14"
          y2="20"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeOpacity="0.35"
        />
        <line
          x1="11"
          y1="5"
          x2="13"
          y2="19"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </symbol>

      {/* Gugur: momiji maple leaf */}
      <symbol id="sd-gugur-momiji" viewBox="0 0 24 24">
        <path
          d="M12 2 L14.8 8.8 L22 7.5 L16.8 14 L22.5 16 L15 16.5 L16.5 22 L12 18.5 L7.5 22 L9 16.5 L1.5 16 L7.2 14 L2 7.5 L9.2 8.8 Z M12 18.5 L12 24.5"
          fill="currentColor"
          fillOpacity="0.32"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </symbol>

      {/* Gugur: ginkgo fan leaf */}
      <symbol id="sd-gugur-ginkgo" viewBox="0 0 24 24">
        <path
          d="M12 22.5 C5 22.5 2 17 2 11.5 C5.5 13.5 9.5 14.5 12 15.5 C14.5 14.5 18.5 13.5 22 11.5 C22 17 19 22.5 12 22.5 Z M12 15.5 L12 24"
          fill="currentColor"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <g fill="none" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.5" strokeLinecap="round">
          <path d="M12 15.5 L12 11" />
          <path d="M12 15.5 L9 11" />
          <path d="M12 15.5 L15 11" />
        </g>
      </symbol>

      {/* Semi: sakura blossom (5 petals) */}
      <symbol id="sd-semi-sakura" viewBox="0 0 24 24">
        <g fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
          <path d="M12 12 C10 8.8 10.5 4.5 12 2.5 C13.5 4.5 14 8.8 12 12 Z" transform="rotate(0 12 12)" />
          <path d="M12 12 C10 8.8 10.5 4.5 12 2.5 C13.5 4.5 14 8.8 12 12 Z" transform="rotate(72 12 12)" />
          <path d="M12 12 C10 8.8 10.5 4.5 12 2.5 C13.5 4.5 14 8.8 12 12 Z" transform="rotate(144 12 12)" />
          <path d="M12 12 C10 8.8 10.5 4.5 12 2.5 C13.5 4.5 14 8.8 12 12 Z" transform="rotate(216 12 12)" />
          <path d="M12 12 C10 8.8 10.5 4.5 12 2.5 C13.5 4.5 14 8.8 12 12 Z" transform="rotate(288 12 12)" />
        </g>
        <circle cx="12" cy="12" r="2.1" fill="currentColor" fillOpacity="0.55" />
      </symbol>

      {/* Semi: loose sakura petal */}
      <symbol id="sd-semi-petal" viewBox="0 0 24 24">
        <path
          d="M12 3 C18.5 9.5 18.5 17.5 12 21 C5.5 17.5 5.5 9.5 12 3 Z"
          fill="currentColor"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M12 3 L12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      </symbol>

      {/* Salju: snowflake crystal */}
      <symbol id="sd-salju-crystal" viewBox="0 0 24 24">
        <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none">
          <path d="M12 2 L12 22 M2 12 L22 12 M4.9 4.9 L19.1 19.1 M19.1 4.9 L4.9 19.1" />
          <path
            d="M9.5 4.8 L12 7.8 L14.5 4.8 M9.5 19.2 L12 16.2 L14.5 19.2 M4.8 9.5 L7.8 12 L4.8 14.5 M19.2 9.5 L16.2 12 L19.2 14.5"
            strokeWidth="0.9"
          />
        </g>
        <circle cx="12" cy="12" r="2" fill="currentColor" fillOpacity="0.5" />
      </symbol>

      {/* Salju: soft flake star */}
      <symbol id="sd-salju-flake" viewBox="0 0 24 24">
        <path
          d="M12 4.5 L14.5 9 L20.5 12 L14.5 15 L12 19.5 L9.5 15 L3.5 12 L9.5 9 Z"
          fill="currentColor"
          fillOpacity="0.33"
          stroke="currentColor"
          strokeWidth="0.9"
        />
      </symbol>

      {/* Panas: sun with rays */}
      <symbol id="sd-panas-sun" viewBox="0 0 24 24">
        <circle
          cx="12"
          cy="12"
          r="5.8"
          fill="currentColor"
          fillOpacity="0.35"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none">
          <path d="M12 1.5 L12 4.5 M12 19.5 L12 22.5 M1.5 12 L4.5 12 M19.5 12 L22.5 12 M4.8 4.8 L6.8 6.8 M17.2 17.2 L19.2 19.2 M19.2 4.8 L17.2 6.8 M6.8 17.2 L4.8 19.2" />
        </g>
      </symbol>

      {/* Panas: tropical leaf */}
      <symbol id="sd-panas-tleaf" viewBox="0 0 24 24">
        <path
          d="M12 2 C19 5.5 23 13 21 19.5 C15 19.5 8 16.5 4.5 10 C7.5 6 10 3.5 12 2 Z"
          fill="currentColor"
          fillOpacity="0.26"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 11 C10 14.5 15 17 18.5 19"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />
      </symbol>

      {/* Panas: furin wind chime */}
      <symbol id="sd-panas-furin" viewBox="0 0 24 24">
        <line x1="12" y1="1" x2="12" y2="5" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.55" strokeLinecap="round" />
        <path
          d="M6.5 8 C6.5 5.2 9 3.8 12 3.8 C15 3.8 17.5 5.2 17.5 8 C17.5 10.8 15.8 13 12 13 C8.2 13 7 10.8 7 8 Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path d="M7.5 9.5 C9 11 15 11 16.5 9.5" fill="none" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.45" strokeLinecap="round" />
        <line x1="12" y1="13" x2="12" y2="17" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" strokeLinecap="round" />
        <path d="M9 17.5 L15 17.5 L14.5 21.5 L9.5 21.5 Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
      </symbol>
    </defs>
  </svg>
);