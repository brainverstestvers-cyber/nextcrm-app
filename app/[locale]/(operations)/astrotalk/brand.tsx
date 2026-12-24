import Image from "next/image";

export function Brand() {
  return <div className="at-brand">
    <Image src="/astrotalk-mini-logo.webp" width={38} height={37} style={{height:"auto"}} alt="" unoptimized />
    Astrotalk <span>CRM</span>
  </div>;
}
