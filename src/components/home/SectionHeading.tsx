type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
};

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span
        className={`text-sm font-semibold uppercase tracking-widest ${
          light ? "text-lime-300" : "text-green-700"
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`mt-2 text-3xl font-bold sm:text-4xl ${
          light ? "text-white" : "text-gray-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 ${light ? "text-green-100" : "text-gray-600"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}