/**
 * KrynnIcon — maps icon name strings (from tools.ts) to @phosphor-icons/react.
 *
 * PERFORMANCE: All icons use individual deep-path imports so Rollup tree-shakes
 * only the icons that are actually used. This avoids loading the full 1400+ icon
 * library (361 KB) by only bundling the ~90 icons referenced here.
 *
 * Import path format: @phosphor-icons/react/dist/csr/<IconName>
 * (resolves to the per-component ESM file via the package's exports map)
 */
import type { Icon, IconWeight } from "@phosphor-icons/react";

// ── File / Document ──────────────────────────────────────────
import { FilePdf }               from "@phosphor-icons/react/dist/csr/FilePdf";
import { FileText }              from "@phosphor-icons/react/dist/csr/FileText";
import { FileArrowDown }         from "@phosphor-icons/react/dist/csr/FileArrowDown";
import { FileArrowUp }           from "@phosphor-icons/react/dist/csr/FileArrowUp";
import { FilePlus }              from "@phosphor-icons/react/dist/csr/FilePlus";
import { FileCode }              from "@phosphor-icons/react/dist/csr/FileCode";
import { FileImage }             from "@phosphor-icons/react/dist/csr/FileImage";
import { Files }                 from "@phosphor-icons/react/dist/csr/Files";
import { FileMinus }             from "@phosphor-icons/react/dist/csr/FileMinus";

// ── Action ───────────────────────────────────────────────────
import { Scissors }              from "@phosphor-icons/react/dist/csr/Scissors";
import { ArrowsClockwise }       from "@phosphor-icons/react/dist/csr/ArrowsClockwise";
import { ArrowCounterClockwise } from "@phosphor-icons/react/dist/csr/ArrowCounterClockwise";
import { Trash }                 from "@phosphor-icons/react/dist/csr/Trash";
import { Lock }                  from "@phosphor-icons/react/dist/csr/Lock";
import { LockOpen }              from "@phosphor-icons/react/dist/csr/LockOpen";
import { LockSimple }            from "@phosphor-icons/react/dist/csr/LockSimple";
import { Wrench }                from "@phosphor-icons/react/dist/csr/Wrench";
import { Pen }                   from "@phosphor-icons/react/dist/csr/Pen";

// ── Table / Office ────────────────────────────────────────────
import { Table }                 from "@phosphor-icons/react/dist/csr/Table";
import { Presentation }          from "@phosphor-icons/react/dist/csr/Presentation";
import { Image }                 from "@phosphor-icons/react/dist/csr/Image";
import { Images }                from "@phosphor-icons/react/dist/csr/Images";
import { Scan }                  from "@phosphor-icons/react/dist/csr/Scan";

// ── Image editing ──────────────────────────────────────────────
import { ArrowsIn }              from "@phosphor-icons/react/dist/csr/ArrowsIn";
import { ArrowsOut }             from "@phosphor-icons/react/dist/csr/ArrowsOut";
import { Crop }                  from "@phosphor-icons/react/dist/csr/Crop";
import { FlipHorizontal }        from "@phosphor-icons/react/dist/csr/FlipHorizontal";
import { ArrowsLeftRight }       from "@phosphor-icons/react/dist/csr/ArrowsLeftRight";
import { Recycle }               from "@phosphor-icons/react/dist/csr/Recycle";
import { Eraser }                from "@phosphor-icons/react/dist/csr/Eraser";
import { Drop }                  from "@phosphor-icons/react/dist/csr/Drop";
import { Crosshair }             from "@phosphor-icons/react/dist/csr/Crosshair";
import { Eyedropper }            from "@phosphor-icons/react/dist/csr/Eyedropper";

