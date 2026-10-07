"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  XAxis,
} from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "~/ui/chart";

const monthlyData = [
  { desktop: 186, mobile: 80, month: "January" },
  { desktop: 305, mobile: 200, month: "February" },
  { desktop: 237, mobile: 120, month: "March" },
  { desktop: 73, mobile: 190, month: "April" },
  { desktop: 209, mobile: 130, month: "May" },
  { desktop: 214, mobile: 140, month: "June" },
];

const dualConfig = {
  desktop: { color: "var(--chart-1)", label: "Desktop" },
  mobile: { color: "var(--chart-2)", label: "Mobile" },
} satisfies ChartConfig;

const singleConfig = {
  desktop: { color: "var(--chart-1)", label: "Desktop" },
} satisfies ChartConfig;

export function ChartAreaSection() {
  return (
    <ChartContainer className="max-h-65 w-full" config={singleConfig}>
      <AreaChart
        accessibilityLayer
        data={monthlyData}
        margin={{ left: 12, right: 12 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          axisLine={false}
          dataKey="month"
          tickFormatter={(v: string) => v.slice(0, 3)}
          tickLine={false}
          tickMargin={8}
        />
        <ChartTooltip
          content={<ChartTooltipContent indicator="line" />}
          cursor={false}
        />
        <Area
          dataKey="desktop"
          fill="var(--color-desktop)"
          fillOpacity={0.4}
          stroke="var(--color-desktop)"
          type="natural"
        />
      </AreaChart>
    </ChartContainer>
  );
}

export function ChartBarSection() {
  return (
    <ChartContainer className="max-h-65 w-full" config={dualConfig}>
      <BarChart accessibilityLayer data={monthlyData}>
        <CartesianGrid vertical={false} />
        <XAxis
          axisLine={false}
          dataKey="month"
          tickFormatter={(v: string) => v.slice(0, 3)}
          tickLine={false}
          tickMargin={10}
        />
        <ChartTooltip
          content={<ChartTooltipContent indicator="dashed" />}
          cursor={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}

export function ChartLineSection() {
  return (
    <ChartContainer className="max-h-65 w-full" config={dualConfig}>
      <LineChart
        accessibilityLayer
        data={monthlyData}
        margin={{ left: 12, right: 12 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          axisLine={false}
          dataKey="month"
          tickFormatter={(v: string) => v.slice(0, 3)}
          tickLine={false}
          tickMargin={8}
        />
        <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
        <ChartLegend content={<ChartLegendContent />} />
        <Line
          dataKey="desktop"
          dot={false}
          stroke="var(--color-desktop)"
          strokeWidth={2}
          type="monotone"
        />
        <Line
          dataKey="mobile"
          dot={false}
          stroke="var(--color-mobile)"
          strokeWidth={2}
          type="monotone"
        />
      </LineChart>
    </ChartContainer>
  );
}

const pieData = [
  { browser: "chrome", fill: "var(--color-chrome)", visitors: 275 },
  { browser: "safari", fill: "var(--color-safari)", visitors: 200 },
  { browser: "firefox", fill: "var(--color-firefox)", visitors: 287 },
  { browser: "edge", fill: "var(--color-edge)", visitors: 173 },
  { browser: "other", fill: "var(--color-other)", visitors: 190 },
];

const pieConfig = {
  chrome: { color: "var(--chart-1)", label: "Chrome" },
  edge: { color: "var(--chart-4)", label: "Edge" },
  firefox: { color: "var(--chart-3)", label: "Firefox" },
  other: { color: "var(--chart-5)", label: "Other" },
  safari: { color: "var(--chart-2)", label: "Safari" },
  visitors: { label: "Visitors" },
} satisfies ChartConfig;

export function ChartPieSection() {
  const total = pieData.reduce((acc, curr) => acc + curr.visitors, 0);

  return (
    <ChartContainer className="max-h-65 w-full" config={pieConfig}>
      <PieChart>
        <ChartTooltip
          content={<ChartTooltipContent hideLabel />}
          cursor={false}
        />
        <Pie
          data={pieData}
          dataKey="visitors"
          innerRadius={60}
          nameKey="browser"
          strokeWidth={5}
        >
          <Label
            content={({ viewBox }) => {
              if (!(viewBox && "cx" in viewBox && "cy" in viewBox)) {
                return null;
              }
              return (
                <text
                  dominantBaseline="middle"
                  textAnchor="middle"
                  x={viewBox.cx}
                  y={viewBox.cy}
                >
                  <tspan
                    className="fill-foreground font-bold text-2xl"
                    x={viewBox.cx}
                    y={viewBox.cy}
                  >
                    {total.toLocaleString()}
                  </tspan>
                  <tspan
                    className="fill-muted-foreground text-xs"
                    x={viewBox.cx}
                    y={(viewBox.cy ?? 0) + 20}
                  >
                    Visitors
                  </tspan>
                </text>
              );
            }}
          />
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}

export function ChartRadarSection() {
  return (
    <ChartContainer className="max-h-65 w-full" config={dualConfig}>
      <RadarChart data={monthlyData}>
        <ChartTooltip
          content={<ChartTooltipContent indicator="line" />}
          cursor={false}
        />
        <PolarAngleAxis dataKey="month" />
        <PolarGrid />
        <Radar
          dataKey="desktop"
          fill="var(--color-desktop)"
          fillOpacity={0.6}
        />
        <Radar dataKey="mobile" fill="var(--color-mobile)" />
      </RadarChart>
    </ChartContainer>
  );
}

const radialData = [
  { browser: "safari", fill: "var(--color-safari)", visitors: 1260 },
];

const radialConfig = {
  safari: { color: "var(--chart-2)", label: "Safari" },
  visitors: { label: "Visitors" },
} satisfies ChartConfig;

export function ChartRadialSection() {
  return (
    <ChartContainer className="max-h-65 w-full" config={radialConfig}>
      <RadialBarChart
        data={radialData}
        endAngle={100}
        innerRadius={64}
        outerRadius={94}
      >
        <PolarGrid
          className="first:fill-muted last:fill-background"
          gridType="circle"
          polarRadius={[86, 74]}
          radialLines={false}
          stroke="none"
        />
        <RadialBar background dataKey="visitors" />
        <PolarRadiusAxis axisLine={false} tick={false} tickLine={false}>
          <Label
            content={({ viewBox }) => {
              if (!(viewBox && "cx" in viewBox && "cy" in viewBox)) {
                return null;
              }
              return (
                <text
                  dominantBaseline="middle"
                  textAnchor="middle"
                  x={viewBox.cx}
                  y={viewBox.cy}
                >
                  <tspan
                    className="fill-foreground font-bold text-3xl"
                    x={viewBox.cx}
                    y={viewBox.cy}
                  >
                    {radialData[0]?.visitors.toLocaleString()}
                  </tspan>
                  <tspan
                    className="fill-muted-foreground text-xs"
                    x={viewBox.cx}
                    y={(viewBox.cy ?? 0) + 20}
                  >
                    Visitors
                  </tspan>
                </text>
              );
            }}
          />
        </PolarRadiusAxis>
      </RadialBarChart>
    </ChartContainer>
  );
}
