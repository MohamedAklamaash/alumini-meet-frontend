import Combobox from "@/components/shared/Combobox";

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  allLabel?: string;
}

export default function FilterSelect({ label, value, onChange, options, allLabel = "All" }: FilterSelectProps) {
  return (
    <Combobox
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      allLabel={allLabel || undefined}
      searchable={options.length > 4}
      placeholder={allLabel || "Select"}
    />
  );
}
