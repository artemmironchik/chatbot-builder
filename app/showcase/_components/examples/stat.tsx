"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  DollarSignIcon,
  MoreHorizontalIcon,
  ShoppingCartIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";

import { Variant } from "~/app/showcase/_components/section";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/ui/dropdown-menu";
import {
  Stat,
  StatDescription,
  StatIndicator,
  StatLabel,
  StatSeparator,
  StatTrend,
  StatValue,
} from "~/ui/stat";

export function StatSection() {
  return (
    <>
      <Variant title="Dashboard grid">
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat>
            <StatLabel>Total Revenue</StatLabel>
            <StatIndicator color="success" variant="icon">
              <DollarSignIcon />
            </StatIndicator>
            <StatValue>$45,231</StatValue>
            <StatTrend trend="up">
              <ArrowUpIcon />
              +20.1% from last month
            </StatTrend>
          </Stat>

          <Stat>
            <StatLabel>Active Users</StatLabel>
            <StatIndicator color="info" variant="badge">
              +24
            </StatIndicator>
            <StatValue>2,350</StatValue>
            <StatTrend trend="up">
              <ArrowUpIcon />
              +180 from last week
            </StatTrend>
          </Stat>

          <Stat>
            <StatLabel>Total Orders</StatLabel>
            <StatIndicator color="warning" variant="icon">
              <ShoppingCartIcon />
            </StatIndicator>
            <StatValue>1,234</StatValue>
            <StatTrend trend="down">
              <ArrowDownIcon />
              -4.3% from last month
            </StatTrend>
          </Stat>

          <Stat>
            <StatLabel>Conversion Rate</StatLabel>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <StatIndicator variant="action">
                  <MoreHorizontalIcon />
                </StatIndicator>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>View details</DropdownMenuItem>
                <DropdownMenuItem>Export data</DropdownMenuItem>
                <DropdownMenuItem>Share</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <StatValue>3.2%</StatValue>
            <StatTrend trend="neutral">No change from last week</StatTrend>
          </Stat>
        </div>
      </Variant>
      <Variant title="Indicator variants">
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat>
            <StatLabel>Default Indicator</StatLabel>
            <StatValue>2,350</StatValue>
            <StatIndicator>
              <TrendingUpIcon />
            </StatIndicator>
          </Stat>

          <Stat>
            <StatLabel>Icon Variant</StatLabel>
            <StatValue>$45,231</StatValue>
            <StatIndicator color="success" variant="icon">
              <DollarSignIcon />
            </StatIndicator>
          </Stat>

          <Stat>
            <StatLabel>Badge Variant</StatLabel>
            <StatValue>1,234</StatValue>
            <StatIndicator color="info" variant="badge">
              +24
            </StatIndicator>
          </Stat>

          <Stat>
            <StatLabel>Warning Color</StatLabel>
            <StatValue>89%</StatValue>
            <StatIndicator color="warning" variant="icon">
              <TrendingUpIcon />
            </StatIndicator>
            <StatTrend trend="down">Capacity threshold reached</StatTrend>
          </Stat>
        </div>
      </Variant>
      <Variant title="With description & separator">
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat>
            <StatLabel>Active Subscribers</StatLabel>
            <StatValue>2,847</StatValue>
            <StatIndicator color="success" variant="icon">
              <UsersIcon />
            </StatIndicator>
            <StatDescription>
              Total active subscribers as of today
            </StatDescription>
          </Stat>

          <Stat>
            <StatLabel>Monthly Revenue</StatLabel>
            <StatValue>$12,450</StatValue>
            <StatIndicator color="info" variant="icon">
              <ArrowUpIcon />
            </StatIndicator>
            <StatSeparator />
            <StatTrend trend="up">
              <ArrowUpIcon />
              +15.3% from last month
            </StatTrend>
            <StatDescription>Current billing period revenue</StatDescription>
          </Stat>
        </div>
      </Variant>
    </>
  );
}
