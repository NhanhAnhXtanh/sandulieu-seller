import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export type PeriodType = "month" | "quarter" | "year";

export interface PeriodValue {
  type: PeriodType;
  month: number;   // 1..12
  quarter: number; // 1..4
  year: number;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export function formatPeriod(p: PeriodValue): string {
  if (p.type === "month") return `${pad2(p.month)}/${p.year}`;
  if (p.type === "quarter") return `Q${p.quarter}/${p.year}`;
  return String(p.year);
}

export function defaultPeriod(): PeriodValue {
  const d = new Date();
  const m = d.getMonth() + 1;
  return { type: "month", month: m, quarter: Math.ceil(m / 3), year: d.getFullYear() };
}

interface Props {
  value: PeriodValue;
  onChange: (v: PeriodValue) => void;
  years?: number[];
  className?: string;
  triggerClassName?: string;
}

export function PeriodFilter({
  value, onChange,
  years = [2023, 2024, 2025, 2026],
  className = "flex items-center gap-2",
  triggerClassName = "h-10 text-base",
}: Props) {
  return (
    <div className={className}>
      <Select value={value.type} onValueChange={(v) => onChange({ ...value, type: v as PeriodType })}>
        <SelectTrigger className={`w-[130px] ${triggerClassName}`}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="month">Theo tháng</SelectItem>
          <SelectItem value="quarter">Theo quý</SelectItem>
          <SelectItem value="year">Theo năm</SelectItem>
        </SelectContent>
      </Select>

      {value.type === "month" && (
        <Select
          value={`${value.month}-${value.year}`}
          onValueChange={(v) => {
            const [m, y] = v.split("-").map(Number);
            onChange({ ...value, month: m, year: y, quarter: Math.ceil(m / 3) });
          }}
        >
          <SelectTrigger className={`w-[130px] ${triggerClassName}`}><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-72">
            {years.flatMap((y) =>
              Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <SelectItem key={`${m}-${y}`} value={`${m}-${y}`}>{pad2(m)}/{y}</SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      )}

      {value.type === "quarter" && (
        <Select
          value={`${value.quarter}-${value.year}`}
          onValueChange={(v) => {
            const [q, y] = v.split("-").map(Number);
            onChange({ ...value, quarter: q, year: y });
          }}
        >
          <SelectTrigger className={`w-[130px] ${triggerClassName}`}><SelectValue /></SelectTrigger>
          <SelectContent>
            {years.flatMap((y) => [1, 2, 3, 4].map((q) => (
              <SelectItem key={`${q}-${y}`} value={`${q}-${y}`}>Q{q}/{y}</SelectItem>
            )))}
          </SelectContent>
        </Select>
      )}

      {value.type === "year" && (
        <Select value={String(value.year)} onValueChange={(v) => onChange({ ...value, year: Number(v) })}>
          <SelectTrigger className={`w-[110px] ${triggerClassName}`}><SelectValue /></SelectTrigger>
          <SelectContent>
            {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