// ── Text ──────────────────────────────────────────────────────
import { Hash }                  from "@phosphor-icons/react/dist/csr/Hash";
import { AlignLeft }             from "@phosphor-icons/react/dist/csr/AlignLeft";
import { TextT }                 from "@phosphor-icons/react/dist/csr/TextT";
import { ListDashes }            from "@phosphor-icons/react/dist/csr/ListDashes";
import { ArrowsDownUp }          from "@phosphor-icons/react/dist/csr/ArrowsDownUp";
import { ArrowsVertical }        from "@phosphor-icons/react/dist/csr/ArrowsVertical";
import { ListBullets }           from "@phosphor-icons/react/dist/csr/ListBullets";
import { Link as LinkIcon }          from "@phosphor-icons/react/dist/csr/Link";
import { Shuffle }               from "@phosphor-icons/react/dist/csr/Shuffle";
import { GitFork }               from "@phosphor-icons/react/dist/csr/GitFork";
import { Code }                  from "@phosphor-icons/react/dist/csr/Code";

// ── Dev ───────────────────────────────────────────────────────
import { Terminal }              from "@phosphor-icons/react/dist/csr/Terminal";
import { Key }                   from "@phosphor-icons/react/dist/csr/Key";
import { QrCode }                from "@phosphor-icons/react/dist/csr/QrCode";
import { Barcode }               from "@phosphor-icons/react/dist/csr/Barcode";
import { Database }              from "@phosphor-icons/react/dist/csr/Database";
import { Globe }                 from "@phosphor-icons/react/dist/csr/Globe";
import { BracketsCurly }         from "@phosphor-icons/react/dist/csr/BracketsCurly";
import { Ticket }                from "@phosphor-icons/react/dist/csr/Ticket";

// ── Design ────────────────────────────────────────────────────
import { Palette }               from "@phosphor-icons/react/dist/csr/Palette";
import { PaintBucket }           from "@phosphor-icons/react/dist/csr/PaintBucket";
import { SquaresFour }           from "@phosphor-icons/react/dist/csr/SquaresFour";
import { Rainbow }               from "@phosphor-icons/react/dist/csr/Rainbow";
import { Waves }                 from "@phosphor-icons/react/dist/csr/Waves";
import { Play }                  from "@phosphor-icons/react/dist/csr/Play";
import { PaintBrush }            from "@phosphor-icons/react/dist/csr/PaintBrush";

// ── Calculator ───────────────────────────────────────────────
import { Calculator }            from "@phosphor-icons/react/dist/csr/Calculator";
import { Heart }                 from "@phosphor-icons/react/dist/csr/Heart";
import { CalendarBlank }         from "@phosphor-icons/react/dist/csr/CalendarBlank";
import { Percent }               from "@phosphor-icons/react/dist/csr/Percent";
import { Money }                 from "@phosphor-icons/react/dist/csr/Money";
import { Scales }                from "@phosphor-icons/react/dist/csr/Scales";
import { Thermometer }           from "@phosphor-icons/react/dist/csr/Thermometer";
import { Tag }                   from "@phosphor-icons/react/dist/csr/Tag";
import { Receipt }               from "@phosphor-icons/react/dist/csr/Receipt";
import { TrendUp }               from "@phosphor-icons/react/dist/csr/TrendUp";
import { Bank }                  from "@phosphor-icons/react/dist/csr/Bank";

// ── Security ─────────────────────────────────────────────────
import { Shield }                from "@phosphor-icons/react/dist/csr/Shield";
import { Password }              from "@phosphor-icons/react/dist/csr/Password";
import { Fingerprint }           from "@phosphor-icons/react/dist/csr/Fingerprint";
import { Siren }                 from "@phosphor-icons/react/dist/csr/Siren";

// ── Misc ─────────────────────────────────────────────────────
import { DiceFive }              from "@phosphor-icons/react/dist/csr/DiceFive";
import { Coin }                  from "@phosphor-icons/react/dist/csr/Coin";

// ── Social Media ─────────────────────────────────────────────
import { ShareNetwork }          from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { TextAa }                from "@phosphor-icons/react/dist/csr/TextAa";

