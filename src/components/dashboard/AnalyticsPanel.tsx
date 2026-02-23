"use client";

import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Doughnut, Line } from "react-chartjs-2";
import { selectDailyTrend, selectExpensesByCategory } from "@/lib/selectors";
import { BudgetPeriod, Category } from "@/types/budget";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

interface AnalyticsPanelProps {
  period: BudgetPeriod;
  categories: Category[];
}

export function AnalyticsPanel({ period, categories }: AnalyticsPanelProps) {
  const byCategory = selectExpensesByCategory(period, categories);
  const dailyTrend = selectDailyTrend(period);

  const doughnutData = {
    labels: byCategory.map((item) => item.label),
    datasets: [
      {
        data: byCategory.map((item) => item.totalCents / 100),
        backgroundColor: byCategory.map((item) => item.color),
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.35)",
      },
    ],
  };

  const trendData = {
    labels: dailyTrend.map((item) => item.date.slice(8, 10)),
    datasets: [
      {
        label: "Daily Spend (USD)",
        data: dailyTrend.map((item) => item.totalCents / 100),
        fill: true,
        tension: 0.32,
        borderColor: "#0ea5e9",
        backgroundColor: "rgba(14, 165, 233, 0.16)",
        pointBackgroundColor: "#0ea5e9",
      },
    ],
  };

  const chartOptions = {
    plugins: {
      legend: {
        labels: {
          color: "#94a3b8",
          boxWidth: 12,
        },
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <section className="card" aria-labelledby="analytics-title">
      <div className="card-header">
        <h2 id="analytics-title" className="card-title">
          Spending Analytics
        </h2>
        <p className="muted-text">Category split and daily trend for the selected month.</p>
      </div>

      {period.expenses.length === 0 ? (
        <div className="empty-state">
          <p>Add expenses to unlock analytics charts.</p>
        </div>
      ) : (
        <div className="analytics-layout">
          <article className="chart-card">
            <h3>Category Mix</h3>
            <div className="chart-wrap">
              <Doughnut data={doughnutData} options={chartOptions} />
            </div>
          </article>
          <article className="chart-card">
            <h3>Daily Trend</h3>
            <div className="chart-wrap">
              <Line data={trendData} options={chartOptions} />
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
