export default function CountUp({ value, prefix = '$' }: { value: number; prefix?: string }) {
  return <span>{prefix}{value}</span>;
}
