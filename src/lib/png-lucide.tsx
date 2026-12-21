import { forwardRef } from "react";
import type { ComponentType } from "react";
import { PngIcon } from "@/components/brand/PngIcon";
import type { PngIconName, PngIconProps } from "@/components/brand/PngIcon";

/**
 * واجهة توافقية لاسم الحزمة lucide-react.
 * أسماء الاستيراد في المكوّنات تظل كما هي، لكن كل أيقونة تُعرض الآن من ملف
 * PNG محلي داخل public/icons/lucide بدل SVG inline.
 */

type CompatibleIconProps = Omit<PngIconProps, "name"> & {
  absoluteStrokeWidth?: boolean;
};

function makePngIcon(name: PngIconName): ComponentType<CompatibleIconProps> {
  const Icon = forwardRef<HTMLSpanElement, CompatibleIconProps>(function LucidePngIcon(
    { absoluteStrokeWidth: _absoluteStrokeWidth, ...props },
    ref,
  ) {
    return <PngIcon ref={ref} name={name} {...props} />;
  });
  Icon.displayName = `${name}Png`;
  return Icon;
}

export const ArrowLeft = makePngIcon("ArrowLeft");
export const BadgeCheck = makePngIcon("BadgeCheck");
export const Bell = makePngIcon("Bell");
export const Bookmark = makePngIcon("Bookmark");
export const BookOpen = makePngIcon("BookOpen");
export const Check = makePngIcon("Check");
export const CheckCircle2 = makePngIcon("CheckCircle2");
export const CircleCheck = makePngIcon("CircleCheck");
export const CircleHelp = makePngIcon("CircleHelp");
export const Clock = makePngIcon("Clock");
export const ChevronDown = makePngIcon("ChevronDown");
export const Compass = makePngIcon("Compass");
export const ExternalLink = makePngIcon("ExternalLink");
export const Eye = makePngIcon("Eye");
export const EyeOff = makePngIcon("EyeOff");
export const Filter = makePngIcon("Filter");
export const Flame = makePngIcon("Flame");
export const GraduationCap = makePngIcon("GraduationCap");
export const HandHeart = makePngIcon("HandHeart");
export const Heart = makePngIcon("Heart");
export const Layers = makePngIcon("Layers");
export const Lightbulb = makePngIcon("Lightbulb");
export const Link2 = makePngIcon("Link2");
export const Lock = makePngIcon("Lock");
export const LogOut = makePngIcon("LogOut");
export const Mail = makePngIcon("Mail");
export const MapPin = makePngIcon("MapPin");
export const Medal = makePngIcon("Medal");
export const Megaphone = makePngIcon("Megaphone");
export const Menu = makePngIcon("Menu");
export const MessageCircle = makePngIcon("MessageCircle");
export const NotebookPen = makePngIcon("NotebookPen");
export const PartyPopper = makePngIcon("PartyPopper");
export const PenLine = makePngIcon("PenLine");
export const Phone = makePngIcon("Phone");
export const Play = makePngIcon("Play");
export const PlayCircle = makePngIcon("PlayCircle");
export const Plus = makePngIcon("Plus");
export const Quote = makePngIcon("Quote");
export const Rocket = makePngIcon("Rocket");
export const Search = makePngIcon("Search");
export const Send = makePngIcon("Send");
export const Shield = makePngIcon("Shield");
export const Sparkles = makePngIcon("Sparkles");
export const Star = makePngIcon("Star");
export const Target = makePngIcon("Target");
export const ThumbsUp = makePngIcon("ThumbsUp");
export const Timer = makePngIcon("Timer");
export const Trash2 = makePngIcon("Trash2");
export const TrendingUp = makePngIcon("TrendingUp");
export const Trophy = makePngIcon("Trophy");
export const User = makePngIcon("User");
export const Users = makePngIcon("Users");
export const Video = makePngIcon("Video");
export const X = makePngIcon("X");
export const Zap = makePngIcon("Zap");
export const Globe = makePngIcon("Globe");
export const House = makePngIcon("House");
export const UserRound = makePngIcon("UserRound");
export const ShieldCheck = makePngIcon("ShieldCheck");
export const CircleX = makePngIcon("CircleX");
export const TriangleAlert = makePngIcon("TriangleAlert");
export const Info = makePngIcon("Info");
export const Download = makePngIcon("Download");
export const RefreshCw = makePngIcon("RefreshCw");
export const Gamepad2 = makePngIcon("Gamepad2");
export const Volume2 = makePngIcon("Volume2");
export const VolumeX = makePngIcon("VolumeX");
export const Pause = makePngIcon("Pause");
export const WifiOff = makePngIcon("WifiOff");
export const Wifi = makePngIcon("Wifi");

export type LucideIcon = ComponentType<CompatibleIconProps>;
