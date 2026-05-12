import { Cloud, CloudFog, CloudRain, CloudSnow, CloudSun, Sun, Zap } from "lucide-react";
import type { WeatherCondition } from "@/lib/weather/types";

export function WeatherIcon({ condition, className = "h-5 w-5" }: { condition: WeatherCondition; className?: string }) {
  if (condition === "sunny") return <Sun className={className} style={{ color: "var(--sun)" }} />;
  if (condition === "rain") return <CloudRain className={className} style={{ color: "var(--rain)" }} />;
  if (condition === "storm") return <Zap className={className} style={{ color: "#ffd166" }} />;
  if (condition === "snow") return <CloudSnow className={className} />;
  if (condition === "fog") return <CloudFog className={className} />;
  return <Cloud className={className} />;
}
