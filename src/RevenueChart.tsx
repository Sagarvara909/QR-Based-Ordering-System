import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'

const salesData = [
  { day: 'Mon', sales: 18600 },
  { day: 'Tue', sales: 21300 },
  { day: 'Wed', sales: 17800 },
  { day: 'Thu', sales: 24900 },
  { day: 'Fri', sales: 28200 },
  { day: 'Sat', sales: 35700 },
  { day: 'Sun', sales: 31900 },
]

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

export default function RevenueChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={salesData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64896d" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#64896d" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#eeeee8" vertical={false} />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: '#92948b' }}
          dy={10}
        />
        <Tooltip
          formatter={(value) => [money(Number(value)), 'Sales']}
          contentStyle={{ borderRadius: 10, border: '1px solid #e8e8df', fontSize: 12 }}
        />
        <Area
          type="monotone"
          dataKey="sales"
          stroke="#557b5d"
          strokeWidth={2.5}
          fill="url(#salesFill)"
          activeDot={{ r: 4, fill: '#557b5d' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
