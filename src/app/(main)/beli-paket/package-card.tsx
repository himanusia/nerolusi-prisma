import { Check } from "lucide-react";
import { Button } from "~/app/_components/ui/button";

interface PackageCardProps {
  title: string;
  description: string;
  price: string;
  features: string[];
  icon: React.ReactNode;
  disabled: boolean;
  onClick?: () => void;
  ctaLabel?: string;
}

export const PackageCard = ({
  title,
  description,
  price,
  features,
  icon,
  disabled,
  onClick,
  ctaLabel = "Beli Paket",
}: PackageCardProps) => {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-nero-line bg-white p-7">
      <span className="grid size-[52px] place-items-center rounded-[14px] bg-nero-tint2 text-nero-green">
        {icon}
      </span>
      <h2 className="mt-5 text-xl font-extrabold">{title}</h2>
      <p className="mt-1 min-h-[42px] text-sm text-nero-soft">{description}</p>
      <div className="tabular mb-5 mt-[18px] border-b border-nero-line pb-5 text-[32px] font-extrabold tracking-[-0.03em]">
        {price}
      </div>

      <h3 className="mb-2.5 text-sm font-bold">Fitur:</h3>
      <ul className="flex flex-1 flex-col gap-2.5">
        {features.map((feature, index) => (
          <li key={index} className="flex gap-2.5 text-sm text-nero-soft">
            <Check className="mt-px size-[18px] flex-none text-nero-green" />
            {feature}
          </li>
        ))}
      </ul>

      <Button
        variant="default"
        className="mt-7 h-[46px] w-full"
        disabled={disabled}
        onClick={onClick}
      >
        {ctaLabel}
      </Button>
    </article>
  );
};
