---
name: Quanticle
colors:
  surface: '#121410'
  surface-dim: '#121410'
  surface-bright: '#373a35'
  surface-container-lowest: '#0c0f0b'
  surface-container-low: '#1a1c18'
  surface-container: '#1e201c'
  surface-container-high: '#282b26'
  surface-container-highest: '#333531'
  on-surface: '#e2e3dc'
  on-surface-variant: '#c2c7c7'
  inverse-surface: '#e2e3dc'
  inverse-on-surface: '#2f312d'
  outline: '#8c9292'
  outline-variant: '#424848'
  surface-tint: '#bbc9ca'
  primary: '#bbc9ca'
  on-primary: '#263334'
  primary-container: '#222f30'
  on-primary-container: '#899798'
  inverse-primary: '#536162'
  secondary: '#a2d1b2'
  on-secondary: '#093822'
  secondary-container: '#244f37'
  on-secondary-container: '#91c0a1'
  tertiary: '#b0ceb3'
  on-tertiary: '#1c3623'
  tertiary-container: '#18321f'
  on-tertiary-container: '#7e9b82'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d7e5e6'
  primary-fixed-dim: '#bbc9ca'
  on-primary-fixed: '#111e1f'
  on-primary-fixed-variant: '#3c494a'
  secondary-fixed: '#beeecd'
  secondary-fixed-dim: '#a2d1b2'
  on-secondary-fixed: '#002111'
  on-secondary-fixed-variant: '#244f37'
  tertiary-fixed: '#cbeace'
  tertiary-fixed-dim: '#b0ceb3'
  on-tertiary-fixed: '#06200f'
  on-tertiary-fixed-variant: '#324d38'
  background: '#121410'
  on-background: '#e2e3dc'
  surface-variant: '#333531'
typography:
  headline-xl:
    fontFamily: spaceGrotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: spaceGrotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-md:
    fontFamily: spaceGrotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin: 32px
---

## Brand & Style

The design system embodies a "Digital Ether" aesthetic—a sophisticated blend of high-end glassmorphism and precision engineering. It is designed for a target audience of tech-forward innovators who value clarity, depth, and a futuristic outlook. 

The visual narrative is built on the interplay between light and transparency. By utilizing frosted surfaces and multi-layered depth, the system evokes a sense of infinite space and computational power. The style is primarily **Glassmorphism** infused with **Minimalism**, ensuring that while the interface is visually rich, the utility remains unencumbered. Every element should feel like a polished lens through which data and interaction are viewed.

## Colors

The palette is rooted in deep, atmospheric teals that provide a stable, professional foundation. The primary color serves as the core "void" or dark background, while the secondary and tertiary colors act as luminous accents and surface tints.

- **Primary (#222F30):** The base atmosphere. Used for deep backgrounds and structural anchoring.
- **Secondary (#548065):** Used for interactive states and mid-ground elements.
- **Tertiary (#C9E8CC):** A vibrant mint used for highlights, successes, and high-visibility calls to action.
- **Neutral (#E6E7E0):** The primary source for typography and subtle UI borders to ensure high legibility against dark, blurred backgrounds.

Gradients should transition smoothly from the primary deep teal into softer secondary tones to simulate natural light dispersion within glass.

## Typography

This system utilizes two distinct sans-serif families to balance technical precision with modern readability. 

**Space Grotesk** is the headline face, chosen for its geometric and slightly futuristic quirks that align with the cutting-edge brand identity. It should be used for large displays and section headers where personality is paramount.

**Manrope** serves as the workhorse for body text and functional labels. Its clean, balanced proportions ensure that even when placed over complex, blurred backgrounds, the information remains highly legible and professional. 

Maintain generous line heights for body copy to preserve the "airy" feel of the glassy aesthetic.

## Layout & Spacing

The design system employs a **fluid grid** model to ensure adaptability across high-resolution displays. A standard 12-column grid is used for desktop layouts, with a 24px gutter to allow the "glassy" containers enough breathing room to display their background blurs without feeling cluttered.

Spacing follows an 8px rhythmic scale. Margins are intentionally wide to emphasize a premium, editorial feel. Content should be grouped in floating modules rather than edge-to-edge blocks, reinforcing the concept of elements suspended in a digital environment.

## Elevation & Depth

Depth is the defining characteristic of this system. Rather than traditional drop shadows, elevation is communicated through **Glassmorphism** and light refraction:

1.  **Backdrop Blur:** Surfaces should utilize a 16px to 32px backdrop-blur to soften the content behind them.
2.  **Surface Transparency:** Containers use a semi-transparent fill (typically white or the secondary color at 5%–15% opacity).
3.  **Ghost Borders:** Every elevated element must have a 1px solid border. This border should be a light gradient (top-left to bottom-right) at low opacity (20%-30%) to simulate the edge of a glass pane catching light.
4.  **Ambient Glow:** For high-priority elements, a soft, diffused outer glow using the tertiary color (#C9E8CC) can be used instead of a shadow to suggest a self-illuminating "smart" surface.

## Shapes

The shape language is consistently **Rounded**. A 0.5rem (8px) base radius is applied to standard components like input fields and small cards, while larger containers utilize the `rounded-xl` (1.5rem) setting to feel more organic and approachable.

Avoid sharp 0px corners, as they break the liquid, light-refracting illusion of the glass style. Circles are reserved for avatars and specific iconography status indicators to provide a soft contrast to the structured grid.

## Components

### Buttons
Primary buttons should use a solid-to-translucent gradient of the secondary and tertiary colors. Secondary buttons should be "ghost" style: a transparent fill with a 1px glass border and a subtle backdrop blur.

### Cards
Cards are the primary vehicle for the glassy style. They must include a `backdrop-filter: blur()`, a subtle inner glow on the top edge, and a semi-transparent border. Content inside cards should be padded generously (24px+).

### Input Fields
Inputs should be dark and recessed, using a higher opacity version of the primary color with a subtle 1px border that brightens when focused. Placeholder text should use the neutral color at 50% opacity.

### Chips & Badges
Chips should appear as "micro-glass" elements—highly rounded (pill-shaped) with a very subtle background tint and high-contrast labels.

### Interactive States
Hovering over any glassy element should result in a "specular highlight"—a slight increase in border opacity and a subtle brightening of the background fill to simulate a light source moving over the surface.