import ShopOnboarding from "@/components/ui/cue-pixel-perfect-shop-onboarding";

export default function Demo() {
  return <main style={{ minHeight: "100svh", padding: "clamp(24px, 8vh, 90px) 16px", background: "#f0f0f0" }}>
    <ShopOnboarding loadFont={false} />
  </main>;
}
