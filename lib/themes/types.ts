/**
 * A template is just a token object. Adding a template = adding one file in lib/themes
 * and listing it in lib/themes/index.ts. Custom user themes can be loaded as JSON of the same shape.
 *
 * layout
 *   'stack' - one column, header on top (most templates)
 *   'menu'  - banner on top, message on the left and an "address side" on the right (Postcard)
 * header (the header ornament style inside the layout)
 *   plain | boxed | centered | letter | film | receipt | banner
 */
export type FieldDef = {
  id: string;
  label: string;
  type: 'text' | 'select' | 'check' | 'area';
  ph?: string;
  opts?: string[];
  stars?: boolean;
  max?: number;
  sample?: string;
};

export type Theme = {
  id: string;
  name: string;
  desc: string;
  layout: 'stack' | 'menu';
  header: 'plain' | 'boxed' | 'centered' | 'letter' | 'film' | 'receipt' | 'banner';
  colors: {
    outer: string; // email canvas
    paper: string; // card
    ink: string;
    muted: string;
    accent: string;
    onAccent: string;
    line: string;
    soft: string; // pill background
    pillInk: string;
    heading?: string; // defaults to ink
    star?: string; // empty-star colour
  };
  fonts: { body: string; ui: string; head: string }; // web-safe stacks only
  border: string;
  radius: string;
  pillBorder: string;
  dash: 'solid' | 'dashed' | 'dotted';
  size: number;
  lineHeight: number;
  pad: number;
  upperHeading?: boolean;
  photoFrame: string; // inline css for the photo wrapper
  paperStyle?: 'polaroid-clip' | 'polaroid-tape';
  sigAlign: 'left' | 'center' | 'right';
  sigWidth: number;
  /** Small label above the header, e.g. "FIELD NOTES". Optional. */
  kicker?: string;
  ornaments?: {
    footer?: string; // e.g. "— 30 —"
    footerStyle?: 'center' | 'receipt';
    salutation?: string; // e.g. "Dear me,"
    defaultClosing?: string; // used when the user leaves the closing empty
    defaultName?: string;
    quoteBar?: string; // colour of quote bar, defaults to accent
  };
  placeholder: string;
  fields: FieldDef[];
  titleField?: string;
};

export const SERIF = "Georgia,'Times New Roman',serif";
export const SANS = 'Arial,Helvetica,sans-serif';
export const HELV = "'Helvetica Neue',Helvetica,Arial,sans-serif";
export const MONO = "'Courier New',Courier,monospace";
export const TREB = "'Trebuchet MS',Verdana,sans-serif";
