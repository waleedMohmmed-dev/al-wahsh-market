import { Home, Layers, MousePointerClick, Truck } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeading } from "@/components/shared/section-heading";

const FEATURES = [
  {
    icon: Home,
    title: "كل احتياجات البيت في مكان واحد",
    description:
      "من المواد الغذائية والألبان إلى المنظفات والعناية الشخصية في تجربة تسوق متكاملة.",
  },
  {
    icon: Layers,
    title: "منتجات متنوعة",
    description:
      "تشكيلة واسعة من الأصناف الأساسية والمنتجات اليومية المرتبة حسب الأقسام.",
  },
  {
    icon: MousePointerClick,
    title: "سهولة الطلب",
    description:
      "تصفح المنتجات، أضف للسلة، وأرسل طلبك مباشرة عبر واتساب في خطوات بسيطة.",
  },
  {
    icon: Truck,
    title: "اطلب وهنوصلك لحد باب البيت",
    description:
      "خدمة طلب مريحة وسريعة لتصلك مشترياتك حتى باب منزلك بكل سهولة.",
  },
] as const;

export function WhyChooseUs() {
  return (
    <section className="py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="ليه تختار أسواق الوحش؟"
          subtitle="نحرص على تقديم تجربة تسوق مريحة تلبي احتياجات أسرتك"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col rounded-2xl border border-brand-border bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-brand-purple-soft text-brand-purple">
                  <Icon className="size-6" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-base font-bold text-brand-text">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-brand-text-secondary">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
