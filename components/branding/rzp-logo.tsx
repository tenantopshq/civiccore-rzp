import Image from "next/image";

/** Rajshahi Zila Parishad emblem, shared by screens and printable reports. */
export default function RzpLogo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/branding/rzp-logo-clear.png"
      alt="Rajshahi Zila Parishad · রাজশাহী জেলা পরিষদ"
      width={200}
      height={225}
      loading="eager"
      unoptimized
      className={`block shrink-0 object-contain ${className}`}
    />
  );
}