// ── AI Writing ───────────────────────────────────────────────
import { BookOpen }              from "@phosphor-icons/react/dist/csr/BookOpen";
import { Article }               from "@phosphor-icons/react/dist/csr/Article";
import { Question }              from "@phosphor-icons/react/dist/csr/Question";
import { Lightbulb }             from "@phosphor-icons/react/dist/csr/Lightbulb";
import { Smiley }                from "@phosphor-icons/react/dist/csr/Smiley";
import { Camera }                from "@phosphor-icons/react/dist/csr/Camera";

// ── Navigation & UI ──────────────────────────────────────────
import { House }                 from "@phosphor-icons/react/dist/csr/House";
import { MagnifyingGlass }       from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { Sun }                   from "@phosphor-icons/react/dist/csr/Sun";
import { Moon }                  from "@phosphor-icons/react/dist/csr/Moon";
import { List }                  from "@phosphor-icons/react/dist/csr/List";
import { Lightning }             from "@phosphor-icons/react/dist/csr/Lightning";
import { Star }                  from "@phosphor-icons/react/dist/csr/Star";
import { CheckCircle }           from "@phosphor-icons/react/dist/csr/CheckCircle";
import { CaretDown }             from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretRight }            from "@phosphor-icons/react/dist/csr/CaretRight";
import { DeviceMobile }          from "@phosphor-icons/react/dist/csr/DeviceMobile";
import { X }                     from "@phosphor-icons/react/dist/csr/X";
import { Warning }               from "@phosphor-icons/react/dist/csr/Warning";
import { Info }                  from "@phosphor-icons/react/dist/csr/Info";
import { Sparkle }               from "@phosphor-icons/react/dist/csr/Sparkle";
import { ArrowRight }            from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Download }              from "@phosphor-icons/react/dist/csr/Download";
import { UploadSimple }          from "@phosphor-icons/react/dist/csr/UploadSimple";
import { Upload }                from "@phosphor-icons/react/dist/csr/Upload";
import { Gear }                  from "@phosphor-icons/react/dist/csr/Gear";
import { Quotes }                from "@phosphor-icons/react/dist/csr/Quotes";
import { Envelope }              from "@phosphor-icons/react/dist/csr/Envelope";
import { ChatCenteredText }      from "@phosphor-icons/react/dist/csr/ChatCenteredText";
import { Bug }                   from "@phosphor-icons/react/dist/csr/Bug";

export type { IconWeight };

