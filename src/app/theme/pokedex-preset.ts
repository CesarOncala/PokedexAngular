import { definePreset } from '@primeuix/themes';
import Material from '@primeuix/themes/material';

/**
 * PrimeNG design tokens that recreate the legacy `md-dark-deeppurple` theme the app was designed with
 * (PrimeNG <= 17 CSS themes no longer exist): Material Design, dark surfaces (#1e1e1e), purple
 * primary (#CE93D8), Roboto, 16px base and roomier paddings than the modern Material preset.
 * Structural tweaks that tokens cannot express live in `src/styles/primeng-overrides.css`.
 */
const TEXT = 'rgba(255, 255, 255, 0.87)';
const TEXT_MUTED = 'rgba(255, 255, 255, 0.6)';
const SURFACE = '#1e1e1e';
const HOVER = 'rgba(255, 255, 255, 0.04)';
const DIVIDER = 'rgba(255, 255, 255, 0.12)';
const FIELD_BORDER = 'rgba(255, 255, 255, 0.3)';
const HIGHLIGHT = 'rgba(206, 147, 216, 0.16)';

export const PokedexPreset = definePreset(Material, {
  semantic: {
    primary: {
      50: '{purple.50}',
      100: '{purple.100}',
      200: '{purple.200}',
      300: '{purple.300}',
      400: '{purple.400}',
      500: '{purple.500}',
      600: '{purple.600}',
      700: '{purple.700}',
      800: '{purple.800}',
      900: '{purple.900}',
      950: '{purple.950}',
    },
    colorScheme: {
      dark: {
        primary: {
          color: '{primary.200}',
          contrastColor: '#121212',
          hoverColor: '{primary.300}',
          activeColor: '{primary.400}',
        },
        highlight: {
          background: HIGHLIGHT,
          focusBackground: 'rgba(206, 147, 216, 0.24)',
          color: '{primary.200}',
          focusColor: '{primary.200}',
        },
        formField: {
          background: SURFACE,
          filledBackground: SURFACE,
          borderColor: FIELD_BORDER,
          hoverBorderColor: TEXT_MUTED,
          color: TEXT,
          placeholderColor: TEXT_MUTED,
          floatLabelColor: TEXT_MUTED,
          iconColor: TEXT_MUTED,
        },
        text: {
          color: TEXT,
          hoverColor: TEXT,
          mutedColor: TEXT_MUTED,
          hoverMutedColor: TEXT,
        },
        content: {
          background: SURFACE,
          hoverBackground: HOVER,
          borderColor: DIVIDER,
          color: '{text.color}',
          hoverColor: '{text.hover.color}',
        },
        overlay: {
          select: { background: SURFACE, borderColor: SURFACE, color: '{text.color}' },
          popover: { background: SURFACE, borderColor: SURFACE, color: '{text.color}' },
        },
        list: {
          option: {
            focusBackground: HOVER,
            selectedBackground: HIGHLIGHT,
            selectedColor: '{primary.200}',
          },
        },
        navigation: {
          item: { focusBackground: HOVER },
        },
      },
    },
    formField: {
      paddingX: '1rem',
      paddingY: '1rem',
    },
  },
  components: {
    card: {
      root: { borderRadius: '4px' },
      body: { padding: '1rem', gap: '0' },
      title: { fontSize: '1.5rem', fontWeight: '700' },
    },
    accordion: {
      header: {
        padding: '1.5rem',
        fontWeight: '400',
        toggleIcon: {
          color: '{text.color}',
          hoverColor: '{text.color}',
          activeColor: '{text.color}',
          activeHoverColor: '{text.color}',
        },
      },
      content: { padding: '1rem 1.5rem' },
    },
    paginator: {
      root: { gap: '0' },
      navButton: { width: '3rem', height: '3rem' },
    },
    select: {
      dropdown: { width: '2.375rem' },
    },
    tabs: {
      tablist: { background: 'transparent' },
      tab: {
        padding: '1rem 1.5rem',
        fontWeight: '500',
        color: '{text.muted.color}',
        hoverColor: '{text.color}',
        hoverBackground: 'rgba(206, 147, 216, 0.04)',
        gap: '0.5rem',
      },
    },
    carousel: {
      indicatorList: { padding: '1rem 1rem 1.5rem', gap: '0.5rem' },
      indicator: { width: '2rem', height: '0.5rem', borderRadius: '0' },
      colorScheme: {
        dark: {
          indicator: {
            background: FIELD_BORDER,
            hoverBackground: TEXT_MUTED,
            activeBackground: '#a5d6a7',
          },
        },
      },
    },
  },
});