interface KrynnIconProps {
  name: string;
  size?: number;
  weight?: IconWeight;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Maps tools.ts icon name strings → verified Phosphor components */
const ICON_MAP: Record<string, Icon> = {
  // ── PDF Tools ────────────────────────────────────────────────
  FilePdf,
  FileText,
  FileDown:    FileArrowDown,
  FileType:    FileArrowUp,
  FilePlus,
  Merge:       Files,
  Scissors,
  RotateCw:    ArrowsClockwise,
  RotateCcw:   ArrowCounterClockwise,
  Trash2:      Trash,
  Shield,
  Unlock:      LockOpen,
  Lock:        LockSimple,
  Image,
  FileImage,
  Table,
  Presentation,
  Images,
  ScanText:    Scan,
  Wrench,
  Pen,

  // ── Image Tools ──────────────────────────────────────────────
  Minimize2:       ArrowsIn,
  Maximize2:       ArrowsOut,
  Crop,
  FlipHorizontal,
  ArrowRightLeft:  ArrowsLeftRight,
  RefreshCw:       Recycle,
  Eraser,
  Circle:          Drop,
  Focus:           Crosshair,
  Droplets:        Drop,
  Type:            TextT,
  Pipette:         Eyedropper,
  SvgToImg:        Image,

  // ── Text Tools ───────────────────────────────────────────────
  Hash,
  Alphabet:        TextT,
  CaseSensitive:   TextT,
  ListMinus:       ListDashes,
  ArrowUpDown:     ArrowsDownUp,
  Space:           ArrowsVertical,
  ListOrdered:     ListBullets,
  LinkIcon,
  AlignLeft,
  Shuffle,
  GitCompare:      GitFork,
  Code,
  CodeXml:         Code,
  FileTextOutline: FileText,
  Eye:             Scan,

  // ── Developer Tools ──────────────────────────────────────────
  FileCode,
  Globe,
  Database,
  Terminal,
  Key,
  QrCode,
  Barcode,
  Bug:             Terminal,
  History:         ArrowCounterClockwise,
  Braces:          BracketsCurly,
  JsonFormat:      BracketsCurly,
  JsonValid:       CheckCircle,
  JsonToCsv:       Table,
  CsvToJson:       BracketsCurly,
  XmlFormat:       FileCode,
  Base64:          Lock,
  UrlCode:         Globe,
  Regex:           Terminal,
  Uuid:            Fingerprint,
  Hash2:           Key,
  Jwt:             Ticket,
  Ticket,
  SqlFormat:       Database,
  CssMin:          FileMinus,
  FileMinus,
  Minimize:        FileMinus,

  // ── Web Design ───────────────────────────────────────────────
  Palette,
  PaintBucket,
  Gradient:        Rainbow,
  SquaresFour,
  Eyedropper,
  Rainbow,
  Waves,
  Play,
  PaintBrush,
  Paintbrush:      PaintBrush,

  // ── Calculators ──────────────────────────────────────────────
  Calculator,
  Heart,
  Calendar:        CalendarBlank,
  CalendarBlank,
  Percent,
  Money,
  Scales,
  Thermometer,
  CurrencyDollar:  Money,
  Tag,
  Receipt,
  TrendUp,
  TrendingUp:      TrendUp,
  Bank,
  Landmark:        Bank,
  DollarSign:      Money,

  // ── Security ─────────────────────────────────────────────────
  Password,
  Fingerprint,
  Siren,

  // ── Misc ─────────────────────────────────────────────────────
  Dice:            DiceFive,
  Link:            LinkIcon,
  Coin,
  Sparkles:        Sparkle,
  SortAscending:   ArrowsDownUp,
  TextAlignLeft:   AlignLeft,

  // ── Social Media ──────────────────────────────────────────────
  ShareNetwork,
  TextAa,

  // ── AI Writing ────────────────────────────────────────────────
  BookOpen,
  Article,
  Question,
  Lightbulb,
  ListDashes,
  Smiley,
  Camera,

  // ── Navigation ───────────────────────────────────────────────
  House,
  Search:          MagnifyingGlass,
  MagnifyingGlass,
  Sun,
  Moon,
  Menu:            List,
  GridFour:        SquaresFour,
  X,
  CaretDown,
  CaretRight,
  Lightning,
  Star,
  CheckCircle,
  DeviceMobile,
  Warning,
  Info,
  Sparkle,
  ArrowRight,
  Download,
  UploadSimple,
  Upload,

  // ── Aliases for tools.ts icon names ──────────────────────────
  FileText2:   FileText,
  ImageIcon:   Image,
  Lock2:       LockSimple,

  // ── PencilSimple alias ───────────────────────────────────────
  PencilSimple: Pen,
};

export default function KrynnIcon({ name, size = 22, weight = "duotone", color, className, style }: KrynnIconProps) {
  const IconComp = ICON_MAP[name] ?? Lightning;
  return <IconComp size={size} weight={weight} color={color} className={className} style={style} />;
}

/* Re-export commonly used icons for direct use in Header/Footer/page components.
 * Importing from here (not from "@phosphor-icons/react" barrel) keeps icon
 * imports as a single tree-shakeable source of truth across the app. */
export {
  House, MagnifyingGlass, Sun, Moon, List,
  Lightning, Star, CheckCircle, CaretDown, CaretRight,
  DeviceMobile, X, LockSimple, Lock, Warning, Info,
  ArrowCounterClockwise, Sparkle, ArrowRight, Download, UploadSimple,
  Upload, Gear, TrendUp, SquaresFour as GridFour,
  Shield, CheckCircle as CheckCircleIcon, DeviceMobile as DeviceMobileIcon,
  Star as StarIcon, Quotes, Envelope, ChatCenteredText, Bug,
};
